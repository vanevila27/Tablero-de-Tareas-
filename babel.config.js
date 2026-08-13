module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // NO agregues nada de reanimated aquí por ahora.
  };
};
