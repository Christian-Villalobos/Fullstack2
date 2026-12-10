module.exports = function (config) {
  config.set({
    frameworks: ['jasmine', 'webpack'],

    files: [
      { pattern: 'src/tests/index.js', watched: false },
    ],

    preprocessors: {
      'src/tests/index.js': ['webpack'],
    },

    webpack: {
      mode: 'development',
      devtool: 'inline-source-map',
      resolve: { extensions: ['.js', '.jsx'] },
      module: {
        rules: [
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              options: {
                // Instrumenta src/ para generar métricas reales de cobertura (excluyendo los tests)
                plugins: [
                  ['babel-plugin-istanbul', { include: ['src/**/*.js', 'src/**/*.jsx'], exclude: ['src/tests/**'] }],
                ],
              },
            },
          },
          {
            // Permite imports sin extensión ('./auth', './Button') en proyectos "type": "module"
            test: /\.m?jsx?$/,
            resolve: { fullySpecified: false },
          },
          { test: /\.css$/, use: ['style-loader', 'css-loader'] },
        ],
      },
    },

    reporters: ['progress', 'kjhtml', 'coverage'],

    // Genera resumen en consola y reporte navegable en coverage/html/index.html
    coverageReporter: {
      dir: 'coverage',
      reporters: [
        { type: 'html', subdir: 'html' },
        { type: 'text-summary' },
      ],
    },

    browsers: ['ChromeHeadlessCI'],
    customLaunchers: {
      ChromeHeadlessCI: { base: 'ChromeHeadless', flags: ['--no-sandbox'] },
    },

    singleRun: true,
  });
};