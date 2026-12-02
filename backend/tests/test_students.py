import os
from pathlib import Path

TEST_DB_PATH = Path("./test_students.db")
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH}"

import pytest
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app


@pytest.fixture(autouse=True)
def reset_database():
    """Create fresh tables before each test and remove test database after the session."""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="session", autouse=True)
def cleanup_test_db_file():
    yield
    engine.dispose()
    if TEST_DB_PATH.exists():
        TEST_DB_PATH.unlink()


client = TestClient(app)


def sample_student_payload(**overrides):
    data = {
        "roll_number": "STU-2026-001",
        "first_name": "Aarav",
        "last_name": "Sharma",
        "email": "aarav.sharma@example.com",
        "phone": "+91-9876543210",
        "date_of_birth": "2003-05-14",
        "course": "Cloud & DevOps",
        "enrollment_year": 2026,
        "gpa": 3.85,
        "status": "Active",
    }
    data.update(overrides)
    return data


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "healthy", "database": "connected"}


def test_create_and_get_student():
    payload = sample_student_payload()
    create_res = client.post("/api/students", json=payload)
    assert create_res.status_code == 201
    created = create_res.json()
    assert created["roll_number"] == payload["roll_number"]
    assert created["email"] == payload["email"]
    assert "id" in created

    get_res = client.get(f"/api/students/{created['id']}")
    assert get_res.status_code == 200
    assert get_res.json()["first_name"] == "Aarav"


def test_list_and_search_students():
    client.post("/api/students", json=sample_student_payload())
    client.post(
        "/api/students",
        json=sample_student_payload(
            roll_number="STU-2026-002",
            first_name="Priya",
            last_name="Patel",
            email="priya.patel@example.com",
            course="Kubernetes Engineering",
            status="Graduated",
        ),
    )

    all_res = client.get("/api/students")
    assert all_res.status_code == 200
    assert len(all_res.json()) == 2

    search_res = client.get("/api/students", params={"search": "Priya"})
    assert search_res.status_code == 200
    assert len(search_res.json()) == 1
    assert search_res.json()[0]["roll_number"] == "STU-2026-002"

    status_res = client.get("/api/students", params={"status": "Graduated"})
    assert status_res.status_code == 200
    assert len(status_res.json()) == 1


def test_update_student():
    create_res = client.post("/api/students", json=sample_student_payload())
    student_id = create_res.json()["id"]

    update_res = client.put(
        f"/api/students/{student_id}",
        json={"course": "AWS Solutions Architecture", "gpa": 3.95, "status": "Graduated"},
    )
    assert update_res.status_code == 200
    updated = update_res.json()
    assert updated["course"] == "AWS Solutions Architecture"
    assert updated["gpa"] == 3.95
    assert updated["status"] == "Graduated"


def test_delete_student():
    create_res = client.post("/api/students", json=sample_student_payload())
    student_id = create_res.json()["id"]

    delete_res = client.delete(f"/api/students/{student_id}")
    assert delete_res.status_code == 204

    get_res = client.get(f"/api/students/{student_id}")
    assert get_res.status_code == 404


def test_duplicate_email_or_roll_returns_409():
    client.post("/api/students", json=sample_student_payload())

    dup_roll = client.post(
        "/api/students",
        json=sample_student_payload(email="other@example.com"),
    )
    assert dup_roll.status_code == 409

    dup_email = client.post(
        "/api/students",
        json=sample_student_payload(roll_number="STU-2026-999"),
    )
    assert dup_email.status_code == 409
