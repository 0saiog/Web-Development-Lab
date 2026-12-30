// The API URL is baked in at build time. Vite only exposes VITE_* variables.
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

async function request(path, options = {}) {
  const { body, headers, ...rest } = options;
  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = Array.isArray(payload?.details) ? payload.details.join(" ") : "";
    const error = new Error(payload?.error || detail || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.details = payload?.details;
    throw error;
  }

  return payload;
}

export const api = {
  baseUrl: API_URL,
  health: () => request("/api/health"),
  listCourses: () => request("/api/courses"),
  createCourse: (course) => request("/api/courses", { method: "POST", body: course }),
  updateCourse: (id, course) =>
    request(`/api/courses/${encodeURIComponent(id)}`, { method: "PUT", body: course }),
  deleteCourse: (id) =>
    request(`/api/courses/${encodeURIComponent(id)}`, { method: "DELETE" })
};
