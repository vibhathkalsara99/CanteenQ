// Jest setup. Provided code: do not change.
// AsyncStorage has no phone in Jest, so use the in-memory mock that the library ships.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
