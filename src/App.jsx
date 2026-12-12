import { useCallback, useEffect, useState } from "react";
import { NavLink, Route, Routes } from "react-router";
import Entrenamientos from "./pages/Entrenamientos";
import DetalleEntrenamiento from "./pages/DetalleEntrenamiento";
import Inicio from "./pages/Inicio";
import PaginaNoEncontrada from "./pages/PaginaNoEncontrada";

// Se exporta únicamente para poder probar el servicio REST de forma aislada.
export async function obtenerEntrenamientos(tipoError = "", signal) {
  const endpoint = tipoError
    ? `/api/entrenamientos?error=${tipoError}`
    : `/api/entrenamientos`;

  try {
    const respuesta = await fetch(endpoint, { signal });

    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        throw new Error("Recurso no encontrado");
      }
      if (respuesta.status === 500) {
        throw new Error("Error interno del servidor");
      }
    }

    return await respuesta.json();
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Ocurrió un error de conexión, por favor intente nuevamente.",
        { cause: error }
      );
    }
    throw error;
  }
}

export async function registrarEntrenamiento(nuevoPlan) {
  const respuesta = await fetch("/api/entrenamientos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(nuevoPlan),
  });

  if (!respuesta.ok) {
    throw new Error("No se pudo registrar el plan de entrenamiento");
  }

  return await respuesta.json();
}

export default function App() {
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [planesSeguidos, setPlanesSeguidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarEntrenamientos = useCallback((tipoError = "") => {
    setCargando(true);
    setError("");

    obtenerEntrenamientos(tipoError)
      .then((data) => setEntrenamientos(data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  const agregarEntrenamiento = useCallback(async (nuevoPlan) => {
    const resultado = await registrarEntrenamiento(nuevoPlan);
    setEntrenamientos((prev) => [...prev, resultado.entrenamiento]);
    return resultado;
  }, []);

  const alternarSeguimiento = useCallback((idEntrenamiento) => {
    setPlanesSeguidos((prev) =>
      prev.includes(idEntrenamiento)
        ? prev.filter((id) => id !== idEntrenamiento)
        : [...prev, idEntrenamiento]
    );
  }, []);

  useEffect(() => {
    const controlador = new AbortController();

    obtenerEntrenamientos("", controlador.signal)
      .then((data) => setEntrenamientos(data))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      });

    return () => {
      controlador.abort();
    };
  }, []);

  return (
    <div className="contenedor">
      <header>
        <nav aria-label="Navegación principal">
          <NavLink to="/" end>
            Inicio
          </NavLink>

          <NavLink to="/entrenamientos">Entrenamientos</NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />

          <Route
            path="/entrenamientos"
            element={
              <Entrenamientos
                entrenamientos={entrenamientos}
                cargando={cargando}
                error={error}
                cargarEntrenamientos={cargarEntrenamientos}
                agregarEntrenamiento={agregarEntrenamiento}
                planesSeguidos={planesSeguidos}
                alternarSeguimiento={alternarSeguimiento}
              />
            }
          />

          <Route
            path="/entrenamientos/:id"
            element={<DetalleEntrenamiento />}
          />

          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </main>
    </div>
  );
}