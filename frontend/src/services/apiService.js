// Same host as the page, API on port 8000 (works for localhost, LAN IP, and Docker port mapping).
function getBaseUrl() {
  const { protocol, hostname } = window.location;
  return `${protocol}//${hostname}:8000`;
}

export async function fetchPublicKey() {
  const res = await fetch(`${getBaseUrl()}/api/v1/keys/public`);
  if (!res.ok) throw new Error("Failed to fetch public key");
  const data = await res.json();
  const publicKey = data.publicKey ?? data.public_key;
  if (!publicKey || typeof publicKey !== "string") {
    throw new Error("Public key missing in API response");
  }
  return { publicKey };
}

export async function submitEncryptedData(payload) {
  const res = await fetch(`${getBaseUrl()}/api/v1/sandbox/secure-payload`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ encryptedData: payload }),
  });

  if (!res.ok) throw new Error("Submission failed");
  return res.json();
}
