import crypto from "crypto";

const RAW_KEY =
  process.env.FINANCIAL_ENCRYPTION_KEY ||
  "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

function getAesKey(): Buffer {
  // Accept 64-char hex or derive 32-byte key via SHA-256
  if (/^[0-9a-fA-F]{64}$/.test(RAW_KEY)) {
    return Buffer.from(RAW_KEY, "hex");
  }
  return crypto.createHash("sha256").update(RAW_KEY).digest();
}

export function encryptFinancialField(plaintext: string): string {
  const key = getAesKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `aes256gcm:${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptFinancialField(payload: string): string {
  if (!payload || !payload.startsWith("aes256gcm:")) {
    return payload || "";
  }
  const [, ivHex, tagHex, dataHex] = payload.split(":");
  const key = getAesKey();
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function hashRespondentId(userId: string): string {
  const salt = process.env.RESPONDENT_HASH_SALT || "uii-garut-npd-respondent-salt-2025";
  return crypto.createHash("sha256").update(`${salt}:${userId}`).digest("hex");
}
