import hashlib
import hmac
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from ..auth import (
    SECRET_KEY,
    create_access_token,
    decode_access_token,
    oauth2_scheme,
    require_roles,
    verify_password,
)
from ..chatbot_ai import generar_respuesta_chatbot
from ..database import get_db
from ..models import ChatbotAccessAttempt, Conversacion, Mensaje, Rol, Usuario
from ..schemas import (
    ChatbotIdentidadResponse,
    ChatbotVerificarCuentaRequest,
    ConversacionResponse,
    MensajeChatbotRequest,
    MensajeChatbotResponse,
)

router = APIRouter(prefix="/chatbot", tags=["Chatbot"])

CHATBOT_MAX_INTENTOS = 5
CHATBOT_VENTANA_INTENTOS_MINUTOS = 15


def _hash_documento_chatbot(numero_documento: str) -> str:
    contenido = numero_documento.encode("utf-8")
    return hmac.new(SECRET_KEY.encode("utf-8"), contenido, hashlib.sha256).hexdigest()


@router.post("/verificar-cuenta", response_model=ChatbotIdentidadResponse)
def verificar_cuenta_chatbot(
    datos: ChatbotVerificarCuentaRequest,
    db: Session = Depends(get_db),
):
    """Valida cédula y contraseña sin revelar perfiles ante credenciales incorrectas."""
    ahora = datetime.now(timezone.utc)
    limite_intentos = ahora - timedelta(minutes=CHATBOT_VENTANA_INTENTOS_MINUTOS)
    db.query(ChatbotAccessAttempt).filter(
        ChatbotAccessAttempt.fecha_creacion < ahora - timedelta(days=1),
    ).delete(synchronize_session=False)
    documento_hash = _hash_documento_chatbot(datos.numero_documento)
    intentos = (
        db.query(ChatbotAccessAttempt)
        .filter(
            ChatbotAccessAttempt.documento_hash == documento_hash,
            ChatbotAccessAttempt.fecha_creacion >= limite_intentos,
        )
        .count()
    )
    if intentos >= CHATBOT_MAX_INTENTOS:
        db.commit()
        return ChatbotIdentidadResponse(
            verificado=False,
            mensaje=(
                "No fue posible verificar la cuenta. Espera 15 minutos o "
                "regístrate/contáctanos para recibir ayuda."
            ),
        )

    usuario = (
        db.query(Usuario)
        .join(Rol)
        .filter(
            Usuario.numero_documento == datos.numero_documento,
            Usuario.tipo_documento == "CC",
            Usuario.estado == "activo",
            Rol.nombre == "cliente",
            Rol.estado == "activo",
        )
        .first()
    )
    try:
        credenciales_validas = bool(
            usuario and verify_password(datos.password, usuario.password)
        )
    except ValueError:
        credenciales_validas = False

    if not credenciales_validas:
        db.add(ChatbotAccessAttempt(documento_hash=documento_hash))
        db.commit()
        return ChatbotIdentidadResponse(
            verificado=False,
            mensaje=(
                "No fue posible verificar la cuenta. Revisa la cédula y la "
                "contraseña; si no tienes cuenta, regístrate o contáctanos."
            ),
        )

    db.query(ChatbotAccessAttempt).filter(
        ChatbotAccessAttempt.documento_hash == documento_hash,
    ).delete(synchronize_session=False)
    db.commit()
    token = create_access_token(
        {"sub": str(usuario.id_usuario), "purpose": "chatbot"},
        expires_minutes=15,
    )
    return ChatbotIdentidadResponse(
        verificado=True,
        mensaje="Identidad validada correctamente.",
        token=token,
        usuario={
            "nombres": usuario.nombres,
            "apellidos": usuario.apellidos,
            "email": usuario.email,
        },
    )


def _obtener_usuario_chatbot(
    token: str | None,
    db: Session,
) -> Usuario:
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Verifica tu identidad para iniciar el chat.",
        )

    payload = decode_access_token(token)
    if payload.get("purpose") != "chatbot":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La sesión del chatbot no es válida.",
        )

    try:
        id_usuario = int(payload["sub"])
    except (KeyError, TypeError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La sesión del chatbot no es válida.",
        ) from error

    usuario = db.query(Usuario).filter(Usuario.id_usuario == id_usuario).first()
    if not usuario or usuario.estado != "activo":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La sesión del chatbot ya no está disponible.",
        )
    return usuario


@router.post("/mensaje", response_model=MensajeChatbotResponse)
def enviar_mensaje(
    datos: MensajeChatbotRequest,
    db: Session = Depends(get_db),
    token: str | None = Depends(oauth2_scheme),
):
    """
    Envía un mensaje solo a clientes con identidad verificada. Si no se envía
    conversacion_id, se crea una conversación asociada al cliente.
    """
    usuario_actual = _obtener_usuario_chatbot(token, db)
    conversacion = None
    if datos.conversacion_id:
        conversacion = (
            db.query(Conversacion)
            .options(joinedload(Conversacion.mensajes))
            .filter(
                Conversacion.id_conversacion == datos.conversacion_id,
                Conversacion.id_usuario == usuario_actual.id_usuario,
            )
            .first()
        )
        if not conversacion:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No se encontró la conversación.",
            )

    if not conversacion:
        conversacion = Conversacion(
            id_usuario=usuario_actual.id_usuario,
        )
        db.add(conversacion)
        db.commit()
        db.refresh(conversacion)

    historial = [
        {"role": "user" if m.remitente == "usuario" else "assistant", "content": m.contenido}
        for m in conversacion.mensajes
    ]

    mensaje_usuario = Mensaje(
        id_conversacion=conversacion.id_conversacion,
        remitente="usuario",
        contenido=datos.mensaje,
    )
    db.add(mensaje_usuario)
    db.commit()

    respuesta_texto, fuente = generar_respuesta_chatbot(datos.mensaje, historial)

    mensaje_bot = Mensaje(
        id_conversacion=conversacion.id_conversacion,
        remitente="bot",
        contenido=respuesta_texto,
    )
    db.add(mensaje_bot)
    db.commit()

    return MensajeChatbotResponse(
        conversacion_id=conversacion.id_conversacion,
        respuesta=respuesta_texto,
        fuente=fuente,
    )


@router.get(
    "/conversaciones",
    response_model=list[ConversacionResponse],
    dependencies=[Depends(require_roles("admin", "empleado"))],
)
def listar_conversaciones(db: Session = Depends(get_db)):
    """Permite a admin/empleado revisar las conversaciones del chatbot."""
    return (
        db.query(Conversacion)
        .options(joinedload(Conversacion.mensajes), joinedload(Conversacion.usuario))
        .order_by(Conversacion.fecha_inicio.desc())
        .limit(100)
        .all()
    )
