import { createMMKV } from 'react-native-mmkv';
import {
  createJSONStorage,
  type PersistStorage,
  type StateStorage,
} from 'zustand/middleware';

const mmkv = createMMKV({ id: 'cooknote-app' });

const mmkvStateStorage: StateStorage = {
  getItem: (key) => mmkv.getString(key) ?? null,
  setItem: (key, value) => {
    mmkv.set(key, value);
  },
  removeItem: (key) => {
    mmkv.remove(key);
  },
};

export function createMmkvJsonStorage<State>(): PersistStorage<State> {
  const jsonStorage = createJSONStorage<State>(() => mmkvStateStorage);

  if (jsonStorage === undefined) {
    throw new Error('MMKV storage could not be created');
  }

  return jsonStorage;
}
