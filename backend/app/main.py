import logging
import time
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import crud
from app.config import settings
from app.database import Base, engine, get_db
from app.schemas import StudentCreate, StudentResponse, StudentUpdate

logger = logging.getLogger("uvicorn.error")


def init_database_with_retry(max_attempts: int = 10, delay_seconds: float = 2.0) -> None:
    """Ensure database is reachable and create tables, retrying for container startup order."""
    for attempt in range(1, max_attempts + 1):
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            Base.metadata.create_all(bind=engine)
            logger.info("Database connection established and tables verified.")
            return
        except Exception as exc:
            logger.warning(
                "Database not ready (attempt %d/%d): %s", attempt, max_attempts, exc
            )
            if attempt == max_attempts:
                raise
            time.sleep(delay_seconds)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_database_with_retry()
    yield


app = FastAPI(
    title="Student Information Management API",
    description="FastAPI + PostgreSQL CRUD backend for managing student records.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _ensure_unique_fields(
    db: Session,
    email: str | None = None,
    roll_number: str | None = None,
    exclude_id: int | None = None,
) -> None:
    """Raise 409 Conflict if email or roll_number already belongs to another student."""
    if roll_number:
        existing_roll = crud.get_student_by_roll_number(db, roll_number)
        if existing_roll and existing_roll.id != exclude_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Roll number '{roll_number}' is already registered.",
            )

    if email:
        existing_email = crud.get_student_by_email(db, email)
        if existing_email and existing_email.id != exclude_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Email '{email}' is already registered.",
            )


@app.get("/health", tags=["Health"])
def health_check(db: Session = Depends(get_db)) -> dict[str, str]:
    """Health check endpoint used by Docker, Kubernetes probes, and AWS load balancers."""
    db.execute(text("SELECT 1"))
    return {"status": "healthy", "database": "connected"}


@app.get("/api/students", response_model=list[StudentResponse], tags=["Students"])
def list_students(
    search: str | None = Query(default=None, description="Search by name, roll number, email, or course"),
    status_filter: str | None = Query(default=None, alias="status"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    """List all students with optional search and status filters."""
    return crud.get_students(db, search=search, status=status_filter, skip=skip, limit=limit)


@app.get("/api/students/{student_id}", response_model=StudentResponse, tags=["Students"])
def get_student(student_id: int, db: Session = Depends(get_db)):
    """Get a single student by ID."""
    student = crud.get_student(db, student_id)
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")
    return student


@app.post(
    "/api/students",
    response_model=StudentResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Students"],
)
def create_student(student_in: StudentCreate, db: Session = Depends(get_db)):
    """Create a new student record."""
    _ensure_unique_fields(db, email=student_in.email, roll_number=student_in.roll_number)
    return crud.create_student(db, student_in)


@app.put("/api/students/{student_id}", response_model=StudentResponse, tags=["Students"])
@app.patch("/api/students/{student_id}", response_model=StudentResponse, tags=["Students"])
def update_student(student_id: int, student_in: StudentUpdate, db: Session = Depends(get_db)):
    """Update an existing student record."""
    student = crud.get_student(db, student_id)
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")

    _ensure_unique_fields(
        db,
        email=student_in.email,
        roll_number=student_in.roll_number,
        exclude_id=student_id,
    )
    return crud.update_student(db, student, student_in)


@app.delete(
    "/api/students/{student_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Students"],
)
def delete_student(student_id: int, db: Session = Depends(get_db)):
    """Delete a student record."""
    student = crud.get_student(db, student_id)
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")
    crud.delete_student(db, student)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
