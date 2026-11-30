const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

// Expo configures the monorepo (watching packages/core) automatically.
module.exports = withNativeWind(getDefaultConfig(__dirname), { input: './global.css' });
