import { useQuery } from "@apollo/client/react";
import { Link, useParams, useSearchParams } from "react-router";
import { OBTENER_ENTRENAMIENTO } from "../graphql/operaciones";

export default function DetalleEntrenamiento() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const simularError = searchParams.get("error") === "graphql";

  const { data, loading, error, refetch } = useQuery(OBTENER_ENTRENAMIENTO, {
    variables: { id, simularError },
  });

  const entrenamiento = data?.entrenamiento;

  return (
    <section>
      <h1>Detalle del entrenamiento</h1>

      <p>
        El listado se obtuvo mediante REST. Este detalle se consulta mediante
        GraphQL simulado con MSW.
      </p>

      <div className="acciones">
        <Link to="/entrenamientos">Volver a entrenamientos</Link>

        {simularError ? (
          <button onClick={() => setSearchParams({})}>
            Desactivar error simulado
          </button>
        ) : (
          <button onClick={() => setSearchParams({ error: "graphql" })}>
            Simular error GraphQL
          </button>
        )}
      </div>

      {loading && <p role="status">Cargando detalle del entrenamiento...</p>}

      {error && (
        <div className="error" role="alert">
          <p>{error.message}</p>

          {!simularError && (
            <button onClick={() => refetch()} disabled={loading}>
              Reintentar
            </button>
          )}
        </div>
      )}

      {!loading && !error && !entrenamiento && (
        <div className="error" role="alert">
          <p>
            No se encontró un entrenamiento con el identificador {id}. Verifica
            el enlace o vuelve al listado.
          </p>

          <Link to="/entrenamientos">Volver a entrenamientos</Link>
        </div>
      )}

      {!loading && !error && entrenamiento && (
        <article className="tarjeta detalle">
          <h2>{entrenamiento.titulo}</h2>
          <p>{entrenamiento.descripcion}</p>

          <dl>
            <dt>Categoría</dt>
            <dd>{entrenamiento.categoria}</dd>

            <dt>Duración</dt>
            <dd>{entrenamiento.duracion} minutos</dd>

            <dt>Calorías quemadas</dt>
            <dd>{entrenamiento.calorias} kcal</dd>
          </dl>

          <h3>Ejercicios del entrenamiento</h3>
          <ul>
            {(entrenamiento.ejercicios || []).map((ejercicio, index) => (
              <li key={`${ejercicio.nombre}-${index}`}>
                <strong>{ejercicio.nombre}</strong> — {ejercicio.series} series
                × {ejercicio.repeticiones} repeticiones
              </li>
            ))}
          </ul>
        </article>
      )}
    </section>
  );
}