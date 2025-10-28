from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid
from typing import List

from backend.fastapi.db import get_db
from backend.fastapi import models, schemas
from backend.fastapi.auth import get_current_user


def _is_admin(user):
    role = (getattr(user, "role", "") or "").lower()
    return ("miembro" in role) or ("celula" in role) or ("célula" in role)

router = APIRouter(prefix="/request_types", tags=["request_types"])


@router.get("/", response_model=List[schemas.RequestTypeOut])
def list_request_types(active: bool = True, db: Session = Depends(get_db)):
    q = db.query(models.RequestType)
    if active:
        q = q.filter(models.RequestType.is_active == True)
    return q.order_by(models.RequestType.name).all()


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.RequestTypeOut)
def create_request_type(payload: dict, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    name = payload.get("name")
    description = payload.get("description")
    if not name:
        raise HTTPException(status_code=400, detail="name required")
    # only admins can create request types
    if not _is_admin(current_user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admins can create request types")
    rt = models.RequestType(id=str(uuid.uuid4()), name=name, description=description, created_by=str(current_user.id))
    db.add(rt)
    db.commit()
    db.refresh(rt)
    return rt


@router.delete("/{type_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_request_type(type_id: str, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    # only admins can delete (soft-delete) request types
    if not _is_admin(current_user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admins can delete request types")
    rt = db.query(models.RequestType).filter(models.RequestType.id == type_id).first()
    if not rt:
        raise HTTPException(status_code=404, detail="Request type not found")
    # soft-delete: mark as inactive so historical requests remain consistent
    rt.is_active = False
    db.commit()
    return None
