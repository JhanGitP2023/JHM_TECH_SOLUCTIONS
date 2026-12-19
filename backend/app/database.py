import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()


def _normalizar_url(url: str | None) -> str:
    """
    Normaliza la cadena de conexión para SQLAlchemy + psycopg2.

    Supabase/Render entregan URLs con el esquema 'postgres://' o
    'postgresql://', que SQLAlchemy 2.x no acepta tal cual ('postgres')
    o que usaría el driver por defecto. Se fuerza 'postgresql+psycopg2'.
    Si no hay DATABASE_URL se usa SQLite local (solo desarrollo).
    """
    if not url:
        return "sqlite:///./jhm_local.db"
    url = url.strip()
    if url.startswith("postgres://"):
        url = "postgresql+psycopg2://" + url[len("postgres://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg2://" + url[len("postgresql://"):]
    return url


DATABASE_URL = _normalizar_url(os.getenv("DATABASE_URL"))
_url = make_url(DATABASE_URL)
ES_POSTGRES = _url.get_backend_name() == "postgresql"
ES_SQLITE = _url.get_backend_name() == "sqlite"

_engine_kwargs: dict = {
    "echo": os.getenv("SQL_ECHO", "false").lower() == "true",
    "pool_pre_ping": True,  # detecta conexiones cerradas por el pooler
}

if ES_POSTGRES:
    # Supabase exige SSL. Pool pequeño: el plan gratuito de Supabase y su
    # pooler tienen un límite bajo de conexiones simultáneas.
    _engine_kwargs.update(
        pool_size=int(os.getenv("DB_POOL_SIZE", "5")),
        max_overflow=int(os.getenv("DB_MAX_OVERFLOW", "5")),
        pool_recycle=300,
    )
    if "sslmode" not in _url.query:
        _engine_kwargs["connect_args"] = {"sslmode": "require"}
elif ES_SQLITE:
    _engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, **_engine_kwargs)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
