import crypto from "node:crypto";

type IdentityEnvelope = {
  version: 1;
  iv: string;
  tag: string;
  data: string;
};

function encryptionKey() {
  const configured = process.env.IDENTITY_ENCRYPTION_KEY;
  if (!configured) throw new Error("IDENTITY_ENCRYPTION_KEY belum dikonfigurasi.");

  const key = /^[0-9a-f]{64}$/i.test(configured)
    ? Buffer.from(configured, "hex")
    : Buffer.from(configured, "base64");
  if (key.length !== 32) {
    throw new Error("IDENTITY_ENCRYPTION_KEY harus berupa 32 byte dalam format hex atau base64.");
  }
  return key;
}

export function hasIdentityEncryptionKey() {
  try {
    encryptionKey();
    return true;
  } catch {
    return false;
  }
}

export function encryptIdentity(value: Record<string, string>) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(value), "utf8"),
    cipher.final(),
  ]);
  const envelope: IdentityEnvelope = {
    version: 1,
    iv: iv.toString("base64url"),
    tag: cipher.getAuthTag().toString("base64url"),
    data: encrypted.toString("base64url"),
  };
  return Buffer.from(JSON.stringify(envelope)).toString("base64url");
}

export function decryptIdentity(payload: string) {
  const envelope = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as IdentityEnvelope;
  if (envelope.version !== 1) throw new Error("Versi data identitas tidak didukung.");

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    Buffer.from(envelope.iv, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(envelope.tag, "base64url"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(envelope.data, "base64url")),
    decipher.final(),
  ]);
  return JSON.parse(decrypted.toString("utf8")) as Record<string, string>;
}
