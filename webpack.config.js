const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyPlugin = require("copy-webpack-plugin");

module.exports = {
  // Single module-based entry point. `app/js/index.js` imports angular and the
  // rest of the app modules using ES module imports.
  entry: path.resolve(__dirname, "app/js/index.js"),
  output: {
    filename: "bundle.[contenthash].js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },
  resolve: {
    extensions: [".js", ".json"],
  },
  // No html-loader: directive and partial HTML files are copied to `dist/`
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, "app/index.html"),
      inject: "body",
    }),
    new CopyPlugin({
      patterns: [
        { from: path.resolve(__dirname, "app/css"), to: "css" },
        { from: path.resolve(__dirname, "app/partials"), to: "partials" },
      ],
      // vendor removed: vendor libraries are bundled from node_modules via npm
    }),
  ],
  devServer: {
    static: {
      directory: path.resolve(__dirname, "dist"),
    },
    port: 8080,
    open: true,
    hot: true,
    compress: true,
  },
};
