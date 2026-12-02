const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    if (data?.detail) {
      if (typeof data.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data.detail)) {
        message = data.detail
          .map((err) => `${err.loc?.slice(-1)[0] || "field"}: ${err.msg}`)
          .join("; ");
      }
    }
    throw new Error(message);
  }

  return data;
}

export function fetchStudents({ search = "", status = "All" } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (status && status !== "All") params.set("status", status);
  const query = params.toString();
  return request(`/students${query ? `?${query}` : ""}`);
}

export function fetchStudentById(id) {
  return request(`/students/${id}`);
}

export function createStudent(payload) {
  return request("/students", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateStudent(id, payload) {
  return request(`/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteStudent(id) {
  return request(`/students/${id}`, {
    method: "DELETE",
  });
}
