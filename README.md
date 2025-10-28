# giia-request-hub

Repositorio monorepo con frontend (Vite + React + TypeScript) y backend (FastAPI).

## Resumen

Este proyecto contiene:
- Frontend: aplicación React construida con Vite (carpeta raíz `src/`).
- Backend: API con FastAPI (ubicada en `backend/fastapi`).

Se explican a continuación los pasos mínimos para levantar localmente el backend y el frontend.

## Requisitos

- Python 3.11.0 (el backend fue probado con esta versión).
- Node.js y npm (para el frontend). Recomendado instalar con `nvm`.

## Backend (FastAPI)

1. Desde la carpeta raíz del repositorio, instala las dependencias de Python:

```sh
# Instalar en el entorno activo (recomendado crear un virtualenv primero)
python -m pip install -r backend/fastapi/requirements.txt
```

2. Levantar el servidor de desarrollo con Uvicorn (ejecutar desde la carpeta raíz del repo):

```sh
python -m uvicorn backend.fastapi.main:app --reload
```

3. Por defecto Uvicorn sirve en http://127.0.0.1:8000. La opción `--reload` activa recarga automática al cambiar código.

Notas:
- Asegúrate de usar Python 3.11.0 si necesitas reproducir el entorno de desarrollo original.
- Si gestionas varios entornos Python, crea y activa un virtualenv o usa `python -m venv .venv` y `source .venv/bin/activate` antes de instalar requisitos.

## Frontend (Vite + React)

1. Instala las dependencias de Node desde la carpeta raíz del proyecto:

```sh
npm install
```

2. Inicia el servidor de desarrollo (Vite):

```sh
npm run dev
```

3. Por defecto Vite sirve en http://localhost:5173.

## Desarrollo y arreglos comunes

- Si el backend o frontend usan variables de entorno, revisa los archivos `backend/fastapi/README.md` o la configuración correspondiente para detalles.
- Para ejecutar tests (si los hay), busca los scripts correspondientes en cada carpeta.

## Archivos importantes

- `backend/fastapi/` — código del backend (FastAPI).
- `src/` — código del frontend (React + Vite).
- `package.json` — scripts y dependencias del frontend.
- `backend/fastapi/requirements.txt` — dependencias Python del backend.

Si necesitas que agregue scripts adicionales (por ejemplo, `Makefile` o instrucciones para Docker), dímelo y lo preparo.
