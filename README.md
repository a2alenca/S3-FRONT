# Seguimiento de Entrenamientos

Aplicación web para registrar, organizar y hacer seguimiento a planes de ejercicio. El listado y registro de planes se obtienen por REST y el detalle con ejercicios, repeticiones y calorías quemadas por GraphQL; ambas integraciones se simulan con MSW, por lo que no se necesita un backend real.

**Autor:** Camilo Alejandro Alarcón Araya  
**Asignatura:** Desarrollo Frontend II (PFY2202)  

## Funcionalidades

- Página de inicio con acceso a los planes de entrenamiento.
- Listado de entrenamientos con título, duración y categoría, además de registro de nuevos planes y seguimiento activo.
- Detalle de cada entrenamiento con ejercicios específicos, repeticiones y calorías quemadas.
- Estados de carga, error, vacío y reintento.
- Botones para simular errores REST 404/500 y errores GraphQL.
- Página 404 para rutas no encontradas.

## Stack

- React 19
- Vite 8
- React Router 8
- Apollo Client 4
- MSW 2
- Jest 30 + React Testing Library
- Cypress 16

## Comandos

```bash
npm install           # Instalar dependencias
npm run dev           # Servidor de desarrollo (http://localhost:5173)
npm run build         # Build de producción
npm run preview       # Previsualizar la build
npm run lint          # ESLint

npm test              # Pruebas unitarias
npm run test:watch    # Pruebas en modo watch
npm run test:coverage # Cobertura

npm run cy:open       # Cypress interactivo (requiere npm run dev)
npm run cy:run        # Cypress headless (requiere npm run dev)
npm run cy:run:servidor # Cypress levantando Vite automáticamente