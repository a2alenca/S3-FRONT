/**
 * MSW reutiliza los mismos handlers que la aplicación en el navegador.
 * `setupServer` es la variante oficial para Node/Jest.
 */
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);
