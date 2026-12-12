import { delay, graphql, http, HttpResponse } from 'msw';
import { GRAPHQL_ENDPOINT } from '../graphql/endpoint';

const entrenamientos = [
  {
    id: 1,
    titulo: 'Rutina Full Body Fuerza',
    descripcion: 'Trabajo global de fuerza muscular para tren superior e inferior',
    duracion: 45,
    categoria: 'Fuerza',
    calorias: 420,
    ejercicios: [
      { nombre: 'Sentadilla con barra', series: 4, repeticiones: '10-12' },
      { nombre: 'Press de banca', series: 4, repeticiones: '8-10' },
      { nombre: 'Remo con mancuerna', series: 3, repeticiones: '12' },
    ],
  },
  {
    id: 2,
    titulo: 'Carrera Intervalos Cardio',
    descripcion: 'Sesión cardiovascular alternando ritmos moderados y altos',
    duracion: 30,
    categoria: 'Cardio',
    calorias: 360,
    ejercicios: [
      { nombre: 'Trote continuo de calentamiento', series: 1, repeticiones: '5 min' },
      { nombre: 'Sprint en pista o cinta', series: 8, repeticiones: '45 seg' },
      { nombre: 'Caminata de recuperación', series: 8, repeticiones: '60 seg' },
    ],
  },
  {
    id: 3,
    titulo: 'Circuito HIIT Metabólico',
    descripcion: 'Alta intensidad en bloques cortos para elevar el gasto energético',
    duracion: 25,
    categoria: 'HIIT',
    calorias: 340,
    ejercicios: [
      { nombre: 'Burpees', series: 4, repeticiones: '15' },
      { nombre: 'Mountain climbers', series: 4, repeticiones: '30 seg' },
      { nombre: 'Jump squats', series: 4, repeticiones: '15' },
    ],
  },
  {
    id: 4,
    titulo: 'Movilidad y Core Activo',
    descripcion: 'Estabilidad abdominal, control postural y movilidad articular',
    duracion: 35,
    categoria: 'Movilidad',
    calorias: 210,
    ejercicios: [
      { nombre: 'Plancha frontal isométrica', series: 3, repeticiones: '45 seg' },
      { nombre: 'Bird-dog alternado', series: 3, repeticiones: '12 por lado' },
      { nombre: 'Estiramiento gato-vaca', series: 3, repeticiones: '10' },
    ],
  },
  {
    id: 5,
    titulo: 'Empuje y Tracción Superior',
    descripcion: 'Enfoque en pecho, hombros, espalda y brazos',
    duracion: 50,
    categoria: 'Fuerza',
    calorias: 450,
    ejercicios: [
      { nombre: 'Press militar', series: 4, repeticiones: '10' },
      { nombre: 'Dominadas o jalón al pecho', series: 4, repeticiones: '8-12' },
      { nombre: 'Fondos en paralelas', series: 3, repeticiones: '12' },
    ],
  },
  {
    id: 6,
    titulo: 'Bicicleta y Resistencia Base',
    descripcion: 'Resistencia aeróbica constante a ritmo controlado',
    duracion: 40,
    categoria: 'Cardio',
    calorias: 380,
    ejercicios: [
      { nombre: 'Pedaleo zona 2', series: 1, repeticiones: '30 min' },
      { nombre: 'Cadencia alta controlada', series: 4, repeticiones: '2 min' },
      { nombre: 'Enfriamiento suave', series: 1, repeticiones: '5 min' },
    ],
  },
];

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT);

export const handlers = [
  http.get('/api/entrenamientos', async ({ request }) => {
    await delay(1000);

    const url = new URL(request.url);
    const error = url.searchParams.get('error');

    if (error === '404') {
      return HttpResponse.json(
        { mensaje: 'El recurso de entrenamientos no fue encontrado' },
        { status: 404 }
      );
    }

    if (error === '500') {
      return HttpResponse.json(
        { mensaje: 'Error interno del servidor' },
        { status: 500 }
      );
    }

    return HttpResponse.json(entrenamientos);
  }),

  http.post('/api/entrenamientos', async ({ request }) => {
    await delay(1000);

    const nuevoEntrenamiento = await request.json();
    const registro = {
      id: nuevoEntrenamiento.id ?? entrenamientos.length + 1,
      titulo: nuevoEntrenamiento.titulo,
      descripcion: nuevoEntrenamiento.descripcion ?? 'Plan de entrenamiento registrado',
      duracion: Number(nuevoEntrenamiento.duracion) || 30,
      categoria: nuevoEntrenamiento.categoria ?? 'Fuerza',
      calorias: Number(nuevoEntrenamiento.calorias) || 250,
      ejercicios: Array.isArray(nuevoEntrenamiento.ejercicios)
        ? nuevoEntrenamiento.ejercicios
        : [{ nombre: 'Circuito general', series: 3, repeticiones: '12' }],
    };

    entrenamientos.push(registro);

    return HttpResponse.json(
      { mensaje: 'Entrenamiento agregado correctamente', entrenamiento: registro },
      { status: 201 }
    );
  }),

  apiGraphql.query('ObtenerEntrenamiento', async ({ variables }) => {
    await delay(700);

    if (variables?.simularError) {
      return HttpResponse.json(
        {
          errors: [
            {
              message: 'No fue posible obtener el detalle del entrenamiento.',
              extensions: { code: 'ERROR_SIMULADO' },
            },
          ],
        },
        { status: 404 }
      );
    }

    const entrenamiento = entrenamientos.find(
      (item) => String(item.id) === String(variables?.id)
    );

    return HttpResponse.json({
      data: {
        entrenamiento: entrenamiento ?? null,
      },
    });
  }),
];