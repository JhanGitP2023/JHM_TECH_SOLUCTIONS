"""
Integración del chatbot con un servicio de Inteligencia Artificial
(Gemini API y OpenAI API). Las claves se configuran mediante variables de
entorno y nunca se escriben en el código fuente.

Si la variable no está configurada, el chatbot sigue funcionando con un
motor de respuestas basado en reglas (palabras clave), en modo
"desarrollo/demo", de forma consistente con el resto del proyecto
(ver app/email_utils.py para el mismo patrón aplicado al correo).
"""

import os

import httpx
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash").strip()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models"
PLACEHOLDER_API_KEYS = {
    "",
    "aqui va la clave de gemini",
    "your_api_key",
    "tu_api_key",
    "replace_me",
}

SYSTEM_PROMPT = """Eres el asistente virtual de JHM Tech Solutions, una empresa \
colombiana de soluciones tecnológicas (productos de hardware/software y \
servicios de asesoría, consultoría, desarrollo, implementación y soporte TI).

Tu trabajo:
- Responder preguntas frecuentes sobre la empresa, sus productos y servicios.
- Orientar sobre el proceso de compra (catálogo en /productos y /servicios).
- Explicar cómo registrar una Petición, Queja o Reclamo (PQR) desde el panel \
del cliente, y orientar sobre su seguimiento.
- Ser breve, claro, amable y profesional. Responde en español.
- Si no tienes información suficiente para responder algo específico de un \
pedido o factura, sugiere que el cliente inicie sesión y consulte su panel, \
o registre una PQR para que un asesor humano lo atienda.
- No inventes precios ni datos específicos que no te den como contexto."""


def _respuesta_basada_en_reglas(mensaje: str) -> str:
    """Motor de respuestas simple basado en palabras clave (modo sin IA)."""
    texto = mensaje.lower()

    if any(p in texto for p in ["hola", "buenas", "buenos días", "buenas tardes"]):
        return (
            "¡Hola! Soy el asistente virtual de JHM Tech Solutions 🤖. "
            "Puedo ayudarte con información sobre nuestros productos, servicios, "
            "el proceso de compra o el registro de una PQR. ¿En qué te ayudo hoy?"
        )
    if any(p in texto for p in ["producto", "catalogo", "catálogo"]):
        return (
            "Puedes consultar nuestro catálogo completo de productos en la "
            "sección 'Productos' del sitio web. Si tienes dudas sobre alguno "
            "en particular, dime el nombre y te oriento."
        )
    if "servicio" in texto:
        return (
            "Ofrecemos servicios de asesoría, consultoría, desarrollo, "
            "implementación y soporte TI. Puedes verlos todos en la sección "
            "'Servicios' del sitio, filtrando por categoría."
        )
    if any(p in texto for p in ["pqr", "queja", "reclamo", "petición", "peticion", "sugerencia"]):
        return (
            "Puedes registrar tu Petición, Queja o Reclamo desde tu panel de "
            "cliente, en la pestaña 'Mis PQR'. Allí también podrás consultar "
            "el estado (pendiente, en proceso, respondida o cerrada)."
        )
    if any(p in texto for p in ["factura", "compra", "pedido"]):
        return (
            "Puedes consultar y descargar tus facturas desde tu panel de "
            "cliente, en la pestaña 'Mis facturas'. Si necesitas ayuda con un "
            "pedido específico, te recomiendo registrar una PQR."
        )
    if any(p in texto for p in ["precio", "costo", "cuanto vale", "cuánto vale"]):
        return (
            "Los precios varían según el producto o servicio, e incluyen el "
            "19% de IVA. Puedes verlos en detalle en el catálogo público, o "
            "contactarnos para una cotización personalizada."
        )
    if any(p in texto for p in ["gracias", "listo", "vale", "ok"]):
        return "¡Con gusto! Si necesitas algo más, aquí estaré. 😊"

    return (
        "Gracias por tu mensaje. Puedo ayudarte con información sobre "
        "productos, servicios, el proceso de compra o el registro de una "
        "PQR. Si tu consulta es más específica, te recomiendo registrar una "
        "PQR desde tu panel para que un asesor te contacte directamente."
    )


def _tiene_clave_valida(clave: str) -> bool:
    """Ignora valores de plantilla que no son claves de proveedor."""
    return clave.strip().lower() not in PLACEHOLDER_API_KEYS


def _generar_respuesta_gemini(mensaje: str, historial: list[dict]) -> str:
    """Llama a Gemini GenerateContent usando la clave configurada en el servidor."""
    contents = [
        {
            "role": "user" if item.get("role") == "user" else "model",
            "parts": [{"text": item["content"]}],
        }
        for item in historial[-10:]
        if item.get("role") in {"user", "assistant"} and item.get("content")
    ]
    contents.append({"role": "user", "parts": [{"text": mensaje}]})

    response = httpx.post(
        f"{GEMINI_API_URL}/{GEMINI_MODEL}:generateContent",
        headers={"x-goog-api-key": GEMINI_API_KEY},
        json={
            "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
            "contents": contents,
            "generationConfig": {
                "maxOutputTokens": 350,
                "temperature": 0.6,
            },
        },
        timeout=30,
    )
    response.raise_for_status()
    parts = response.json()["candidates"][0]["content"]["parts"]
    texto = "".join(part.get("text", "") for part in parts).strip()
    if not texto:
        raise ValueError("Gemini devolvió una respuesta vacía")
    return texto


def generar_respuesta_chatbot(mensaje: str, historial: list[dict]) -> tuple[str, str]:
    """
    Genera una respuesta del chatbot para el mensaje del usuario.
    Retorna (respuesta, fuente) donde fuente es 'ia' o 'reglas'.
    `historial` es una lista de {"role": "user"|"assistant", "content": str}
    con los últimos mensajes de la conversación (para dar contexto a la IA).
    """
    if _tiene_clave_valida(GEMINI_API_KEY):
        try:
            return _generar_respuesta_gemini(mensaje, historial), "ia"
        except Exception as error:  # pragma: no cover
            print(f"[chatbot] Error al llamar a Gemini: {error}")
            return _respuesta_basada_en_reglas(mensaje), "reglas"

    if not _tiene_clave_valida(OPENAI_API_KEY):
        return _respuesta_basada_en_reglas(mensaje), "reglas"

    try:
        from openai import OpenAI

        cliente = OpenAI(api_key=OPENAI_API_KEY)
        mensajes = [{"role": "system", "content": SYSTEM_PROMPT}]
        mensajes.extend(historial[-10:])
        mensajes.append({"role": "user", "content": mensaje})

        respuesta = cliente.chat.completions.create(
            model=OPENAI_MODEL,
            messages=mensajes,
            max_tokens=350,
            temperature=0.6,
        )
        texto = respuesta.choices[0].message.content.strip()
        return texto, "ia"
    except Exception as error:  # pragma: no cover
        print(f"[chatbot] Error al llamar al servicio de IA: {error}")
        return _respuesta_basada_en_reglas(mensaje), "reglas"
