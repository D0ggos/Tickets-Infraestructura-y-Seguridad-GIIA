from fastapi import FastAPI
from backend.fastapi.routers import example_router
from backend.fastapi.routers import users as users_router
from backend.fastapi.routers import auth as auth_router
from fastapi.middleware.cors import CORSMiddleware
from . import settings

# Nuevas importaciones para crear tablas sqlite al iniciar
from .db import engine, Base
from . import models  # asegura que los modelos se registren en Base
from .db import SessionLocal
import uuid

app = FastAPI()

# CORS: permitir peticiones desde el frontend de desarrollo
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(example_router.router)
app.include_router(users_router.router)
app.include_router(auth_router.router)
from backend.fastapi.routers import requests as requests_router
from backend.fastapi.routers import request_types as request_types_router

app.include_router(requests_router.router)
app.include_router(request_types_router.router)

@app.on_event("startup")
def on_startup():
    # Crea el fichero sqlite (db.sqlite3) y todas las tablas definidas en models.py
    Base.metadata.create_all(bind=engine)

    # Asegura que existan los tipos de solicitud por defecto
    default_types = [
        "Despliegue de Página",
        "Solicitud de acceso a Servidor",
        "Otros",
    ]
    db = SessionLocal()
    try:
        for name in default_types:
            exists = db.query(models.RequestType).filter(models.RequestType.name == name).first()
            if not exists:
                rt = models.RequestType(id=str(uuid.uuid4()), name=name, description=None)
                db.add(rt)
        db.commit()
    finally:
        db.close()

@app.get('/')
def read_root():
    return {"message": "¡Bienvenido a FastAPI!"}