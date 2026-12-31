export const CODE_RE = /^TF-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;
export const MONTHLY_PRIZES = 3;
export const IP_LIMIT = 5;
export const IP_WINDOW_MS = 60 * 60 * 1000;

export function normalizePhone(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  return digits;
}

export function monthKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Denver",
    year: "numeric",
    month: "2-digit"
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const key = year + "-" + month;
  return key < "2027-01" ? "2027-01" : key;
}

export function cleanText(value, max) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text || text.length > max) return null;
  return text;
}

export function validEmail(value) {
  if (value == null || String(value).trim() === "") return "";
  const email = String(value).trim();
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export function parseClaim(body) {
  if (!body || typeof body !== "object") return { error: "Send a JSON claim." };
  const name = cleanText(body.name, 80);
  const vehicle = cleanText(body.vehicle, 80);
  const phone = normalizePhone(body.phone);
  const email = validEmail(body.email);
  const code = String(body.code || "").trim().toUpperCase();
  if (!name || !vehicle || !phone || email == null || !CODE_RE.test(code)) {
    return { error: "Check the name, phone, vehicle, and claim code." };
  }
  return { name, vehicle, phone, email, code };
}

export function decideClaim({ everApproved, approvedThisMonth, waitlistThisMonth }) {
  if (everApproved) return { status: "duplicate" };
  if (approvedThisMonth >= MONTHLY_PRIZES) {
    return { status: "waitlist", position: waitlistThisMonth + 1 };
  }
  return { status: "approved", number: approvedThisMonth + 1 };
}

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
