import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from .database import ES_POSTGRES, Base, engine
from .routes import usuarios, auth, productos, servicios, facturas, reportes, uploads, ventas, pqr, chatbot
from .seed import run_seed
from .storage import DIRECTORIO_UPLOADS, cloudinary_configurado

Base.metadata.create_all(bind=engine)


def _proteger_tablas_supabase() -> None:
    """
    Supabase expone por defecto las tablas del esquema 'public' mediante su
    API REST pública (PostgREST). Esta API no se usa en este proyecto (el
    backend se conecta directo a Postgres), así que se activa Row Level
    Security sin políticas: la API pública queda sin acceso a los datos y
    el backend (rol 'postgres', que ignora RLS) sigue funcionando igual.
    """
    if not ES_POSTGRES:
        return
    try:
        with engine.begin() as conn:
            for tabla in Base.metadata.tables:
                conn.execute(text(f'ALTER TABLE "{tabla}" ENABLE ROW LEVEL SECURITY'))
    except Exception as error:  # pragma: no cover
        print(f"[supabase] No fue posible activar RLS: {error}")


_proteger_tablas_supabase()

app = FastAPI(
    title="API JHM Tech Solutions",
    version="1.5.0"
)

# FRONTEND_URL admite varias URLs separadas por coma (p. ej. producción y
# un dominio propio). CORS_ORIGIN_REGEX permite además los despliegues de
# vista previa de Vercel, por ejemplo: https://mi-proyecto-.*\.vercel\.app
_origenes = {"http://localhost:5173", "https://jhmtechsoluctions-frontend.vercel.app/"}
for _url in os.getenv("FRONTEND_URL", "").split(","):
    _url = _url.strip().rstrip("/")
    if _url:
        _origenes.add(_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(_origenes),
    allow_origin_regex=os.getenv("CORS_ORIGIN_REGEX") or None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Solo se usa en desarrollo (sin Cloudinary). En Render el disco es efímero.
os.makedirs(DIRECTORIO_UPLOADS, exist_ok=True)
app.mount("/archivos", StaticFiles(directory=DIRECTORIO_UPLOADS), name="archivos")


@app.on_event("startup")
def sembrar_datos_iniciales():
    """Crea roles básicos (admin, empleado, cliente) y un usuario admin
    por defecto la primera vez que se levanta la API."""
    try:
        run_seed()
    except Exception as error:  # pragma: no cover
        # No detiene el arranque de la API si la siembra falla
        # (por ejemplo, si la base de datos aún no está lista).
        print(f"[seed] No fue posible sembrar datos iniciales: {error}")


app.include_router(auth.router)
app.include_router(usuarios.router)
app.include_router(productos.router)
app.include_router(servicios.router)
app.include_router(ventas.router)
app.include_router(facturas.router)
app.include_router(reportes.router)
app.include_router(uploads.router)
app.include_router(pqr.router)
app.include_router(chatbot.router)


@app.get("/")
def inicio():
    return {
        "success": True,
        "message": "API funcionando correctamente"
    }


@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    """Health check de Render (verifica también la conexión a la base de datos)."""
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok", "cloudinary": cloudinary_configurado()}
