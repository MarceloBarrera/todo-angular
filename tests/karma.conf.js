module.exports = function (config) {
  // reuse project webpack config but avoid plugins that write files
  const baseWebpack = require("../webpack.config.js");
  const webpack = Object.assign({}, baseWebpack, {
    mode: "development",
    devtool: "inline-source-map",
  });

  webpack.plugins = (webpack.plugins || []).filter((p) => {
    const name = p && p.constructor && p.constructor.name;
    return name !== "HtmlWebpackPlugin" && name !== "CopyPlugin";
  });

  config.set({
    basePath: "..",
    frameworks: ["jasmine"],

    // test shim + all specs
    files: ["tests/test-setup.js", "tests/unit/**/*.spec.js"],

    preprocessors: {
      "tests/test-setup.js": ["webpack"],
      "tests/unit/**/*.spec.js": ["webpack"],
    },

    webpack,
    webpackMiddleware: { stats: "errors-only" },

    reporters: ["progress"],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,

    autoWatch: false,
    singleRun: true,
    browsers: ["ChromeHeadless"],

    plugins: [
      require("karma-webpack"),
      require("karma-jasmine"),
      require("karma-chrome-launcher"),
    ],
  });
};
