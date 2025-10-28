from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from backend.fastapi.db import get_db
from backend.fastapi.auth import authenticate_user, create_access_token, get_current_user, get_user_by_email
from backend.fastapi.schemas_auth import Token
from backend.fastapi.schemas import UserRead, UserCreate
from backend.fastapi import models
from backend.fastapi.security import get_password_hash
from fastapi import Body
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/token", response_model=Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # check if user exists and is pending approval
    maybe_user = get_user_by_email(db, form_data.username)
    if maybe_user and hasattr(maybe_user, "approved") and not maybe_user.approved:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Cuenta pendiente de aprobación",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=UserRead)
def read_current_user(current_user = Depends(get_current_user)):
    return current_user


@router.post("/login", response_model=Token)
def login_json(payload: dict = Body(...), db: Session = Depends(get_db)):
    # espera {"email": "...", "password": "..."}
    email = payload.get("email")
    password = payload.get("password")
    if not email or not password:
        raise HTTPException(status_code=400, detail="email and password required")
    maybe_user = get_user_by_email(db, email)
    if maybe_user and hasattr(maybe_user, "approved") and not maybe_user.approved:
        raise HTTPException(status_code=401, detail="Cuenta pendiente de aprobación")

    user = authenticate_user(db, email, password)
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}



@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(payload: UserCreate, db: Session = Depends(get_db)):
    # payload: full_name, email, password, role
    email = payload.email.lower().strip()
    existing = db.query(models.User).filter(models.User.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = get_password_hash(payload.password)
    user = models.User(
        full_name=payload.full_name,
        email=email,
        hashed_password=hashed,
        role=payload.role.value if hasattr(payload.role, 'value') else payload.role,
        approved=False,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Could not create user")
    db.refresh(user)

    # Do NOT return a token for unapproved users. They must wait approval.
    return {"detail": "Cuenta creada. Pendiente de aprobación por un miembro de célula."}
