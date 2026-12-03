const API_URL = "http://localhost:3000";

export async function getUserById(userId) {
  const response = await fetch(`${API_URL}/users/${userId}`);
  if (!response.ok) throw new Error("Unable to verify your account.");
  return response.json();
}

export async function updateUser(userId, updates) {
  const response = await fetch(`${API_URL}/users/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error("Unable to update your account.");
  return response.json();
}
