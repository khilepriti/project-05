import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchStudentById, updateStudent } from "../api/studentsApi";
import StudentForm from "../components/StudentForm";

export default function StudentEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchStudentById(id);
        if (active) setStudent(data);
      } catch (err) {
        if (active) setError(err.message || "Failed to load student.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleUpdate(payload) {
    setSubmitting(true);
    setError("");
    try {
      await updateStudent(id, payload);
      navigate(`/students/${id}`);
    } catch (err) {
      setError(err.message || "Failed to update student.");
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
          <h1>Edit Student</h1>
          <p className="muted">Update existing student information in PostgreSQL.</p>
        </div>
      </div>

      {loading ? (
        <div className="card empty-state">Loading student details...</div>
      ) : !student ? (
        <div className="alert alert-error">{error || "Student not found."}</div>
      ) : (
        <StudentForm
          initialData={student}
          onSubmit={handleUpdate}
          submitLabel="Update Student"
          isSubmitting={submitting}
          error={error}
        />
      )}
    </section>
  );
}
