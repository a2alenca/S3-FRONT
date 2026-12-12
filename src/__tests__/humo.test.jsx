import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import Inicio from "../pages/Inicio";

describe("Prueba de humo del entorno de pruebas", () => {
  it("debería renderizar la página de inicio con React Testing Library", () => {
    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Seguimiento de Entrenamientos" })
    ).toBeInTheDocument();
  });
});