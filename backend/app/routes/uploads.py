import os

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.concurrency import run_in_threadpool

from ..auth import get_current_user, require_roles
from ..storage import DIRECTORIO_UPLOADS, guardar_imagen

router = APIRouter(prefix="/uploads", tags=["Archivos"])

EXTENSIONES_PERMITIDAS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
TIPOS_MIME_PERMITIDOS = {"image/jpeg", "image/png", "image/webp", "image/gif"}
TAMANO_MAXIMO_BYTES = 5 * 1024 * 1024  # 5 MB


async def _guardar_imagen_validada(archivo: UploadFile) -> dict:
    extension = os.path.splitext(archivo.filename or "")[1].lower()
    if extension not in EXTENSIONES_PERMITIDAS:
        raise HTTPException(
            status_code=400,
            detail=(
                "Formato de archivo no permitido. Usa "
                f"{', '.join(sorted(EXTENSIONES_PERMITIDAS))}."
            ),
        )
    if archivo.content_type not in TIPOS_MIME_PERMITIDOS:
        raise HTTPException(
            status_code=400, detail="El archivo debe ser una imagen válida."
        )

    contenido = await archivo.read()
    if len(contenido) > TAMANO_MAXIMO_BYTES:
        raise HTTPException(
            status_code=400,
            detail="La imagen supera el tamaño máximo permitido (5 MB).",
        )
    if len(contenido) == 0:
        raise HTTPException(status_code=400, detail="El archivo está vacío.")

    try:
        return await run_in_threadpool(guardar_imagen, contenido, extension)
    except Exception as error:
        print(f"[storage] Error al guardar la imagen: {error}")
        raise HTTPException(
            status_code=502,
            detail="No fue posible guardar la imagen. Intenta nuevamente.",
        )


@router.post("/imagen", dependencies=[Depends(require_roles("admin", "empleado"))])
async def subir_imagen(archivo: UploadFile = File(...)):
    """Sube imágenes de productos y servicios; solo para admin y empleados."""
    return await _guardar_imagen_validada(archivo)


@router.post("/perfil", dependencies=[Depends(get_current_user)])
async def subir_foto_perfil(archivo: UploadFile = File(...)):
    """Sube la foto de perfil del usuario autenticado."""
    return await _guardar_imagen_validada(archivo)
