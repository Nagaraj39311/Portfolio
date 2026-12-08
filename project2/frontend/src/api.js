const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

let csrfToken;

async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  if (options.method && options.method !== "GET" && csrfToken) {
    headers.set("X-XSRF-TOKEN", csrfToken);
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (response.status === 204) return null;
  const contentType = response.headers.get("Content-Type") ?? "";
  let body = null;
  if (contentType.includes("application/json")) {
    try {
      body = await response.json();
    } catch {
      throw new Error("The server returned an invalid JSON response.");
    }
  } else if (response.ok) {
    throw new Error("The server returned a response in an unexpected format.");
  }

  if (!response.ok) {
    const error = new Error(body?.message ?? "The request could not be completed.");
    error.status = response.status;
    error.fieldErrors = body?.fieldErrors ?? {};
    throw error;
  }
  return body;
}

export async function loadCurrentUser() {
  try {
    return await request("/api/v1/auth/me");
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export async function authenticate(path, values) {
  const csrfResponse = await request("/api/v1/auth/csrf");
  if (typeof csrfResponse?.token !== "string" || !csrfResponse.token) {
    throw new Error("Could not obtain a security token. Please try again.");
  }
  csrfToken = csrfResponse.token;
  return request(path, {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export async function logout() {
  const csrfResponse = await request("/api/v1/auth/csrf");
  if (typeof csrfResponse?.token !== "string" || !csrfResponse.token) {
    throw new Error("Could not obtain a security token. Please try again.");
  }
  csrfToken = csrfResponse.token;
  return request("/api/v1/auth/logout", { method: "POST" });
}
