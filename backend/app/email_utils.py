"""
Utilidad de envío de correos transaccionales (recuperación de contraseña,
bienvenida de empleados, etc.).

El proveedor Gmail API usa OAuth2 y HTTPS, por lo que funciona en Render sin
abrir puertos SMTP. Los proveedores se seleccionan en este orden:

  1. Gmail API (GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN).
  2. Brevo     (BREVO_API_KEY).
  3. Resend    (RESEND_API_KEY).
  4. SMTP      (SMTP_HOST), solo en hosts que permitan conexiones SMTP.
  5. Consola   (modo desarrollo si no hay proveedor configurado).
"""

import base64
import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from html import escape

import httpx
from dotenv import load_dotenv

load_dotenv()

GMAIL_CLIENT_ID = os.getenv("GMAIL_CLIENT_ID", "").strip()
GMAIL_CLIENT_SECRET = os.getenv("GMAIL_CLIENT_SECRET", "").strip()
GMAIL_REFRESH_TOKEN = os.getenv("GMAIL_REFRESH_TOKEN", "").strip()
BREVO_API_KEY = os.getenv("BREVO_API_KEY", "").strip()
RESEND_API_KEY = os.getenv("RESEND_API_KEY", "").strip()
SMTP_HOST = os.getenv("SMTP_HOST", "").strip()
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "").strip()
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "").strip()
SMTP_FROM = os.getenv("SMTP_FROM", "no-reply@jhmtechsolutions.com").strip()
SMTP_FROM_NAME = os.getenv("SMTP_FROM_NAME", "JHM Tech Solutions").strip()
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173").split(",")[0].strip().rstrip("/")
EMAIL_LOGO_URL = os.getenv("EMAIL_LOGO_URL", "").strip()


def _obtener_access_token_gmail() -> str:
    respuesta = httpx.post(
        "https://oauth2.googleapis.com/token",
        data={
            "client_id": GMAIL_CLIENT_ID,
            "client_secret": GMAIL_CLIENT_SECRET,
            "refresh_token": GMAIL_REFRESH_TOKEN,
            "grant_type": "refresh_token",
        },
        timeout=15,
    )
    respuesta.raise_for_status()
    access_token = respuesta.json().get("access_token")
    if not access_token:
        raise RuntimeError("Google OAuth no devolvió un token de acceso.")
    return access_token


def _enviar_gmail_api(
    destinatario: str, asunto: str, html: str, texto: str
) -> None:
    mensaje = MIMEMultipart("alternative")
    mensaje["From"] = f"{SMTP_FROM_NAME} <{SMTP_FROM}>"
    mensaje["To"] = destinatario
    mensaje["Subject"] = asunto
    mensaje.attach(MIMEText(texto, "plain", "utf-8"))
    mensaje.attach(MIMEText(html, "html", "utf-8"))
    mensaje_codificado = base64.urlsafe_b64encode(
        mensaje.as_bytes()
    ).decode("ascii").rstrip("=")

    respuesta = httpx.post(
        "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
        headers={"Authorization": f"Bearer {_obtener_access_token_gmail()}"},
        json={"raw": mensaje_codificado},
        timeout=15,
    )
    respuesta.raise_for_status()
    try:
        cuerpo = respuesta.json()
    except ValueError:
        cuerpo = None
    message_id = cuerpo.get("id") if isinstance(cuerpo, dict) else None
    if message_id:
        print(f"[email] Gmail API aceptó el mensaje (id={message_id}).")
    else:
        print(f"[email] Gmail API aceptó el mensaje (HTTP {respuesta.status_code}).")


def _enviar_brevo(destinatario: str, asunto: str, html: str, texto: str) -> None:
    r = httpx.post(
        "https://api.brevo.com/v3/smtp/email",
        headers={"api-key": BREVO_API_KEY, "accept": "application/json"},
        json={
            "sender": {"name": SMTP_FROM_NAME, "email": SMTP_FROM},
            "to": [{"email": destinatario}],
            "subject": asunto,
            "htmlContent": html,
            "textContent": texto,
        },
        timeout=15,
    )
    r.raise_for_status()
    try:
        respuesta = r.json()
    except ValueError:
        respuesta = None
    message_id = (
        respuesta.get("messageId")
        if isinstance(respuesta, dict)
        else None
    )
    if message_id:
        print(f"[email] Brevo aceptó el mensaje (messageId={message_id}).")
    else:
        print(f"[email] Brevo aceptó el mensaje (HTTP {r.status_code}).")


