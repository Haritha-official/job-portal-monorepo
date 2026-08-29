export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

// ---- internal helper -------------------------------------------------

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch (err) {
    throw new Error(
      "Could not reach the server. Is the API running on http://localhost:8080?"
    );
  }

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
      if (body?.error) message = body.error;
    } catch {
      // response wasn't JSON, ignore
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;

  return res.json();
}

// request variant that doesn't force JSON headers - needed for file uploads
async function requestFormData(path, formData, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      body: formData,
      ...options,
    });
  } catch (err) {
    throw new Error(
      "Could not reach the server. Is the API running on http://localhost:8080?"
    );
  }

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return res.json();
}

// ---- jobs --------------------------------------------------------------

export function getJobs(params = {}) {
  const query = new URLSearchParams(params).toString();
  return request(`/jobs${query ? `?${query}` : ""}`);
}

export function getJob(id) {
  return request(`/jobs/${id}`);
}

export function createJob(job) {
  return request("/jobs", {
    method: "POST",
    body: JSON.stringify(job),
  });
}

export function deleteJob(id) {
  return request(`/jobs/${id}`, { method: "DELETE" });
}

// ---- companies -----------------------------------------------------------

export function getCompanies() {
  return request("/companies");
}

export function getCompany(id) {
  return request(`/companies/${id}`);
}

export function createCompany(company, ownerUserId) {
  return request("/companies", {
    method: "POST",
    body: JSON.stringify({ ...company, owner_user_id: ownerUserId }),
  });
}

export function deleteCompany(id) {
  return request(`/companies/${id}`, { method: "DELETE" });
}

// ---- applications --------------------------------------------------------

export function getApplications() {
  return request("/applications");
}

export function getApplicationsByUser(userId) {
  return request(`/applications/user/${userId}`);
}

export function getApplicationsByCompany(companyId) {
  return request(`/applications/company/${companyId}`);
}

export function applyToJob({ user_id, job_id }) {
  return request("/applications", {
    method: "POST",
    body: JSON.stringify({ user_id, job_id }),
  });
}

export function updateApplicationStatus(id, status) {
  return request(`/applications/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

// ---- users / auth / profile -----------------------------------------------

export function signup({ name, email, password, role }) {
  return request("/users", {
    method: "POST",
    body: JSON.stringify({ name, email, password, role }),
  });
}

export function login({ email, password }) {
  return request("/users/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getUser(id) {
  return request(`/users/${id}`);
}

export function updateProfile(id, { skills, is_fresher, job_type_preference }) {
  return request(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify({ skills, is_fresher, job_type_preference }),
  });
}

export function uploadResume(userId, file) {
  const formData = new FormData();
  formData.append("resume", file);
  return requestFormData(`/users/${userId}/resume`, formData, {
    method: "POST",
  });
}

export function getResumeDownloadUrl(userId) {
  return `${BASE_URL}/users/${userId}/resume`;
}