# Guía de despliegue — JHM Tech Solutions

| Pieza | Servicio |
|---|---|
| Base de datos | **Supabase** (PostgreSQL) |
| Backend (FastAPI) | **Render** |
| Frontend (React + Vite) | **Vercel** |
| Imágenes | **Cloudinary** |
| Correo de recuperación | **Brevo** (API HTTPS) |

Orden recomendado: **1 Supabase → 2 Cloudinary → 3 Brevo → 4 Render → 5 Vercel → 6 conectar Render con Vercel**.
Antes de empezar, sube el proyecto a un repositorio de GitHub (el `.env` real no se sube: está en `.gitignore`).

---

## 1. Supabase (base de datos)

1. Crea un proyecto en <https://supabase.com> y guarda la contraseña de la base de datos.
2. Pulsa **Connect** → pestaña **Session pooler** → copia la URI. Se ve así:
   `postgresql://postgres.abcdxyz:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres`
3. Reemplaza `[YOUR-PASSWORD]` por tu contraseña. Si tiene caracteres especiales (`@ # / : ?`), codifícalos (`@` → `%40`).

> Usa el **Session pooler** y no la conexión directa: la directa de Supabase es solo IPv6 y Render no puede alcanzarla.

No tienes que crear tablas a mano: el backend las crea al arrancar (`create_all`) y siembra los roles y el usuario administrador. También activa *Row Level Security* en todas las tablas para que la API pública de Supabase no pueda leer tus datos (el backend no se ve afectado).

## 2. Cloudinary (imágenes)

1. Crea una cuenta en <https://cloudinary.com>.
2. En **Dashboard → API Keys** copia la variable `CLOUDINARY_URL` (formato `cloudinary://API_KEY:API_SECRET@CLOUD_NAME`).

Las imágenes de productos y servicios que se suban desde el panel quedarán en la carpeta `jhm_tech_solutions` y en la base de datos se guarda la URL completa de Cloudinary.

## 3. Brevo (correo de recuperación)

Render bloquea SMTP (Gmail, puertos 25/465/587) en el plan gratuito, por eso el correo sale por API HTTPS.

1. Crea una cuenta gratuita en <https://www.brevo.com> (300 correos/día).
2. **Senders, domains & dedicated IPs → Senders → Add a sender**: agrega tu correo (por ejemplo, tu Gmail) y **verifícalo** con el código que te llega.
3. **SMTP & API → API Keys → Generate**: copia la clave (empieza con `xkeysib-`).
4. Usarás ese correo verificado como `SMTP_FROM` y la clave como `BREVO_API_KEY`.

> Si el remitente no está verificado en Brevo, el correo no se envía.

## 4. Render (backend)

**Opción A — Blueprint (recomendada):** en Render pulsa **New → Blueprint**, elige el repositorio y Render leerá `render.yaml`. Te pedirá los valores de las variables marcadas como secretas.

**Opción B — manual:** **New → Web Service** y configura:

| Campo | Valor |
|---|---|
| Root Directory | `backend` |
| Runtime | Python 3 |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips="*"` |
| Health Check Path | `/health` |

**Variables de entorno** (Environment):

| Variable | Valor |
|---|---|
| `PYTHON_VERSION` | `3.12.8` |
| `DATABASE_URL` | URI del Session pooler de Supabase (paso 1) |
| `SECRET_KEY` | cadena aleatoria larga (`python -c "import secrets; print(secrets.token_urlsafe(48))"`) |
| `FRONTEND_URL` | URL de Vercel, sin `/` final (se completa en el paso 6) |
| `CLOUDINARY_URL` | la de Cloudinary (paso 2) |
| `BREVO_API_KEY` | la clave de Brevo (paso 3) |
| `SMTP_FROM` | correo remitente verificado en Brevo |
| `SMTP_FROM_NAME` | `JHM Tech Solutions` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_DOCUMENTO` | credenciales del administrador inicial |
| `OPENAI_API_KEY` (opcional) | si no la pones, el chatbot responde por reglas |

Cuando termine el despliegue, abre `https://TU-API.onrender.com/health`: debe responder `{"status":"ok","cloudinary":true}`.

> El plan gratuito de Render duerme el servicio tras ~15 min sin tráfico; la primera petición después tarda ~30-60 s en responder.

## 5. Vercel (frontend)

1. En <https://vercel.com> pulsa **Add New → Project** y elige el repositorio.
2. **Root Directory:** `frontend`. Framework: Vite (se detecta solo; `vercel.json` ya incluye la regla para que las rutas de React Router, como `/recuperar-contrasena`, funcionen al recargar).
3. En **Environment Variables** agrega:
   `VITE_API_URL` = `https://TU-API.onrender.com` (sin `/` final).
4. **Deploy**. Anota la URL que te da Vercel (`https://tu-proyecto.vercel.app`).

> Vite incrusta `VITE_API_URL` al compilar: si la cambias, vuelve a desplegar.

## 6. Conectar Render con Vercel

1. En Render, edita `FRONTEND_URL` con la URL de Vercel (sin `/` final) y guarda. Esto habilita CORS y define el dominio de los enlaces del correo de recuperación.
2. (Opcional) Para permitir también las vistas previas de Vercel, agrega `CORS_ORIGIN_REGEX` = `https://tu-proyecto-.*\.vercel\.app`.

---

## Recuperación de contraseña: cómo funciona

1. El usuario va a **¿Olvidaste tu contraseña?** (`/recuperar-contrasena`) e ingresa su correo.
2. El backend genera un token de un solo uso (vence en 30 min; solo se guarda su hash SHA-256) e invalida los enlaces anteriores.
3. Brevo envía un correo a la bandeja del correo registrado con un botón que apunta a  
   `https://tu-proyecto.vercel.app/recuperar-contrasena?token=...`
4. Al abrir el enlace, el usuario define su nueva contraseña y vuelve a iniciar sesión.

Por seguridad, la API responde lo mismo exista o no el correo, para no revelar qué cuentas están registradas.

**Probar:** crea un usuario con tu correo real (o usa uno existente), pide la recuperación y revisa la bandeja de entrada (y spam).

## Desarrollo local

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # sin DATABASE_URL usa SQLite local; sin correo imprime el enlace en consola
uvicorn app.main:app --reload

# Frontend
cd frontend
cp .env.example .env
npm install && npm run dev
```

## Problemas frecuentes

| Síntoma | Causa / solución |
|---|---|
| `Network is unreachable` al conectar a la BD | Usaste la conexión directa de Supabase; usa la del **Session pooler**. |
| `password authentication failed` | Contraseña mal copiada o sin codificar caracteres especiales. |
| Error de CORS en el navegador | `FRONTEND_URL` en Render no coincide exactamente con la URL de Vercel (sin `/` final). |
| 404 al recargar una ruta del frontend | Falta `frontend/vercel.json` o el Root Directory no es `frontend`. |
| El correo no llega | Remitente (`SMTP_FROM`) no verificado en Brevo; revisa spam y los logs de Render (`[email] ...`). |
| Las imágenes subidas se pierden | Falta `CLOUDINARY_URL`: sin ella se guardan en disco, que en Render es efímero. `/health` muestra `"cloudinary": false`. |