def _enviar_resend(destinatario: str, asunto: str, html: str, texto: str) -> None:
    r = httpx.post(
        "https://api.resend.com/emails",
        headers={"Authorization": f"Bearer {RESEND_API_KEY}"},
        json={
            "from": f"{SMTP_FROM_NAME} <{SMTP_FROM}>",
            "to": [destinatario],
            "subject": asunto,
            "html": html,
            "text": texto,
        },
        timeout=15,
    )
    r.raise_for_status()


def _enviar_smtp(destinatario: str, asunto: str, html: str, texto: str) -> None:
    mensaje = MIMEMultipart("alternative")
    mensaje["Subject"] = asunto
    mensaje["From"] = f"{SMTP_FROM_NAME} <{SMTP_FROM}>"
    mensaje["To"] = destinatario
    mensaje.attach(MIMEText(texto, "plain"))
    mensaje.attach(MIMEText(html, "html"))

    if SMTP_PORT == 465:
        servidor = smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT, timeout=15)
    else:
        servidor = smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15)
        servidor.starttls()
    with servidor:
        if SMTP_USER and SMTP_PASSWORD:
            servidor.login(SMTP_USER, SMTP_PASSWORD)
        servidor.sendmail(SMTP_FROM, [destinatario], mensaje.as_string())


def _enviar_correo(destinatario: str, asunto: str, html: str, texto_plano: str) -> None:
    configuracion_gmail = (
        GMAIL_CLIENT_ID,
        GMAIL_CLIENT_SECRET,
        GMAIL_REFRESH_TOKEN,
    )
    if any(configuracion_gmail):
        if not all(configuracion_gmail):
            raise RuntimeError(
                "Configuración Gmail API incompleta: define GMAIL_CLIENT_ID, "
                "GMAIL_CLIENT_SECRET y GMAIL_REFRESH_TOKEN."
            )
        _enviar_gmail_api(destinatario, asunto, html, texto_plano)
    elif BREVO_API_KEY:
        _enviar_brevo(destinatario, asunto, html, texto_plano)
    elif RESEND_API_KEY:
        _enviar_resend(destinatario, asunto, html, texto_plano)
    elif SMTP_HOST:
        _enviar_smtp(destinatario, asunto, html, texto_plano)
    else:
        print(
            "\n" + "=" * 70 +
            f"\n[EMAIL - MODO DESARROLLO] Para: {destinatario}"
            f"\nAsunto: {asunto}\n\n{texto_plano}\n" + "=" * 70 + "\n"
        )


