import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { GRAPHQL_ENDPOINT } from "../graphql/endpoint";

// Los handlers REST y GraphQL tardan entre 700 y 1000 ms.
export const ESPERA_MS = 4000;

/**
 * Crea un cliente Apollo nuevo por prueba para evitar que la caché de una
 * prueba afecte a otra. Usa el mismo HttpLink y la misma configuración de
 * caché que src/graphql/client.js.
 */
export function crearClienteApollo() {
  return new ApolloClient({
    link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
    cache: new InMemoryCache({ addTypename: false }),
  });
}

/**
 * Renderiza un componente dentro de MemoryRouter y, si se solicita, dentro de
 * un ApolloProvider con un cliente nuevo.
 */
export function renderizar(
  ui,
  { initialEntries = ["/"], conApollo = false } = {}
) {
  const cliente = conApollo ? crearClienteApollo() : null;
  const contenido = conApollo ? (
    <ApolloProvider client={cliente}>{ui}</ApolloProvider>
  ) : (
    ui
  );

  return render(
    <MemoryRouter initialEntries={initialEntries}>{contenido}</MemoryRouter>
  );
}
