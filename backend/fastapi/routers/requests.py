from fastapi import APIRouter, Depends, HTTPException, status
from datetime import datetime
from sqlalchemy.orm import Session
import uuid
from typing import List

from backend.fastapi.db import get_db
from backend.fastapi import models, schemas
from backend.fastapi.auth import get_current_user


def _is_admin(user):
    role = (getattr(user, "role", "") or "").lower()
    return ("miembro" in role) or ("celula" in role) or ("célula" in role)

router = APIRouter(prefix="/requests", tags=["requests"])


@router.get("/", response_model=List[schemas.RequestOut])
def list_requests(mine: bool = False, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    if mine:
        data = db.query(models.Request).filter(models.Request.requester_id == current_user.id).order_by(models.Request.created_at.desc()).all()
    else:
        # only admins can list all requests
        if not _is_admin(current_user):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to list all requests")
        data = db.query(models.Request).order_by(models.Request.created_at.desc()).all()
    return data


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.RequestOut)
def create_request(payload: schemas.RequestCreate, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    # expected payload: title, description, request_type_id
    title = payload.title
    description = payload.description
    request_type_id = payload.request_type_id
    if not title or not request_type_id:
        raise HTTPException(status_code=400, detail="title and request_type_id required")

    # verify request_type exists
    rt = db.query(models.RequestType).filter(models.RequestType.id == request_type_id).first()
    if not rt:
        raise HTTPException(status_code=400, detail="Invalid request_type_id")

    req = models.Request(
        id=str(uuid.uuid4()),
        requester_id=current_user.id,
        request_type_id=request_type_id,
        title=title,
        description=description,
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return req


@router.patch("/{request_id}")
def update_request(request_id: str, payload: dict, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    req = db.query(models.Request).filter(models.Request.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    # Only admins can update requests (status/response/responded_by/closed_at)
    if not _is_admin(current_user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admins can update requests")
    # allow updating status, response, responded_by, closed_at
    for key in ["status", "response", "responded_by", "closed_at"]:
        if key in payload:
            # closed_at must be converted to a Python datetime for SQLite DateTime columns
            if key == "closed_at":
                val = payload.get("closed_at")
                if val is None:
                    setattr(req, "closed_at", None)
                else:
                    # accept ISO strings like 2025-10-27T03:41:08.505Z or with offset
                    if isinstance(val, str):
                        try:
                            # normalize trailing Z to +00:00 for fromisoformat
                            v = val
                            if v.endswith("Z"):
                                v = v.replace("Z", "+00:00")
                            dt = datetime.fromisoformat(v)
                        except Exception:
                            raise HTTPException(status_code=400, detail="closed_at must be an ISO datetime string")
                        setattr(req, "closed_at", dt)
                    else:
                        # if caller provided a timestamp/datetime-like object, try to set directly
                        setattr(req, "closed_at", val)
            else:
                setattr(req, key, payload[key])
    db.commit()
    db.refresh(req)
    return req


@router.get("/{request_id}/messages", response_model=List[schemas.RequestMessageOut])
def list_request_messages(request_id: str, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    req = db.query(models.Request).filter(models.Request.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    # only admins or the requester can view messages
    if (not _is_admin(current_user)) and current_user.id != req.requester_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view messages for this request")
    msgs = db.query(models.RequestMessage).filter(models.RequestMessage.request_id == request_id).order_by(models.RequestMessage.created_at.asc()).all()
    # attach sender info fields for the schema
    out = []
    for m in msgs:
        o = m
        # dynamically add attributes used by schema
        try:
            # prefer stored sender_full_name/sender_email on the message (snapshot),
            # otherwise fall back to the related user fields
            sender_name = getattr(m, 'sender_full_name', None) or (m.sender.full_name if m.sender else None)
            sender_email = getattr(m, 'sender_email', None) or (m.sender.email if m.sender else None)
            setattr(o, "sender_full_name", sender_name)
            setattr(o, "sender_email", sender_email)
        except Exception:
            setattr(o, "sender_full_name", None)
            setattr(o, "sender_email", None)
        out.append(o)
    return out


@router.post("/{request_id}/messages", status_code=status.HTTP_201_CREATED, response_model=schemas.RequestMessageOut)
def create_request_message(request_id: str, payload: schemas.RequestMessageCreate, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    req = db.query(models.Request).filter(models.Request.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    # only admins or the requester can post messages
    if (not _is_admin(current_user)) and current_user.id != req.requester_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to post messages to this request")
    # prevent posting messages to closed requests
    if getattr(req, "status", None) == "closed":
        raise HTTPException(status_code=400, detail="Cannot post messages to closed request")
    # create message and persist sender's name/email at time of creation if the DB table has those columns
    msg = models.RequestMessage(request_id=request_id, sender_id=current_user.id, message=payload.message)
    db.add(msg)
    # optional: update request.response with latest message
    req.response = payload.message
    # if client provided a status (e.g., marking in_progress), only admins may change it
    if getattr(payload, "status", None):
        if not _is_admin(current_user):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admins can change request status")
        req.status = payload.status
    db.commit()
    db.refresh(msg)
    # attach sender info (prefer persisted fields, fallback to relationship)
    try:
        if not getattr(msg, 'sender_full_name', None):
            setattr(msg, 'sender_full_name', msg.sender.full_name if msg.sender else None)
        if not getattr(msg, 'sender_email', None):
            setattr(msg, 'sender_email', msg.sender.email if msg.sender else None)
    except Exception:
        setattr(msg, "sender_full_name", None)
        setattr(msg, "sender_email", None)
    return msg
