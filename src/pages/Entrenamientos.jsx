import { useState } from "react";
import { Link } from "react-router";

export default function Entrenamientos({
  entrenamientos = [],
  cargando,
  error,
  cargarEntrenamientos,
  agregarEntrenamiento,
  planesSeguidos = [],
  alternarSeguimiento,
}) {
  const [titulo, setTitulo] = useState("");
  const [duracion, setDuracion] = useState("30");
  const [categoria, setCategoria] = useState("Cardio");
  const [calorias, setCalorias] = useState("300");
  const [registrando, setRegistrando] = useState(false);

  const manejarRegistro = async (e) => {
    e.preventDefault();
    if (!titulo.trim() || !agregarEntrenamiento) return;

    setRegistrando(true);
    try {
      await agregarEntrenamiento({
        titulo: titulo.trim(),
        duracion: Number(duracion),
        categoria,
        calorias: Number(calorias),
      });
      setTitulo("");
      setDuracion("30");
      setCategoria("Cardio");
      setCalorias("300");
    } finally {
      setRegistrando(false);
    }
  };

  return (
    <section>
      <h1>Planes de Entrenamiento</h1>

      <p>
        Los entrenamientos disponibles se consultan mediante el servicio REST.
        Planes en seguimiento: <strong>{planesSeguidos.length}</strong>
      </p>

      <form onSubmit={manejarRegistro} aria-label="Registrar nuevo plan">
        <h2>Registrar plan de ejercicio</h2>

        <div>
          <label htmlFor="titulo-plan">Título del entrenamiento</label>
          <input
            id="titulo-plan"
            type="text"
            placeholder="Ej: Trote matutino"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="duracion-plan">Duración (min)</label>
          <input
            id="duracion-plan"
            type="number"
            min="5"
            max="240"
            value={duracion}
            onChange={(e) => setDuracion(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="categoria-plan">Categoría</label>
          <select
            id="categoria-plan"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="Cardio">Cardio</option>
            <option value="Fuerza">Fuerza</option>
            <option value="HIIT">HIIT</option>
            <option value="Movilidad">Movilidad</option>
          </select>
        </div>

        <div>
          <label htmlFor="calorias-plan">Calorías estimadas</label>
          <input
            id="calorias-plan"
            type="number"
            min="50"
            max="2000"
            value={calorias}
            onChange={(e) => setCalorias(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={registrando}>
          {registrando ? "Registrando..." : "Registrar plan"}
        </button>
      </form>

      <div className="acciones">
        <button onClick={() => cargarEntrenamientos()} disabled={cargando}>
          Actualizar entrenamientos
        </button>

        <button onClick={() => cargarEntrenamientos("404")} disabled={cargando}>
          Simular error 404
        </button>

        <button onClick={() => cargarEntrenamientos("500")} disabled={cargando}>
          Simular error 500
        </button>
      </div>

      {cargando && <p role="status">Cargando entrenamientos...</p>}

      {error && (
        <div className="error" role="alert">
          <p>{error}</p>

          <button onClick={() => cargarEntrenamientos()} disabled={cargando}>
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && entrenamientos.length === 0 && (
        <p>No hay entrenamientos disponibles por el momento.</p>
      )}

      {!cargando && error && entrenamientos.length > 0 && (
        <p>Mientras tanto, puedes revisar los últimos entrenamientos cargados.</p>
      )}

      {!cargando && entrenamientos.length > 0 && (
        <div className="videojuegos">
          {entrenamientos.map((entrenamiento) => {
            const enSeguimiento = planesSeguidos.includes(entrenamiento.id);

            return (
              <article className="tarjeta" key={entrenamiento.id}>
                <h2>{entrenamiento.titulo}</h2>
                <p>{entrenamiento.descripcion}</p>
                <p>
                  Categoría: <strong>{entrenamiento.categoria}</strong> ·
                  Duración: <strong>{entrenamiento.duracion} min</strong>
                </p>

                <div className="acciones">
                  {alternarSeguimiento && (
                    <button
                      type="button"
                      onClick={() => alternarSeguimiento(entrenamiento.id)}
                    >
                      {enSeguimiento ? "Siguiendo plan" : "Seguir plan"}
                    </button>
                  )}

                  <Link to={`/entrenamientos/${entrenamiento.id}`}>
                    Ver detalle
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}