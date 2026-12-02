import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteStudent, fetchStudents } from "../api/studentsApi";

export default function StudentListPage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchStudents({ search, status: statusFilter });
      setStudents(data);
    } catch (err) {
      setError(err.message || "Failed to load students from backend.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStudents();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  async function handleDelete(student) {
    const confirmed = window.confirm(
      `Delete ${student.first_name} ${student.last_name} (${student.roll_number})?`
    );
    if (!confirmed) return;

    setDeletingId(student.id);
    setError("");
    try {
      await deleteStudent(student.id);
      setStudents((prev) => prev.filter((item) => item.id !== student.id));
    } catch (err) {
      setError(err.message || "Failed to delete student.");
    } finally {
      setDeletingId(null);
    }
  }

  const activeCount = students.filter((s) => s.status === "Active").length;
  const graduatedCount = students.filter((s) => s.status === "Graduated").length;
  const gpaValues = students.map((s) => s.gpa).filter((v) => v !== null && v !== undefined);
  const avgGpa =
    gpaValues.length > 0
      ? (gpaValues.reduce((sum, v) => sum + v, 0) / gpaValues.length).toFixed(2)
      : "—";

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Students Directory</h1>
          <p className="muted">
            Manage student records stored in PostgreSQL via FastAPI CRUD endpoints.
          </p>
        </div>
        <Link to="/students/new" className="btn btn-primary">
          + Register Student
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Records</span>
          <strong className="stat-value">{students.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Students</span>
          <strong className="stat-value">{activeCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Graduated</span>
          <strong className="stat-value">{graduatedCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Average GPA</span>
          <strong className="stat-value">{avgGpa}</strong>
        </div>
      </div>

      <div className="card toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="Search by roll number, name, email, or course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="status-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Graduated">Graduated</option>
        </select>
        <button type="button" className="btn btn-secondary" onClick={loadStudents}>
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card table-card">
        {loading ? (
          <div className="empty-state">Loading student records...</div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <p>No students found.</p>
            <Link to="/students/new" className="btn btn-primary">
              Add First Student
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="students-table">
              <thead>
                <tr>
                  <th>Roll No.</th>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Course</th>
                  <th>Year</th>
                  <th>GPA</th>
                  <th>Status</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td className="mono">{student.roll_number}</td>
                    <td>
                      <Link to={`/students/${student.id}`} className="student-name-link">
                        {student.first_name} {student.last_name}
                      </Link>
                    </td>
                    <td>{student.email}</td>
                    <td>{student.course}</td>
                    <td>{student.enrollment_year}</td>
                    <td>{student.gpa !== null && student.gpa !== undefined ? student.gpa.toFixed(2) : "—"}</td>
                    <td>
                      <span className={`badge badge-${student.status.toLowerCase()}`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <Link to={`/students/${student.id}`} className="btn btn-sm btn-ghost">
                        View
                      </Link>
                      <Link to={`/students/${student.id}/edit`} className="btn btn-sm btn-secondary">
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        disabled={deletingId === student.id}
                        onClick={() => handleDelete(student)}
                      >
                        {deletingId === student.id ? "..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
