module.exports = function (api) {
  api.cache(true);
  return {
    // NativeWind turns className into styles. babel-preset-expo adds the Reanimated worklets plugin itself.
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
