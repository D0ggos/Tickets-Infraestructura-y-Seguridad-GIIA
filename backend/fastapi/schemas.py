from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from enum import Enum
from datetime import datetime
from typing import List


class RoleEnum(str, Enum):
    MIEMBRO = "Miembro de Célula"
    EXTERNO = "Externo"


class UserCreate(BaseModel):
    full_name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: RoleEnum


class UserRead(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: RoleEnum
    is_active: bool
    approved: bool
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


class RequestCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: Optional[str] = None
    request_type_id: str


class RequestOut(BaseModel):
    id: str
    requester_id: int
    request_type_id: str
    title: str
    description: Optional[str] = None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class RequestMessageCreate(BaseModel):
    message: str
    status: Optional[str] = None


class RequestMessageOut(BaseModel):
    id: int
    request_id: str
    sender_id: int
    message: str
    created_at: datetime
    sender_full_name: Optional[str] = None
    sender_email: Optional[EmailStr] = None

    class Config:
        from_attributes = True


class RequestTypeOut(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    is_active: bool
    created_at: Optional[datetime]
    created_by: Optional[str]

    class Config:
        from_attributes = True
