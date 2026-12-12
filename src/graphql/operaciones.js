import { gql } from "@apollo/client";

export const OBTENER_ENTRENAMIENTO = gql`
  query ObtenerEntrenamiento($id: ID!, $simularError: Boolean = false) {
    entrenamiento(id: $id, simularError: $simularError) {
      id
      titulo
      descripcion
      duracion
      categoria
      calorias
      ejercicios {
        nombre
        series
        repeticiones
      }
    }
  }
`;