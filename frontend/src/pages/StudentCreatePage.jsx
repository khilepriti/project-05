import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createStudent } from "../api/studentsApi";
import StudentForm from "../components/StudentForm";

export default function StudentCreatePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate(payload) {
    setSubmitting(true);
    setError("");
    try {
      const created = await createStudent(payload);
      navigate(`/students/${created.id}`);
    } catch (err) {
      setError(err.message || "Unable to create student.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <Link to="/" className="back-link">
            ← Back to Students
          </Link>
          <h1>Register New Student</h1>
          <p className="muted">Create a new student record in the PostgreSQL database.</p>
        </div>
      </div>

      <StudentForm
        onSubmit={handleCreate}
        submitLabel="Create Student"
        isSubmitting={submitting}
        error={error}
      />
    </section>
  );
}
