from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models import Student
from app.schemas import StudentCreate, StudentUpdate


def get_students(
    db: Session,
    search: str | None = None,
    status: str | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Student]:
    """Retrieve students with optional text search and status filtering."""
    stmt = select(Student)

    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Student.roll_number.ilike(pattern),
                Student.first_name.ilike(pattern),
                Student.last_name.ilike(pattern),
                Student.email.ilike(pattern),
                Student.course.ilike(pattern),
            )
        )

    if status and status != "All":
        stmt = stmt.where(Student.status == status)

    stmt = stmt.order_by(Student.id.desc()).offset(skip).limit(limit)
    return list(db.scalars(stmt).all())


def get_student(db: Session, student_id: int) -> Student | None:
    """Retrieve a single student by primary key ID."""
    return db.get(Student, student_id)


def get_student_by_email(db: Session, email: str) -> Student | None:
    """Retrieve a student by email address."""
    stmt = select(Student).where(Student.email == email)
    return db.scalars(stmt).first()


def get_student_by_roll_number(db: Session, roll_number: str) -> Student | None:
    """Retrieve a student by roll number."""
    stmt = select(Student).where(Student.roll_number == roll_number)
    return db.scalars(stmt).first()


def create_student(db: Session, student_in: StudentCreate) -> Student:
    """Insert a new student record into the database."""
    student = Student(**student_in.model_dump())
    db.add(student)
    db.commit()
    db.refresh(student)
    return student


def update_student(db: Session, student: Student, student_in: StudentUpdate) -> Student:
    """Update fields on an existing student record."""
    updates = student_in.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(student, field, value)

    db.add(student)
    db.commit()
    db.refresh(student)
    return student


def delete_student(db: Session, student: Student) -> None:
    """Delete an existing student record."""
    db.delete(student)
    db.commit()
