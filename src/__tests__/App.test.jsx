import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import App, { registrarEntrenamiento } from "../App";
import { server } from "../mocks/server";
import { ESPERA_MS, renderizar } from "../pruebas/render";

describe("App", () => {
  it("debería mostrar el estado de carga y luego el listado inicial", async () => {
    renderizar(<App />, { initialEntries: ["/entrenamientos"] });

    expect(
      screen.getByRole("status", { name: "" })
    ).toHaveTextContent("Cargando entrenamientos...");

    expect(
      await screen.findByRole(
        "heading",
        { name: "Rutina Full Body Fuerza" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();

    expect(screen.getAllByText("Fuerza").length).toBeGreaterThanOrEqual(2);
    expect(
      screen.queryByText("Cargando entrenamientos...")
    ).not.toBeInTheDocument();
  }, ESPERA_MS);

  it("debería recargar el listado al actualizar correctamente", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/entrenamientos"] });

    await screen.findByRole(
      "heading",
      { name: "Rutina Full Body Fuerza" },
      { timeout: ESPERA_MS }
    );

    await usuario.click(
      screen.getByRole("button", { name: "Actualizar entrenamientos" })
    );

    expect(
      screen.getByRole("status")
    ).toHaveTextContent("Cargando entrenamientos...");

    expect(
      await screen.findByRole(
        "heading",
        { name: "Rutina Full Body Fuerza" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();
  }, ESPERA_MS);

  it("debería mostrar el error 404 y permitir reintentar", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/entrenamientos"] });

    await screen.findByRole(
      "heading",
      { name: "Rutina Full Body Fuerza" },
      { timeout: ESPERA_MS }
    );

    await usuario.click(
      screen.getByRole("button", { name: "Simular error 404" })
    );

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent("Recurso no encontrado");

    expect(
      screen.getByRole("button", { name: "Reintentar" })
    ).toBeInTheDocument();
  }, ESPERA_MS);

  it("debería mostrar el error 500", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/entrenamientos"] });

    await screen.findByRole(
      "heading",
      { name: "Rutina Full Body Fuerza" },
      { timeout: ESPERA_MS }
    );

    await usuario.click(
      screen.getByRole("button", { name: "Simular error 500" })
    );

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent("Error interno del servidor");
  }, ESPERA_MS);

  it("debería mostrar un error de conexión cuando fetch falla con TypeError", async () => {
    server.use(
      http.get("/api/entrenamientos", () => HttpResponse.error())
    );

    renderizar(<App />, { initialEntries: ["/entrenamientos"] });

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent(
      "Ocurrió un error de conexión, por favor intente nuevamente."
    );
  }, ESPERA_MS);

  it("debería conservar los datos previos cuando falla una recarga", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/entrenamientos"] });

    await screen.findByRole(
      "heading",
      { name: "Rutina Full Body Fuerza" },
      { timeout: ESPERA_MS }
    );

    server.use(
      http.get("/api/entrenamientos", () =>
        HttpResponse.json(
          { mensaje: "Error interno del servidor" },
          { status: 500 }
        )
      )
    );

    await usuario.click(
      screen.getByRole("button", { name: "Actualizar entrenamientos" })
    );

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent("Error interno del servidor");

    expect(
      screen.getByRole("heading", { name: "Rutina Full Body Fuerza" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Mientras tanto, puedes revisar los últimos entrenamientos cargados."
      )
    ).toBeInTheDocument();
  }, ESPERA_MS);

  it("debería registrar un nuevo plan, seguirlo y dejar de seguirlo", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/entrenamientos"] });

    await screen.findByRole(
      "heading",
      { name: "Rutina Full Body Fuerza" },
      { timeout: ESPERA_MS }
    );

    await usuario.type(
      screen.getByLabelText("Título del entrenamiento"),
      "Yoga matinal"
    );
    await usuario.click(
      screen.getByRole("button", { name: "Registrar plan" })
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Yoga matinal" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();

    const botonesSeguir = screen.getAllByRole("button", { name: "Seguir plan" });
    await usuario.click(botonesSeguir[0]);

    const botonSiguiendo = screen.getByRole("button", {
      name: "Siguiendo plan",
    });
    expect(botonSiguiendo).toBeInTheDocument();

    await usuario.click(botonSiguiendo);
    expect(
      screen.queryByRole("button", { name: "Siguiendo plan" })
    ).not.toBeInTheDocument();
  }, ESPERA_MS);

  it("debería lanzar error en registrarEntrenamiento cuando el servidor responde con fallo", async () => {
    server.use(
      http.post("/api/entrenamientos", () =>
        HttpResponse.json({ mensaje: "Error" }, { status: 400 })
      )
    );

    await expect(
      registrarEntrenamiento({ titulo: "Plan fallido" })
    ).rejects.toThrow("No se pudo registrar el plan de entrenamiento");
  });

  it("debería abortar la petición inicial al desmontar el componente", async () => {
    const espiaFetch = jest.spyOn(globalThis, "fetch");

    const { unmount } = renderizar(<App />, {
      initialEntries: ["/entrenamientos"],
    });

    await waitFor(() => {
      expect(espiaFetch).toHaveBeenCalled();
    });

    const [, opciones] = espiaFetch.mock.calls[0];
    expect(opciones.signal).toBeInstanceOf(AbortSignal);
    expect(opciones.signal.aborted).toBe(false);

    unmount();

    expect(opciones.signal.aborted).toBe(true);
  });

  it("debería navegar desde Inicio a los entrenamientos", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/"] });

    expect(
      screen.getByRole("heading", { name: "Seguimiento de Entrenamientos" })
    ).toBeInTheDocument();

    await usuario.click(
      screen.getByRole("link", { name: "Ver entrenamientos" })
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Planes de Entrenamiento" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();
  }, ESPERA_MS);

  it("debería mostrar la página no encontrada para una ruta desconocida", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/ruta-inexistente"] });

    expect(
      screen.getByRole("heading", { name: "Página no encontrada" })
    ).toBeInTheDocument();

    await usuario.click(
      screen.getByRole("link", { name: "Volver al inicio" })
    );

    expect(
      screen.getByRole("heading", { name: "Seguimiento de Entrenamientos" })
    ).toBeInTheDocument();
  });
});