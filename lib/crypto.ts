import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';

/**
 * Derives a 32-byte Buffer key for AES-256-GCM.
 * Never stores or exposes the key outside the server environment.
 */
function getKey(): Buffer {
  const secret = process.env.STUDENT_PASSWORD_ENCRYPTION_KEY || 'studyaxis_aes256_student_secret_key_2026_secure';
  return crypto.createHash('sha256').update(secret).digest();
}

export interface EncryptedPasswordPayload {
  ciphertext: string;
  iv: string;
  tag: string;
  version: number;
}

/**
 * Encrypts a student's plaintext password using AES-256-GCM.
 */
export function encryptStudentPassword(password: string): EncryptedPasswordPayload {
  if (!password) {
    throw new Error('Password cannot be empty');
  }
  const key = getKey();
  const iv = crypto.randomBytes(12); // Standard 12-byte IV for GCM
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let ciphertext = cipher.update(password, 'utf8', 'hex');
  ciphertext += cipher.final('hex');
  const tag = cipher.getAuthTag().toString('hex');

  return {
    ciphertext,
    iv: iv.toString('hex'),
    tag,
    version: 1,
  };
}

/**
 * Decrypts a student's AES-256-GCM encrypted password payload.
 * Should only be called after successful Admin session AND 4-digit Security PIN verification.
 */
export function decryptStudentPassword(encrypted: EncryptedPasswordPayload): string {
  if (!encrypted || !encrypted.ciphertext || !encrypted.iv || !encrypted.tag) {
    throw new Error('Invalid encrypted password payload');
  }
  const key = getKey();
  const iv = Buffer.from(encrypted.iv, 'hex');
  const tag = Buffer.from(encrypted.tag, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(encrypted.ciphertext, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
