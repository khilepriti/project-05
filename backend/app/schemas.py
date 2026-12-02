from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


StudentStatus = Literal["Active", "Inactive", "Graduated"]


class StudentBase(BaseModel):
    """Shared validation fields for creating and updating students."""

    roll_number: str = Field(..., min_length=2, max_length=30, examples=["STU-2026-001"])
    first_name: str = Field(..., min_length=1, max_length=100, examples=["Aarav"])
    last_name: str = Field(..., min_length=1, max_length=100, examples=["Sharma"])
    email: EmailStr = Field(..., examples=["aarav.sharma@example.com"])
    phone: str | None = Field(default=None, max_length=20, examples=["+91-9876543210"])
    date_of_birth: date | None = Field(default=None, examples=["2003-05-14"])
    course: str = Field(..., min_length=2, max_length=120, examples=["Cloud & DevOps"])
    enrollment_year: int = Field(..., ge=1990, le=2100, examples=[2026])
    gpa: float | None = Field(default=None, ge=0.0, le=4.0, examples=[3.8])
    status: StudentStatus = Field(default="Active")

    @field_validator("roll_number", "first_name", "last_name", "course", mode="before")
    @classmethod
    def strip_required_strings(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("phone", mode="before")
    @classmethod
    def normalize_optional_phone(cls, value: object) -> object:
        if isinstance(value, str):
            cleaned = value.strip()
            return cleaned or None
        return value


class StudentCreate(StudentBase):
    """Payload schema for creating a new student."""


class StudentUpdate(BaseModel):
    """Payload schema for updating an existing student (supports partial or full updates)."""

    roll_number: str | None = Field(default=None, min_length=2, max_length=30)
    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, min_length=1, max_length=100)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=20)
    date_of_birth: date | None = None
    course: str | None = Field(default=None, min_length=2, max_length=120)
    enrollment_year: int | None = Field(default=None, ge=1990, le=2100)
    gpa: float | None = Field(default=None, ge=0.0, le=4.0)
    status: StudentStatus | None = None

    @field_validator("roll_number", "first_name", "last_name", "course", mode="before")
    @classmethod
    def strip_strings(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("phone", mode="before")
    @classmethod
    def normalize_phone(cls, value: object) -> object:
        if isinstance(value, str):
            cleaned = value.strip()
            return cleaned or None
        return value


class StudentResponse(StudentBase):
    """Response schema returned to API consumers."""

    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
