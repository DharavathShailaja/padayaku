const API_BASE = "http://localhost:8082/api";

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  let response;

  try {
    const isFormData = options.body instanceof FormData;

    const headers = {
      ...options.headers,
    };

    // Set JSON Content-Type only for normal JSON requests
    if (!isFormData && options.body) {
      headers["Content-Type"] = "application/json";
    }

    // FormData should not have manually set Content-Type
    if (isFormData) {
      delete headers["Content-Type"];
    }

    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (error) {
    throw new Error(
      "Cannot connect to backend. Please check Spring Boot server.",
      { cause: error }
    );
  }

  // Read response text
  const responseText = await response.text();

  // Parse response safely
  let data;

  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    data = responseText;
  }

  // Handle API errors
  if (!response.ok) {
    const errorMessage =
      typeof data === "string"
        ? data
        : data?.message ||
          data?.error ||
          `Request failed (${response.status})`;

    throw new Error(errorMessage);
  }

  return data;
}

// Get saved user
export function getSavedUser() {
  try {
    const savedUser = localStorage.getItem("user");

    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    console.error("Error reading saved user:", error);
    return null;
  }
}

// Save user
export function saveUser(user) {
  try {
    localStorage.setItem("user", JSON.stringify(user));
  } catch (error) {
    throw new Error("Unable to save user.", {
      cause: error,
    });
  }
}

// Clear saved user
export function clearSavedUser() {
  try {
    localStorage.removeItem("user");
  } catch (error) {
    throw new Error("Unable to clear saved user.", {
      cause: error,
    });
  }
}