import { screen } from "@testing-library/react";
import Inicio from "../pages/Inicio";
import PaginaNoEncontrada from "../pages/PaginaNoEncontrada";
import { renderizar } from "../pruebas/render";

describe("Inicio", () => {
  it("debería mostrar el contenido y el enlace a los entrenamientos", () => {
    renderizar(<Inicio />);

    expect(
      screen.getByRole("heading", { name: "Seguimiento de Entrenamientos" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Registra, organiza y haz seguimiento a tus planes de ejercicio y rutinas diarias."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ver entrenamientos" })
    ).toHaveAttribute("href", "/entrenamientos");
  });
});

describe("PaginaNoEncontrada", () => {
  it("debería mostrar el mensaje y el enlace para volver al inicio", () => {
    renderizar(<PaginaNoEncontrada />);

    expect(
      screen.getByRole("heading", { name: "Página no encontrada" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Volver al inicio" })
    ).toHaveAttribute("href", "/");
  });
});