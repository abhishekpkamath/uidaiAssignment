/** Web Crypto subtle is only available in a "secure context" (HTTPS or http://localhost / 127.0.0.1). */
function getSubtle() {
  const subtle = window.crypto?.subtle;
  if (!subtle) {
    const { protocol, hostname, port } = window.location;
    const origin = `${protocol}//${hostname}${port ? `:${port}` : ""}`;
    throw new Error(
      "Web Crypto (crypto.subtle) needs a secure context. " +
        "Use http://localhost or http://127.0.0.1 (not http://0.0.0.0), or HTTPS. " +
        `Current origin: ${origin}.`
    );
  }
  return subtle;
}

export async function importPublicKey(pemKey) {
  const trimmed = typeof pemKey === "string" ? pemKey.trim() : "";
  // SPKI PEM: strip header/footer/whitespace for atob (base64 body only)
  const pemContents = trimmed
    .replace(/-----BEGIN PUBLIC KEY-----/, "")
    .replace(/-----END PUBLIC KEY-----/, "")
    .replace(/\s+/g, "");
  const binaryDer = str2ab(atob(pemContents));
  return await getSubtle().importKey(
    "spki",
    binaryDer,
    {
      name: "RSA-OAEP",
      hash: "SHA-256",
    },
    true,
    ["encrypt"]
  );
}

export async function encryptData(publicKey, data) {
  const encoded = new TextEncoder().encode(JSON.stringify(data));

  const encrypted = await getSubtle().encrypt(
    { name: "RSA-OAEP" },
    publicKey,
    encoded
  );

  return btoa(String.fromCharCode(...new Uint8Array(encrypted)));
}

// helper
function str2ab(str) {
  const buf = new ArrayBuffer(str.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < str.length; i++) view[i] = str.charCodeAt(i);
  return buf;
}