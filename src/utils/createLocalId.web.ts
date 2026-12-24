export function createLocalId(): string {
  return globalThis.crypto.randomUUID();
}