def enviar_correo_recuperacion(
    destinatario: str, nombre: str, token: str, minutos_expiracion: int
) -> None:
    enlace = f"{FRONTEND_URL}/recuperar-contrasena?token={token}"
    enlace_html = escape(enlace, quote=True)
    logo_url = escape(
        EMAIL_LOGO_URL or f"{FRONTEND_URL}/logoblanco-remo.png",
        quote=True,
    )

    texto_plano = (
        f"Hola {nombre},\n\n"
        "Recibimos una solicitud para restablecer tu contraseña en "
        "JHM Tech Solutions.\n\n"
        f"Ingresa al siguiente enlace para crear una nueva contraseña "
        f"(válido por {minutos_expiracion} minutos):\n{enlace}\n\n"
        "Si no solicitaste este cambio, puedes ignorar este mensaje; "
        "tu contraseña actual seguirá funcionando con normalidad.\n\n"
        "— Equipo de JHM Tech Solutions"
    )

    html = f"""<!doctype html>
<html lang="es">
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
           style="width:100%;border-collapse:collapse;background-color:#f1f5f9;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"
                       style="width:100%;max-width:600px;border-collapse:separate;border-spacing:0;
                              background-color:#ffffff;border-radius:18px;overflow:hidden;">
                    <tr>
                        <td align="center" bgcolor="#0b1f46"
                            style="padding:24px;background-color:#0b1f46;">
                            <img src="{logo_url}" width="190" alt="JHM Tech Solutions"
                                 style="display:block;width:190px;max-width:80%;height:auto;border:0;">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:36px 32px 24px;color:#1f2937;">
                            <p style="margin:0 0 10px;color:#2563eb;font-size:12px;
                                      font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;">
                                Seguridad de tu cuenta
                            </p>
                            <h1 style="margin:0 0 20px;color:#111827;font-size:26px;
                                       line-height:1.3;">
                                Recuperación de contraseña
                            </h1>
                            <p style="margin:0 0 14px;font-size:16px;line-height:1.6;">
                                Hola <strong>{escape(nombre)}</strong>,
                            </p>
                            <p style="margin:0 0 26px;color:#4b5563;font-size:15px;line-height:1.7;">
                                Recibimos una solicitud para restablecer tu contraseña
                                de <strong>JHM Tech Solutions</strong>. Usa el botón para
                                crear una nueva contraseña.
                            </p>
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0"
                                   style="margin:0 auto 24px;border-collapse:separate;">
                                <tr>
                                    <td align="center" bgcolor="#1d4ed8"
                                        style="border-radius:9px;background-color:#1d4ed8;">
                                        <a href="{enlace_html}"
                                           style="display:inline-block;padding:14px 28px;
                                                  color:#ffffff;font-size:16px;font-weight:bold;
                                                  line-height:1.2;text-decoration:none;">
                                            Restablecer contraseña
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            <p style="margin:0 0 10px;color:#6b7280;font-size:13px;line-height:1.6;">
                                Este enlace vence en {minutos_expiracion} minutos. Si no
                                solicitaste este cambio, ignora este correo; tu contraseña
                                actual seguirá funcionando.
                            </p>
                            <p style="margin:22px 0 6px;color:#6b7280;font-size:12px;line-height:1.6;">
                                Si el botón no funciona, copia y pega este enlace:
                            </p>
                            <p style="margin:0;font-size:12px;line-height:1.6;word-break:break-all;">
                                <a href="{enlace_html}" style="color:#1d4ed8;text-decoration:underline;">
                                    {escape(enlace)}
                                </a>
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td align="center"
                            style="padding:18px 24px;background-color:#f8fafc;color:#64748b;
                                   font-size:12px;line-height:1.5;">
                            JHM Tech Solutions · Mensaje automático, por favor no respondas.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>"""

    _enviar_correo(
        destinatario,
        "Recuperación de contraseña - JHM Tech Solutions",
        html,
        texto_plano,
    )


def enviar_correo_bienvenida_empleado(
    destinatario: str, nombre: str, password_temporal: str
) -> None:
    enlace = f"{FRONTEND_URL}/iniciar-sesion"
    texto_plano = (
        f"Hola {nombre},\n\n"
        "Se ha creado una cuenta de empleado para ti en JHM Tech Solutions.\n\n"
        f"Correo: {destinatario}\nContraseña temporal: {password_temporal}\n\n"
        f"Ingresa en {enlace} y cambia tu contraseña lo antes posible.\n\n"
        "— Equipo de JHM Tech Solutions"
    )
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto;">
        <h2 style="color:#1d4ed8;">¡Bienvenido a JHM Tech Solutions!</h2>
        <p>Hola <strong>{escape(nombre)}</strong>,</p>
        <p>Se ha creado una cuenta de <strong>empleado</strong> para ti.</p>
        <p><strong>Correo:</strong> {destinatario}<br/>
           <strong>Contraseña temporal:</strong> {password_temporal}</p>
        <p style="text-align:center; margin: 28px 0;">
            <a href="{enlace}"
               style="background:#2563eb; color:#fff; padding:12px 24px;
                      border-radius:8px; text-decoration:none; font-weight:bold;">
                Iniciar sesión
            </a>
        </p>
        <p style="color:#6b7280; font-size: 13px;">
            Por seguridad, cambia esta contraseña temporal apenas inicies sesión.
        </p>
    </div>
    """
    _enviar_correo(
        destinatario, "Bienvenido a JHM Tech Solutions", html, texto_plano
    )


