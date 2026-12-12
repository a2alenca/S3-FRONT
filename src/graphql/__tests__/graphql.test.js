import { apolloClient } from "../client";
import { OBTENER_ENTRENAMIENTO } from "../operaciones";

describe("graphql/client", () => {
  it("debería exponer un cliente Apollo capaz de consultar el detalle", async () => {
    expect(apolloClient).toBeDefined();
    expect(apolloClient.cache).toBeDefined();

    const resultado = await apolloClient.query({
      query: OBTENER_ENTRENAMIENTO,
      variables: { id: "1", simularError: false },
      fetchPolicy: "no-cache",
    });

    expect(resultado.data.entrenamiento).toMatchObject({
      id: 1,
      titulo: "Rutina Full Body Fuerza",
      categoria: "Fuerza",
      calorias: 420,
    });
  }, 4000);
});

describe("graphql/operaciones", () => {
  it("debería definir la operación y los campos esperados", () => {
    const definicion = OBTENER_ENTRENAMIENTO.definitions[0];

    expect(definicion.name.value).toBe("ObtenerEntrenamiento");
    expect(
      definicion.variableDefinitions.map((variable) => variable.variable.name.value)
    ).toEqual(["id", "simularError"]);

    const campos = definicion.selectionSet.selections[0].selectionSet.selections.map(
      (seleccion) => seleccion.name.value
    );

    expect(campos).toEqual([
      "id",
      "titulo",
      "descripcion",
      "duracion",
      "categoria",
      "calorias",
      "ejercicios",
    ]);
  });
});