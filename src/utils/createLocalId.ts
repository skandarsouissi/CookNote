import { randomBytes } from 'react-native-quick-crypto';

export function createLocalId(): string {
  return randomBytes(16).toString('hex');
}
