import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { obtenerEntrenamientos } from "../App";
import { ESPERA_MS } from "../pruebas/render";

describe("obtenerEntrenamientos", () => {
  it("debería devolver el listado cuando la respuesta es exitosa", async () => {
    const entrenamientos = await obtenerEntrenamientos();

    expect(entrenamientos).toHaveLength(6);
    expect(entrenamientos[0]).toMatchObject({
      id: 1,
      titulo: "Rutina Full Body Fuerza",
      categoria: "Fuerza",
    });
  }, ESPERA_MS);

  it("debería lanzar el error de recurso no encontrado para HTTP 404", async () => {
    await expect(obtenerEntrenamientos("404")).rejects.toThrow(
      "Recurso no encontrado"
    );
  }, ESPERA_MS);

  it("debería lanzar el error interno del servidor para HTTP 500", async () => {
    await expect(obtenerEntrenamientos("500")).rejects.toThrow(
      "Error interno del servidor"
    );
  }, ESPERA_MS);

  it("debería transformar un TypeError de red en un mensaje de conexión", async () => {
    server.use(
      http.get("/api/entrenamientos", () => {
        return HttpResponse.error();
      })
    );

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "Ocurrió un error de conexión, por favor intente nuevamente."
    );
  }, ESPERA_MS);

  it("debería devolver el JSON de otros códigos HTTP no contemplados", async () => {
    server.use(
      http.get("/api/entrenamientos", () => {
        return HttpResponse.json(
          { mensaje: "Código no contemplado" },
          { status: 418 }
        );
      })
    );

    const respuesta = await obtenerEntrenamientos();

    expect(respuesta).toEqual({ mensaje: "Código no contemplado" });
  }, ESPERA_MS);

  it("debería propagar el AbortError cuando la petición se cancela", async () => {
    const controlador = new AbortController();
    controlador.abort();

    await expect(
      obtenerEntrenamientos("", controlador.signal)
    ).rejects.toMatchObject({ name: "AbortError" });
  }, ESPERA_MS);
});