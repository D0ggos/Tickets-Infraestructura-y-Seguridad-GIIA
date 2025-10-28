from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.fastapi import models, schemas, security
from backend.fastapi.db import get_db
from backend.fastapi.auth import get_current_user


def _is_admin(user):
    role = (getattr(user, "role", "") or "").lower()
    return ("miembro" in role) or ("celula" in role) or ("célula" in role)

router = APIRouter(prefix="/users", tags=["users"])


@router.post("/", response_model=schemas.UserRead, status_code=status.HTTP_201_CREATED)
def create_user(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    # validar rol
    # normalizar y validar
    email = user_in.email.lower().strip()
    full_name = user_in.full_name.strip()
    if len(full_name) < 2:
        raise HTTPException(status_code=400, detail="El nombre completo es demasiado corto")

    # comprobar email único
    existing = db.query(models.User).filter(models.User.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="El correo ya está registrado")
    hashed = security.get_password_hash(user_in.password)
    user = models.User(
        full_name=full_name,
        email=email,
        hashed_password=hashed,
        role=user_in.role.value if hasattr(user_in.role, 'value') else user_in.role,
        is_active=True,
        approved=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.get("/", response_model=List[schemas.UserRead])
def list_users(pending: bool = False, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    q = db.query(models.User)
    # Only admins can list all users or see pending users.
    if not _is_admin(current_user):
        # non-admins only see their own user record
        q = q.filter(models.User.id == current_user.id)
        return q.order_by(models.User.created_at.desc()).all()
    if pending:
        q = q.filter(models.User.approved == False)
    return q.order_by(models.User.created_at.desc()).all()


@router.patch("/{user_id}/approve")
def approve_user(user_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    # only admins can approve users
    if not _is_admin(current_user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admins can approve users")
    user.approved = True
    db.commit()
    db.refresh(user)
    return {"ok": True}


@router.delete("/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    # only admins can deactivate (soft-delete) users
    if not _is_admin(current_user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admins can delete users")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    # soft-delete: mark user as inactive instead of removing rows
    user.is_active = False
    db.commit()
    db.refresh(user)
    return {"ok": True}