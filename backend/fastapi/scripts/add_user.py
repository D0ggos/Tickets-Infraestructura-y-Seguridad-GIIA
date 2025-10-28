#!/usr/bin/env python3
"""
Script para agregar un usuario a la base de datos SQLite del backend.
Uso:
  python backend/fastapi/scripts/add_user.py --full-name "Nombre Apellido" --email user@example.com --password secret123 --role external_user [--approve]

Role puede ser: "cell_member" | "external_user" o los valores legibles: "Miembro de Célula" | "Externo"
Por defecto el usuario se creará con approved=False a menos que se pase --approve.
"""
import argparse
import sys
import os

# Ensure project root is on sys.path so imports like `backend.fastapi` work
# This allows running the script from its folder directly.
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from backend.fastapi.db import SessionLocal
from backend.fastapi import models
from backend.fastapi.security import get_password_hash
from passlib.hash import pbkdf2_sha256


def normalize_role(role_arg: str) -> str:
    # acepta varias formas
    mapping = {
        "cell_member": "Miembro de Célula",
        "member": "Miembro de Célula",
        "miembro": "Miembro de Célula",
        "miembro de célula": "Miembro de Célula",
        "miembro de celula": "Miembro de Célula",
        "miembro_de_celula": "Miembro de Célula",
        "external_user": "Externo",
        "external": "Externo",
        "externo": "Externo",
        "ex": "Externo",
        "externo_user": "Externo",
        "miembro": "Miembro de Célula",
        "externe": "Externo",
    }
    key = role_arg.strip()
    # try exact match first
    if key in mapping:
        return mapping[key]
    # try case-insensitive
    lk = key.lower()
    if lk in mapping:
        return mapping[lk]
    # accept the Spanish literal values
    if role_arg in ("Miembro de Célula", "Externo"):
        return role_arg
    if role_arg.lower() in ("miembro de célula", "miembro de celula"):
        return "Miembro de Célula"
    if role_arg.lower() == "externo":
        return "Externo"
    # fallback: use provided string
    return role_arg


def main():
    parser = argparse.ArgumentParser(description="Agregar usuario a la BD (backend/fastapi)")
    parser.add_argument("--full-name", required=True, help="Nombre completo del usuario")
    parser.add_argument("--email", required=True, help="Email del usuario")
    parser.add_argument("--password", required=True, help="Contraseña (plaintext); será hasheada antes de guardar")
    parser.add_argument("--role", default="Externo", help="Rol del usuario (cell_member|external_user|Miembro de Célula|Externo)")
    parser.add_argument("--approve", action="store_true", help="Si se incluye, el usuario se creará aprobado (approved=True)")

    args = parser.parse_args()

    full_name = args.full_name.strip()
    email = args.email.strip().lower()
    password = args.password
    role = normalize_role(args.role)
    approved = bool(args.approve)

    if len(full_name) < 2:
        print("Error: full name demasiado corto", file=sys.stderr)
        sys.exit(2)
    if "@" not in email:
        print("Error: email inválido", file=sys.stderr)
        sys.exit(2)
    if len(password) < 6:
        print("Error: la contraseña debe tener al menos 6 caracteres", file=sys.stderr)
        sys.exit(2)

    db = SessionLocal()
    try:
        existing = db.query(models.User).filter(models.User.email == email).first()
        if existing:
            print(f"Error: el email {email} ya está registrado", file=sys.stderr)
            sys.exit(3)

        try:
            hashed = get_password_hash(password)
        except Exception as e:
            # fallback to direct pbkdf2 in case bcrypt/CryptContext fails
            print("Warning: hashing with CryptContext failed, falling back to pbkdf2_sha256", file=sys.stderr)
            hashed = pbkdf2_sha256.hash(password)
        user = models.User(
            full_name=full_name,
            email=email,
            hashed_password=hashed,
            role=role,
            is_active=True,
            approved=approved,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print("Usuario creado correctamente:")
        print(f"  id: {user.id}")
        print(f"  full_name: {user.full_name}")
        print(f"  email: {user.email}")
        print(f"  role: {user.role}")
        print(f"  approved: {user.approved}")
        sys.exit(0)
    except Exception as e:
        db.rollback()
        print("Error al crear usuario:", str(e), file=sys.stderr)
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()
