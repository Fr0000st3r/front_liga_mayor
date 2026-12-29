import { TourDefinition } from './OnboardingContext'

/**
 * Tour de Resumen para usuarios nuevos (sin torneos activos).
 */
export const RESUMEN_NEW_TOUR: TourDefinition = {
  key: 'resumen_new',
  version: 1,
  getSteps: () => [
    {
      element: '[data-tour="tournament-select"]',
      popover: {
        title: 'Tu torneo activo',
        description:
          'Si manejas más de un torneo, aquí eliges cuál torneo quieres ver. Toda la información en pantalla se actualiza al instante.',
        side: 'bottom',
        align: 'start',
      },
    },
    {
      element: '[data-tour="resumen-make-torneo"]',
      popover: {
        title: 'Crea tu primer torneo',
        description:
          'Como aún no tienes un torneo activo, este es tu punto de partida. Elige el nombre, el formato (Todos contra Todos o Relámpago), si habrá liguilla y listo. Puedes repetir esta guía cuando quieras presionando el botón de repetir onboarding (?).',
        side: 'top',
        align: 'center',
      },
    },
  ],
}

/**
 * Tour de Resumen para usuarios con datos ya cargados.
 */
export const RESUMEN_DATA_TOUR: TourDefinition = {
  key: 'resumen_data',
  version: 2,
  getSteps: () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640

    return [
      {
        element: '[data-tour="tournament-select"]',
        popover: {
          title: 'Cambia de torneo rápido',
          description:
            'Si manejas más de un torneo, aquí eliges cuál torneo quieres ver. Toda la información en pantalla se actualiza al instante.',
          side: 'bottom',
          align: isMobile ? 'center' : 'start',
        },
      },
      {
        element: '[data-tour="resumen-tournament-header"]',
        popover: {
          title: 'Reglas y estado del torneo',
          description:
            'Aquí puedes ver rápidamente las reglas de tu torneo: formato, si es ida y vuelta, si tiene liguilla y cuántos puntos da cada partido.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="resumen-edit-rules-btn"]',
        popover: {
          title: 'Edita las reglas cuando quieras',
          description:
            'Con este botón puedes ajustar el nombre, los puntos por partido o la configuración de liguilla de tu torneo.',
          side: 'bottom',
          align: 'end',
        },
      },
      {
        element: '[data-tour="resumen-kpis"]',
        popover: {
          title: isMobile ? 'Avance de fechas' : 'Números clave',
          description: isMobile
            ? 'Aquí ves el total de fechas del torneo, el porcentaje de avance y el estado de la fecha en curso con sus partidos pendientes.'
            : 'Aquí verás los números clave de tu liga, que te ayudarán a visualizar de manera rápida información importante como equipos, fechas y goles.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: '[data-tour="resumen-live-preview"]',
        popover: {
          title: 'Tabla y fecha actual',
          description: isMobile
            ? 'Revisa de un vistazo los primeros lugares de la tabla y los partidos de la fecha actual. Puedes repetir esta guía cuando quieras presionando el botón de ayuda (?).'
            : 'Revisa de un vistazo los primeros lugares de la tabla y los partidos de la fecha actual, con acceso directo para ver cada vista completa.',
          side: 'top',
          align: 'center',
        },
      },
      ...(!isMobile
        ? [
            {
              element: '[data-tour="resumen-participants"]',
              popover: {
                title: 'Evolución de posiciones',
                description:
                  'Observa cómo ha subido o bajado cada equipo fecha tras fecha. Haz clic en cualquier club debajo de la gráfica para seguir su camino. Puedes repetir esta guía cuando quieras presionando el botón de repetir onboarding (?).',
                side: 'top' as const,
                align: 'start' as const,
              },
            },
          ]
        : []),
    ]
  },
}
