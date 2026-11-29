
const API_URL = "http://localhost:8082/api/dustbins";

async function handleResponse(response, defaultMessage) {
  const text = await response.text();

  if (!response.ok) {
    throw new Error(text || defaultMessage);
  }

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function getAllDustbins() {
  const response = await fetch(API_URL);
  return handleResponse(response, "Failed to fetch dustbins");
}

export async function getAlerts() {
  const response = await fetch(`${API_URL}/alerts`);
  return handleResponse(response, "Failed to fetch alerts");
}

export async function getDustbinByCode(dustbinCode) {
  const response = await fetch(
    `${API_URL}/${encodeURIComponent(dustbinCode)}`
  );

  return handleResponse(response, "Dustbin not found");
}

export async function registerDustbin(dustbinData) {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(dustbinData)
  });

  return handleResponse(response, "Dustbin registration failed");
}

export async function updateFillLevel(dustbinCode, fillLevel) {
  const response = await fetch(
    `${API_URL}/${encodeURIComponent(dustbinCode)}/fill-level`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ fillLevel })
    }
  );

  return handleResponse(response, "Failed to update fill level");
}
