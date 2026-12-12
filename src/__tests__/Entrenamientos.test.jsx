import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Entrenamientos from "../pages/Entrenamientos";
import { renderizar } from "../pruebas/render";

const entrenamientosDePrueba = [
  {
    id: 1,
    titulo: "Rutina Full Body Fuerza",
    descripcion: "Trabajo global de fuerza muscular",
    duracion: 45,
    categoria: "Fuerza",
    calorias: 420,
  },
  {
    id: 7,
    titulo: "Carrera de prueba",
    descripcion: "Descripción de prueba",
    duracion: 30,
    categoria: "Cardio",
    calorias: 300,
  },
];

function renderizarEntrenamientos(props = {}) {
  const cargarEntrenamientos = jest.fn();
  const agregarEntrenamiento = jest.fn().mockResolvedValue({});
  const alternarSeguimiento = jest.fn();

  const utilidades = renderizar(
    <Entrenamientos
      entrenamientos={[]}
      cargando={false}
      error=""
      cargarEntrenamientos={cargarEntrenamientos}
      agregarEntrenamiento={agregarEntrenamiento}
      planesSeguidos={[]}
      alternarSeguimiento={alternarSeguimiento}
      {...props}
    />
  );

  return {
    ...utilidades,
    cargarEntrenamientos,
    agregarEntrenamiento,
    alternarSeguimiento,
  };
}

describe("Entrenamientos", () => {
  it("debería mostrar el estado de carga y deshabilitar los botones", () => {
    renderizarEntrenamientos({ cargando: true });

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando entrenamientos..."
    );
    expect(
      screen.getByRole("button", { name: "Actualizar entrenamientos" })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Simular error 404" })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Simular error 500" })
    ).toBeDisabled();
  });

  it("debería mostrar las tarjetas con los datos y el enlace correcto", () => {
    renderizarEntrenamientos({
      entrenamientos: entrenamientosDePrueba,
      planesSeguidos: [1],
    });

    expect(
      screen.getByRole("heading", { name: "Rutina Full Body Fuerza" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Trabajo global de fuerza muscular")
    ).toBeInTheDocument();
    expect(screen.getAllByText("Fuerza").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/45 min/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Siguiendo plan" })
    ).toBeInTheDocument();

    const enlaces = screen.getAllByRole("link", { name: "Ver detalle" });
    expect(enlaces[0]).toHaveAttribute("href", "/entrenamientos/1");
    expect(enlaces[1]).toHaveAttribute("href", "/entrenamientos/7");
  });

  it("debería mostrar el estado vacío", () => {
    renderizarEntrenamientos();

    expect(
      screen.getByText("No hay entrenamientos disponibles por el momento.")
    ).toBeInTheDocument();
  });

  it("debería mostrar el error y reintentar al hacer clic", async () => {
    const usuario = userEvent.setup();
    const { cargarEntrenamientos } = renderizarEntrenamientos({
      error: "Recurso no encontrado",
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Recurso no encontrado"
    );

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(cargarEntrenamientos).toHaveBeenCalledWith();
  });

  it("debería mostrar el error junto a los datos previos", () => {
    renderizarEntrenamientos({
      entrenamientos: entrenamientosDePrueba,
      error: "Error interno del servidor",
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Error interno del servidor"
    );
    expect(
      screen.getByText(
        "Mientras tanto, puedes revisar los últimos entrenamientos cargados."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Rutina Full Body Fuerza" })
    ).toBeInTheDocument();
  });

  it("debería invocar cargarEntrenamientos con los argumentos de cada botón", async () => {
    const usuario = userEvent.setup();
    const { cargarEntrenamientos } = renderizarEntrenamientos();

    await usuario.click(
      screen.getByRole("button", { name: "Actualizar entrenamientos" })
    );
    await usuario.click(
      screen.getByRole("button", { name: "Simular error 404" })
    );
    await usuario.click(
      screen.getByRole("button", { name: "Simular error 500" })
    );

    expect(cargarEntrenamientos).toHaveBeenNthCalledWith(1);
    expect(cargarEntrenamientos).toHaveBeenNthCalledWith(2, "404");
    expect(cargarEntrenamientos).toHaveBeenNthCalledWith(3, "500");
  });

  it("debería completar todos los campos del formulario, registrar un plan y alternar seguimiento", async () => {
    const usuario = userEvent.setup();
    const { agregarEntrenamiento, alternarSeguimiento } =
      renderizarEntrenamientos({
        entrenamientos: entrenamientosDePrueba,
      });

    await usuario.type(
      screen.getByLabelText("Título del entrenamiento"),
      "Trote matutino"
    );
    await usuario.clear(screen.getByLabelText("Duración (min)"));
    await usuario.type(screen.getByLabelText("Duración (min)"), "45");
    await usuario.selectOptions(screen.getByLabelText("Categoría"), "Fuerza");
    await usuario.clear(screen.getByLabelText("Calorías estimadas"));
    await usuario.type(screen.getByLabelText("Calorías estimadas"), "380");

    await usuario.click(
      screen.getByRole("button", { name: "Registrar plan" })
    );

    expect(agregarEntrenamiento).toHaveBeenCalledWith({
      titulo: "Trote matutino",
      duracion: 45,
      categoria: "Fuerza",
      calorias: 380,
    });

    const botonesSeguir = screen.getAllByRole("button", { name: "Seguir plan" });
    await usuario.click(botonesSeguir[0]);
    expect(alternarSeguimiento).toHaveBeenCalledWith(1);
  });

  it("no debería enviar el formulario si el título solo contiene espacios", async () => {
    const usuario = userEvent.setup();
    const { agregarEntrenamiento } = renderizarEntrenamientos();

    await usuario.type(
      screen.getByLabelText("Título del entrenamiento"),
      "   "
    );
    await usuario.click(
      screen.getByRole("button", { name: "Registrar plan" })
    );

    expect(agregarEntrenamiento).not.toHaveBeenCalled();
  });
});