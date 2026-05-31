const IV_LENGTH = 12;
const SALT_LENGTH = 16;
const KEY_ITERATIONS = 250000;

function buf2hex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function hex2buf(hex: string): ArrayBuffer {
  const len = Math.floor(hex.length / 2);
  const buf = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    buf[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return buf.buffer;
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: KEY_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encrypt(data: string, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const key = await deriveKey(password, salt);
  const enc = new TextEncoder();
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(data)
  );
  // Формат: salt(hex) + iv(hex) + ct(hex)
  return buf2hex(salt.buffer) + ':' + buf2hex(iv.buffer) + ':' + buf2hex(ct);
}

export async function decrypt(data: string, password: string): Promise<string> {
  const parts = data.split(':');
  if (parts.length !== 3) throw new Error('Invalid encrypted data');
  const salt = new Uint8Array(hex2buf(parts[0]));
  const iv = new Uint8Array(hex2buf(parts[1]));
  const ct = hex2buf(parts[2]);
  const key = await deriveKey(password, salt);
  const dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return new TextDecoder().decode(dec);
}

/** Проверить пароль: вернуть расшифрованные данные или null */
export async function tryDecrypt(data: string, password: string): Promise<string | null> {
  try {
    return await decrypt(data, password);
  } catch {
    return null;
  }
}
