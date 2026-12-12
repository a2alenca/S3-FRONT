import "@testing-library/jest-dom";
import { server } from "../mocks/server";

// Valores equivalentes a los que Vite entrega mediante import.meta.env.
// El plugin de Babel de Jest los convierte en process.env.*.
process.env.BASE_URL = "/";
process.env.DEV = "true";
process.env.VITE_MSW_ENABLED = "true";

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
