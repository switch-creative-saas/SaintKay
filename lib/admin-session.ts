const encoder = new TextEncoder();

const toBase64Url = (value: Uint8Array) => {
  let binary = "";
  value.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};

const sign = async (payload: string, secret: string) => {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payload))));
};

const sameValue = (left: string, right: string) => {
  if (left.length !== right.length) return false;
  let different = 0;
  for (let index = 0; index < left.length; index += 1) different |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return different === 0;
};

function getSessionSecret() {
  if (!process.env.ADMIN_PASSWORD) return "";
  return (process.env.ADMIN_SESSION_SECRET || "") + ":" + process.env.ADMIN_PASSWORD;
}

export async function createAdminSession() {
  const secret = getSessionSecret();
  if (!secret) throw new Error("Admin login is not configured.");
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const payload = String(Date.now()) + "." + toBase64Url(bytes);
  return payload + "." + await sign(payload, secret);
}

export async function verifyAdminSession(value?: string) {
  const secret = getSessionSecret();
  if (!value || !secret) return false;
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  const [issuedAt, nonce, signature] = parts;
  const issued = Number(issuedAt);
  if (!Number.isFinite(issued) || issued > Date.now() || Date.now() - issued > 30 * 24 * 60 * 60 * 1000 || !/^[A-Za-z0-9_-]{43}$/.test(nonce)) return false;
  return sameValue(signature, await sign(issuedAt + "." + nonce, secret));
}
