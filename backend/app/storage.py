"""
Almacenamiento de imágenes.

- Producción (Render): Cloudinary. El disco de Render es efímero (se borra en
  cada despliegue/reinicio), por eso las imágenes NO pueden guardarse local.
- Desarrollo: si Cloudinary no está configurado, se guardan en app/uploads
  y se sirven en /archivos (igual que antes).
"""

import os
import uuid

from dotenv import load_dotenv

load_dotenv()

import cloudinary  # noqa: E402
import cloudinary.uploader  # noqa: E402

CLOUDINARY_URL = os.getenv("CLOUDINARY_URL", "").strip()
CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "").strip()
CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY", "").strip()
CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET", "").strip()
CLOUDINARY_FOLDER = os.getenv("CLOUDINARY_FOLDER", "jhm_tech_solutions").strip()

DIRECTORIO_UPLOADS = os.path.join(os.path.dirname(__file__), "uploads")


def cloudinary_configurado() -> bool:
    return bool(
        CLOUDINARY_URL
        or (CLOUDINARY_CLOUD_NAME and CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET)
    )


if CLOUDINARY_URL:
    # cloudinary lee CLOUDINARY_URL (cloudinary://key:secret@cloud) por sí solo
    cloudinary.config(secure=True)
elif CLOUDINARY_CLOUD_NAME:
    cloudinary.config(
        cloud_name=CLOUDINARY_CLOUD_NAME,
        api_key=CLOUDINARY_API_KEY,
        api_secret=CLOUDINARY_API_SECRET,
        secure=True,
    )


def guardar_imagen(contenido: bytes, extension: str) -> dict:
    """Guarda la imagen y retorna {'url': ..., 'nombre_archivo': ...}."""
    if cloudinary_configurado():
        resultado = cloudinary.uploader.upload(
            contenido,
            folder=CLOUDINARY_FOLDER,
            resource_type="image",
            # Cloudinary entrega la imagen optimizada (formato y calidad)
            # sin cambiar la URL guardada en la base de datos.
            transformation=[{"quality": "auto", "fetch_format": "auto"}],
        )
        return {
            "url": resultado["secure_url"],
            "nombre_archivo": resultado["public_id"],
        }

    os.makedirs(DIRECTORIO_UPLOADS, exist_ok=True)
    nombre_unico = f"{uuid.uuid4().hex}{extension}"
    with open(os.path.join(DIRECTORIO_UPLOADS, nombre_unico), "wb") as f:
        f.write(contenido)
    return {"url": f"/archivos/{nombre_unico}", "nombre_archivo": nombre_unico}
