const saltLengthBytes = 16;
const derivedKeyLengthBytes = 32;
const iterationCount = 600_000;
const hashAlgorithm = 'SHA-256';

export interface PasswordHash {
  salt: string;
  hash: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  if (hex.length % 2 !== 0 || !/^[\da-f]*$/i.test(hex)) {
    throw new Error('Invalid hexadecimal value');
  }

  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function deriveHash(password: string, salt: Uint8Array): Promise<Uint8Array> {
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: iterationCount, hash: hashAlgorithm },
    keyMaterial,
    derivedKeyLengthBytes * 8,
  );

  return new Uint8Array(derivedBits);
}

function hasEqualBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let difference = 0;
  for (const [index, leftByte] of left.entries()) {
    const rightByte = right.at(index) ?? 0;
    difference |= leftByte ^ rightByte;
  }
  return difference === 0;
}

export async function createPasswordHash(password: string): Promise<PasswordHash> {
  const saltBytes = globalThis.crypto.getRandomValues(new Uint8Array(saltLengthBytes));
  const salt = bytesToHex(saltBytes);
  const hash = await deriveHash(password, saltBytes);

  return { salt, hash: bytesToHex(hash) };
}

export async function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string,
): Promise<boolean> {
  const expectedBytes = hexToBytes(expectedHash);
  if (expectedBytes.length !== derivedKeyLengthBytes) {
    return false;
  }

  const actualBytes = await deriveHash(password, hexToBytes(salt));
  return hasEqualBytes(actualBytes, expectedBytes);
}
