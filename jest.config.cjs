/**
 * Configuración de Jest.
 *
 * Se usa Jest 30 con jsdom corregido por jest-fixed-jsdom y Babel para
 * transformar JSX/ESM. React Router 8 y sus dependencias se publican como ESM,
 * por eso se permite su transformación desde node_modules.
 */
module.exports = {
  testEnvironment: "jest-fixed-jsdom",
  testEnvironmentOptions: {
    url: "http://localhost/",
  },
  roots: ["<rootDir>/src"],
  testMatch: ["**/__tests__/**/*.test.{js,jsx}"],
  setupFilesAfterEnv: ["<rootDir>/src/pruebas/setupTests.js"],
  transform: {
    "^.+\\.(js|jsx|mjs)$": "babel-jest",
  },
  transformIgnorePatterns: [
    "node_modules/(?!(react-router|@remix-run/route-pattern|cookie-es|rettime|until-async|headers-polyfill|tough-cookie|@open-draft/deferred-promise)/)",
  ],
  moduleNameMapper: {
    "\\.(css|less|scss|sass)$": "<rootDir>/src/pruebas/__mocks__/archivoMock.js",
    "\\.(png|jpe?g|gif|svg|webp|avif)$":
      "<rootDir>/src/pruebas/__mocks__/archivoMock.js",
  },
  clearMocks: true,
  restoreMocks: true,
  collectCoverageFrom: [
    "src/**/*.{js,jsx}",
    "!src/main.jsx",
    "!src/mocks/**",
    "!src/**/*.test.{js,jsx}",
    "!src/pruebas/**",
    "!src/assets/**",
  ],
  coverageReporters: ["text", "lcov", "html"],
  coverageThreshold: {
    global: {
      statements: 90,
      functions: 90,
      lines: 90,
      branches: 80,
    },
  },
};
