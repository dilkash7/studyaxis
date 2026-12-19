import crypto from 'crypto';
import Student from '@/models/Student';

function getKey(): Buffer {
  const hex = process.env.STUDENT_PASSWORD_VAULT_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error('STUDENT_PASSWORD_VAULT_KEY must be set (64 hex characters)');
  }
  return Buffer.from(hex, 'hex');
}

export function sealPassword(plain: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return {
    vaultIv: iv.toString('hex'),
    vaultTag: cipher.getAuthTag().toString('hex'),
    vaultData: data.toString('hex'),
  };
}

export function openPassword(p: { vaultIv: string; vaultTag: string; vaultData: string }): string {
  const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), Buffer.from(p.vaultIv, 'hex'));
  decipher.setAuthTag(Buffer.from(p.vaultTag, 'hex'));
  return Buffer.concat([
    decipher.update(Buffer.from(p.vaultData, 'hex')),
    decipher.final(),
  ]).toString('utf8');
}

/** Call this right after any place that sets a student's password. */
export async function storeVaultCopy(userId: unknown, plain: string) {
  try {
    const student = await Student.findOne({ userId });
    if (!student) return;
    await Student.findByIdAndUpdate(student._id, {
      ...sealPassword(plain),
      vaultUpdatedAt: new Date(),
    });
  } catch (err) {
    console.error('Password vault store failed:', err);
  }
}
