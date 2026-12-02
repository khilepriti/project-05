import { useState } from "react";
import { Link } from "react-router-dom";

const DEFAULT_VALUES = {
  roll_number: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  course: "",
  enrollment_year: new Date().getFullYear(),
  gpa: "",
  status: "Active",
};

export default function StudentForm({
  initialData = null,
  onSubmit,
  submitLabel = "Save Student",
  isSubmitting = false,
  error = "",
}) {
  const [formData, setFormData] = useState({
    ...DEFAULT_VALUES,
    ...(initialData
      ? {
          ...initialData,
          phone: initialData.phone ?? "",
          date_of_birth: initialData.date_of_birth ?? "",
          gpa: initialData.gpa ?? "",
        }
      : {}),
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const payload = {
      roll_number: formData.roll_number.trim(),
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || null,
      date_of_birth: formData.date_of_birth || null,
      course: formData.course.trim(),
      enrollment_year: Number(formData.enrollment_year),
      gpa: formData.gpa === "" ? null : Number(formData.gpa),
      status: formData.status,
    };

    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="card form-card">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="roll_number">Roll Number *</label>
          <input
            id="roll_number"
            name="roll_number"
            type="text"
            required
            maxLength={30}
            placeholder="e.g. STU-2026-001"
            value={formData.roll_number}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="status">Status *</label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Graduated">Graduated</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="first_name">First Name *</label>
          <input
            id="first_name"
            name="first_name"
            type="text"
            required
            maxLength={100}
            placeholder="e.g. Aarav"
            value={formData.first_name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="last_name">Last Name *</label>
          <input
            id="last_name"
            name="last_name"
            type="text"
            required
            maxLength={100}
            placeholder="e.g. Sharma"
            value={formData.last_name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email Address *</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={255}
            placeholder="aarav.sharma@example.com"
            value={formData.email}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number</label>
          <input
            id="phone"
            name="phone"
            type="text"
            maxLength={20}
            placeholder="+91-9876543210"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="course">Course / Department *</label>
          <input
            id="course"
            name="course"
            type="text"
            required
            maxLength={120}
            placeholder="e.g. Cloud & DevOps Engineering"
            value={formData.course}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="enrollment_year">Enrollment Year *</label>
          <input
            id="enrollment_year"
            name="enrollment_year"
            type="number"
            required
            min={1990}
            max={2100}
            value={formData.enrollment_year}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="date_of_birth">Date of Birth</label>
          <input
            id="date_of_birth"
            name="date_of_birth"
            type="date"
            value={formData.date_of_birth}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="gpa">GPA (0.0 - 4.0)</label>
          <input
            id="gpa"
            name="gpa"
            type="number"
            step="0.01"
            min={0}
            max={4}
            placeholder="e.g. 3.80"
            value={formData.gpa}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <Link to="/" className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
