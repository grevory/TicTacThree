// Reanimated's test mode: animations run in JavaScript on Jest's timers (see the resolver in package.json).
require('react-native-reanimated').setUpTests();

// An in-memory AsyncStorage, from the package itself.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
