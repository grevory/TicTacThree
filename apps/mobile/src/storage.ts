import AsyncStorage from '@react-native-async-storage/async-storage';
import type { KeyValueStore } from '@tictacthree/core';

/** Storage on this device. AsyncStorage already has the getItem/setItem shape the core expects. */
export const deviceStore: KeyValueStore = AsyncStorage;
