const path = require('path')
const dotenv = require('dotenv')

module.exports = (env, argv) => {
  // Загружаем соответствующий .env файл
  const envFile = env.local ? '.env.local' : '.env.server'

  const envConfig = dotenv.config({ path: envFile }).parsed || {}

  // Преобразуем в формат для DefinePlugin
  const envKeys = Object.keys(envConfig).reduce((prev, next) => {
    prev[`process.env.${next}`] = JSON.stringify(envConfig[next])
    return prev
  }, {})

  return {
    entry: path.resolve(__dirname, 'public/index.html'),
    experiments: { html: true },
    // Terser compression currently produces a bundle that does not mount React.
    // Keep identifier mangling and HTML minification enabled.
    optimization: { minimize: { javascript: { compress: false } } },
    context: path.resolve(__dirname, 'mountaineering-training-center'),
    module: {
      rules: [
        {
          test: /\.(js|jsx|ts|tsx)$/,
          exclude: /node_modules/,
          use: [{ loader: 'babel-loader', options: { babelrc: true } }],
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader'],
        },
        {
          test: /site\.css$/,
          include: path.resolve(__dirname, 'src'),
          use: {
            loader: 'postcss-loader',
            options: { postcssOptions: { plugins: [require('@tailwindcss/postcss')()] } },
          },
        },
        {
          test: /\.(png|svg|jpg|jpeg|gif)$/i,
          oneOf: [
            {
              test: /\.svg$/i,
              include: path.resolve(__dirname, 'src/assets/registration'),
              type: 'asset/inline',
            },
            { type: 'asset/resource' },
          ],
        },
      ],
    },
    resolve: {
      extensions: ['.*', '.js', '.jsx', '.ts', '.tsx'],
    },
    output: {
      path: path.resolve(__dirname, './build'),
      filename: '[name].[contenthash].js',
      publicPath: '/',
      htmlFilename: 'index.html',
      assetModuleFilename: 'images/[hash][ext][query]',
    },
    devServer: {
      static: {
        directory: path.join(__dirname, 'public'),
      },
      port: 9000,
      open: ['/mountaineering-training-center/login'],
      historyApiFallback: true,
      proxy: [
        {
          context: ['/api'],
          target: envConfig.API_URL,
          pathRewrite: { '^/api': '' },
        },
      ],
    },
  }
}
