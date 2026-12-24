import {
  pbkdf2,
  randomBytes,
  timingSafeEqual,
} from 'react-native-quick-crypto';

const saltLengthBytes = 16;
const derivedKeyLengthBytes = 32;
const iterationCount = 600_000;
const hashAlgorithm = 'sha256';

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
    const hexPair = hex.slice(index * 2, index * 2 + 2);
    bytes[index] = Number.parseInt(hexPair, 16);
  }

  return bytes;
}

function deriveHash(password: string, salt: Uint8Array): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    pbkdf2(
      password,
      salt,
      iterationCount,
      derivedKeyLengthBytes,
      hashAlgorithm,
      (error, derivedKey) => {
        if (error !== null) {
          reject(error);
          return;
        }

        if (derivedKey === undefined) {
          reject(new Error('Password hash was not produced'));
          return;
        }

        resolve(new Uint8Array(derivedKey));
      },
    );
  });
}

export async function createPasswordHash(password: string): Promise<PasswordHash> {
  const salt = randomBytes(saltLengthBytes).toString('hex');
  const hashBytes = await deriveHash(password, hexToBytes(salt));

  return { salt, hash: bytesToHex(hashBytes) };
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
  return timingSafeEqual(actualBytes, expectedBytes);
}
