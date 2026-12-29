import { TourDefinition } from './OnboardingContext'

/**
 * Tour 1 de Rol de Juegos: al entrar a la sección.
 */
export const FIXTURE_MAIN_TOUR: TourDefinition = {
  key: 'fixture_main',
  version: 2,
  getSteps: () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640

    return [
      {
        element: '[data-tour="fixture-empty-draw"]',
        popover: {
          title: 'Sortea tu primera fecha',
          description:
            'Cuando todavía no hay partidos creados, desde aquí sorteas la Fecha 1 para armar los primeros enfrentamientos.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: '[data-tour="fixture-control-bar"]',
        popover: {
          title: 'Control de fechas',
          description:
            'Aquí ves cuántas fechas llevas creadas, cuál está activa y el botón para sortear la siguiente fecha cuando la necesites.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="fixture-filters"]',
        popover: {
          title: isMobile ? 'Filtra por fecha' : 'Filtra por fecha o equipo',
          description: isMobile
            ? 'Siempre verás primero la última fecha. Toca cualquier botón de fecha o "Todas" para ver los partidos que necesitas.'
            : 'Siempre verás primero la última fecha, pero puedes cambiar a cualquier fecha o elegir un equipo para ver únicamente sus partidos.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: '[data-tour="fixture-matches"]',
        popover: {
          title: 'Partidos y marcadores',
          description:
            'Cada tarjeta muestra el duelo y su estado. Haz clic en cualquier partido para registrar o actualizar el marcador.',
          side: 'top',
          align: 'center',
        },
      },
    ]
  },
}

/**
 * Tour 2 de Rol de Juegos: al abrir el modal para generar una nueva fecha.
 */
export const FIXTURE_DRAW_ROUND_TOUR: TourDefinition = {
  key: 'fixture_draw_round',
  version: 1,
  getSteps: () => [
    {
      element: '[data-tour="draw-round-teams"]',
      popover: {
        title: 'Elige quiénes juegan esta fecha',
        description:
          'Por defecto todos los equipos están marcados. Si algún club no jugará esta fecha, simplemente desmárcalo.',
        side: 'bottom',
        align: 'start',
      },
    },
    {
      element: '[data-tour="draw-round-pending-badge"]',
      popover: {
        title: 'Partidos pendientes',
        description:
          'Esta etiqueta indica que el equipo tiene partidos atrasados por jugar. Al sortear, el sistema prioriza ponerlo al día.',
        side: 'bottom',
        align: 'start',
      },
    },
    {
      element: '[data-tour="draw-round-completed-badge"]',
      popover: {
        title: 'Equipos completados',
        description:
          'Significa que este club ya cumplió con todos sus partidos de la fase y no necesita jugar más cruces regulares.',
        side: 'bottom',
        align: 'start',
      },
    },
    {
      element: '[data-tour="draw-round-submit"]',
      popover: {
        title: 'Genera los cruces',
        description:
          'Al confirmar, el sistema arma los enfrentamientos de la fecha de forma automática y los agrega al Rol de Juegos.',
        side: 'top',
        align: 'end',
      },
    },
  ],
}

/**
 * Tour 3 de Rol de Juegos: paso 2 del modal (previsualización de fecha).
 */
export const FIXTURE_DRAW_PREVIEW_TOUR: TourDefinition = {
  key: 'fixture_draw_preview',
  version: 1,
  getSteps: () => [
    {
      element: '[data-tour="draw-round-friendly-btn"]',
      popover: {
        title: 'Agrega un partido amistoso',
        description:
          'Si algún club quedó libre o quieres programar un duelo extra, aquí puedes agregar un partido amistoso. No suma puntos ni afecta la tabla.',
        side: 'bottom',
        align: 'end',
      },
    },
    {
      element: '[data-tour="draw-round-preview-matches"]',
      popover: {
        title: 'Revisa el total de encuentros',
        description:
          'Aquí ves todos los partidos que se van a crear en esta fecha antes de confirmar y guardarlos en el Rol de Juegos.',
        side: 'top',
        align: 'center',
      },
    },
  ],
}

/**
 * Tour 4 de Rol de Juegos: modal para registrar marcador final.
 */
export const FIXTURE_RECORD_SCORE_TOUR: TourDefinition = {
  key: 'fixture_record_score',
  version: 1,
  getSteps: () => [
    {
      element: '[data-tour="record-score-inputs"]',
      popover: {
        title: 'Ingresa el marcador final',
        description:
          'Escribe los goles del equipo local y del visitante. Solo acepta números de hasta 2 dígitos.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="record-score-penalties"]',
      popover: {
        title: 'Desempate en penales',
        description:
          'Cuando el partido termina en empate y tu torneo otorga puntos extra, aquí eliges al ganador de la tanda de penales.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="record-score-outcome"]',
      popover: {
        title: 'Resumen de puntos',
        description:
          'Antes de guardar, aquí confirmas quién gana o si hay empate y cuántos puntos se sumarán a la tabla general.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="record-score-save"]',
      popover: {
        title: 'Guarda el resultado',
        description:
          'Al guardar, el partido queda como finalizado y la tabla general se actualiza automáticamente.',
        side: 'top',
        align: 'end',
      },
    },
  ],
}
