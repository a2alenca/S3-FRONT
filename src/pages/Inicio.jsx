import { Link } from "react-router";

export default function Inicio() {
  return (
    <section>
      <h1>Seguimiento de Entrenamientos</h1>

      <p>
        Registra, organiza y haz seguimiento a tus planes de ejercicio y rutinas
        diarias.
      </p>

      <Link to="/entrenamientos">Ver entrenamientos</Link>
    </section>
  );
}