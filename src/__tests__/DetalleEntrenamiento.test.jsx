import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { graphql, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { GRAPHQL_ENDPOINT } from "../graphql/endpoint";
import DetalleEntrenamiento from "../pages/DetalleEntrenamiento";
import { server } from "../mocks/server";
import { ESPERA_MS, renderizar } from "../pruebas/render";

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT);

const rutinaFuerza = {
  id: 1,
  titulo: "Rutina Full Body Fuerza",
  descripcion: "Trabajo global de fuerza muscular para tren superior e inferior",
  duracion: 45,
  categoria: "Fuerza",
  calorias: 420,
  ejercicios: [
    { nombre: "Sentadilla con barra", series: 4, repeticiones: "10-12" },
  ],
};

function renderizarDetalle(ruta = "/entrenamientos/1") {
  return renderizar(
    <Routes>
      <Route path="/entrenamientos/:id" element={<DetalleEntrenamiento />} />
    </Routes>,
    { initialEntries: [ruta], conApollo: true }
  );
}

describe("DetalleEntrenamiento", () => {
  it("debería mostrar la carga y luego el detalle obtenido por GraphQL", async () => {
    renderizarDetalle();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando detalle del entrenamiento..."
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Rutina Full Body Fuerza" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Trabajo global de fuerza muscular para tren superior e inferior"
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Fuerza")).toBeInTheDocument();
    expect(screen.getByText("45 minutos")).toBeInTheDocument();
    expect(screen.getByText("420 kcal")).toBeInTheDocument();
    expect(screen.getByText("Sentadilla con barra")).toBeInTheDocument();
    expect(screen.getByText(/10-12 repeticiones/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Volver a entrenamientos" })
    ).toHaveAttribute("href", "/entrenamientos");
  }, ESPERA_MS);

  it("debería informar cuando el identificador no existe", async () => {
    renderizarDetalle("/entrenamientos/999");

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent(
      "No se encontró un entrenamiento con el identificador 999."
    );
  }, ESPERA_MS);

  it("debería mostrar el error GraphQL y recuperarse al reintentar", async () => {
    const usuario = userEvent.setup();
    let llamadas = 0;

    server.use(
      apiGraphql.query("ObtenerEntrenamiento", () => {
        llamadas += 1;

        if (llamadas === 1) {
          return HttpResponse.json(
            {
              errors: [
                {
                  message:
                    "No fue posible obtener el detalle del entrenamiento.",
                },
              ],
            },
            { status: 500 }
          );
        }

        return HttpResponse.json({
          data: { entrenamiento: rutinaFuerza },
        });
      })
    );

    renderizarDetalle();

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent(
      "No fue posible obtener el detalle del entrenamiento."
    );

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(
      await screen.findByRole(
        "heading",
        { name: "Rutina Full Body Fuerza" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();
    expect(llamadas).toBe(2);
  }, ESPERA_MS);

  it("debería mostrar el error simulado por query string sin botón Reintentar", async () => {
    renderizarDetalle("/entrenamientos/1?error=graphql");

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent(
      "No fue posible obtener el detalle del entrenamiento."
    );

    expect(
      screen.getByRole("button", { name: "Desactivar error simulado" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Reintentar" })
    ).not.toBeInTheDocument();
  }, ESPERA_MS);

  it("debería activar el error simulado desde el detalle exitoso", async () => {
    const usuario = userEvent.setup();
    renderizarDetalle();

    await screen.findByRole(
      "heading",
      { name: "Rutina Full Body Fuerza" },
      { timeout: ESPERA_MS }
    );

    await usuario.click(
      screen.getByRole("button", { name: "Simular error GraphQL" })
    );

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent(
      "No fue posible obtener el detalle del entrenamiento."
    );
  }, ESPERA_MS);

  it("debería desactivar el error simulado y volver a mostrar el detalle", async () => {
    const usuario = userEvent.setup();
    renderizarDetalle("/entrenamientos/1?error=graphql");

    await screen.findByRole("alert", {}, { timeout: ESPERA_MS });

    await usuario.click(
      screen.getByRole("button", { name: "Desactivar error simulado" })
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Rutina Full Body Fuerza" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Simular error GraphQL" })
    ).toBeInTheDocument();
  }, ESPERA_MS);
});