/** @type {import('jest').Config} */
module.exports = {
  // jest-fixed-jsdom = jsdom + las APIs web (fetch, Response, streams) que MSW necesita.
  testEnvironment: 'jest-fixed-jsdom',
  testEnvironmentOptions: { customExportConditions: [''] },
  setupFilesAfterEnv: ['<rootDir>/tests/setupTests.js'],
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  transform: { '^.+\\.[cm]?jsx?$': 'babel-jest' },
  // MSW 2.x incluye dependencias publicadas solo como ESM: se transforman con Babel.
  transformIgnorePatterns: ['/node_modules/(?!(rettime|until-async|@open-draft|@inquirer)/)'],
  moduleNameMapper: { '\\.(css)$': 'identity-obj-proxy' },
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/main.jsx', // arranque del navegador (service worker), cubierto por Cypress
    '!src/mocks/**', // backend simulado: se usa en las pruebas, pero no es código de la app
  ],
  coverageReporters: ['text', 'text-summary', 'html', 'lcov'],
  coverageThreshold: {
    global: { statements: 90, functions: 90, lines: 90, branches: 85 },
  },
}
