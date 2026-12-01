import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

function encryptionKey() {
  const raw = process.env.META_TOKEN_ENCRYPTION_KEY;
  if (!raw) throw new Error('META_TOKEN_ENCRYPTION_KEY is not configured.');
  return Buffer.from(raw, 'base64');
}

export function encryptSecret(value: string) {
  const key = encryptionKey();
  if (key.length !== 32) throw new Error('META_TOKEN_ENCRYPTION_KEY must be a 32-byte base64 key.');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64')}:${tag.toString('base64')}:${ciphertext.toString('base64')}`;
}
