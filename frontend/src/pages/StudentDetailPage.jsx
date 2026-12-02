import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteStudent, fetchStudentById } from "../api/studentsApi";

export default function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchStudentById(id);
        if (active) setStudent(data);
      } catch (err) {
        if (active) setError(err.message || "Failed to fetch student details.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!student) return;
    const confirmed = window.confirm(
      `Permanently delete ${student.first_name} ${student.last_name}?`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await deleteStudent(student.id);
      navigate("/");
    } catch (err) {
      setError(err.message || "Failed to delete student.");
      setDeleting(false);
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <Link to="/" className="back-link">
            ← Back to Students
          </Link>
          <h1>Student Profile</h1>
        </div>

        {student && (
          <div className="header-actions">
            <Link to={`/students/${student.id}/edit`} className="btn btn-secondary">
              Edit Record
            </Link>
            <button
              type="button"
              className="btn btn-danger"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? "Deleting..." : "Delete Record"}
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="card empty-state">Loading student profile...</div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : !student ? (
        <div className="alert alert-error">Student not found.</div>
      ) : (
        <div className="card detail-card">
          <div className="detail-top">
            <div>
              <h2>
                {student.first_name} {student.last_name}
              </h2>
              <p className="muted mono">{student.roll_number}</p>
            </div>
            <span className={`badge badge-${student.status.toLowerCase()}`}>
              {student.status}
            </span>
          </div>

          <dl className="detail-grid">
            <div>
              <dt>Email</dt>
              <dd>{student.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{student.phone || "—"}</dd>
            </div>
            <div>
              <dt>Course / Department</dt>
              <dd>{student.course}</dd>
            </div>
            <div>
              <dt>Enrollment Year</dt>
              <dd>{student.enrollment_year}</dd>
            </div>
            <div>
              <dt>Date of Birth</dt>
              <dd>{student.date_of_birth || "—"}</dd>
            </div>
            <div>
              <dt>GPA</dt>
              <dd>{student.gpa !== null && student.gpa !== undefined ? student.gpa.toFixed(2) : "—"}</dd>
            </div>
            <div>
              <dt>Created At</dt>
              <dd>{new Date(student.created_at).toLocaleString()}</dd>
            </div>
            <div>
              <dt>Last Updated</dt>
              <dd>{new Date(student.updated_at).toLocaleString()}</dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
}
