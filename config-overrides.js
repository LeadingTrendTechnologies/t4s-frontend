const webpack = require('webpack');

module.exports = function override(config) {
  config.resolve.fallback = {
    process: require.resolve('process/browser'),
    zlib: require.resolve('browserify-zlib'),
    stream: require.resolve('stream-browserify'),
    util: require.resolve('util'),
    buffer: require.resolve('buffer'),
    asset: require.resolve('assert'),
  };

  config.plugins.push(
    new webpack.ProvidePlugin({
      process: 'process/browser.js',
      Buffer: ['buffer', 'Buffer'],
    })
  );

  // stylis-plugin-rtl ships a source map that points at unpublished TypeScript.
  const sourceMapRule = config.module.rules.find(
    (rule) => rule && rule.loader && String(rule.loader).includes('source-map-loader')
  );
  if (sourceMapRule) {
    sourceMapRule.exclude = [sourceMapRule.exclude, /stylis-plugin-rtl/].filter(Boolean);
  }

  return config;
};
