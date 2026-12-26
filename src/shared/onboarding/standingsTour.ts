import { TourDefinition } from './OnboardingContext'

interface StandingsTourCallbacks {
  onSwitchToChart?: () => void
  onSwitchToTable?: () => void
}

/**
 * Tour de la sección Tabla General.
 */
export function createStandingsTour(callbacks?: StandingsTourCallbacks): TourDefinition {
  return {
    key: 'standings_main',
    version: 1,
    getSteps: () => [
      {
        element: '[data-tour="standings-overview"]',
        popover: {
          title: 'Tabla General y Destacados',
          description:
            'Aquí consultas la clasificación del torneo junto con sus tres líderes actuales: Líder General, Mejor Ofensiva y Mejor Defensiva.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: '[data-tour="standings-view-toggle"]',
        popover: {
          title: 'Tabla o Evolución',
          description:
            'Cambia entre la tabla de posiciones clásica y la gráfica de evolución para ver cómo se ha movido cada equipo jornada tras jornada.',
          side: 'bottom',
          align: 'end',
        },
      },
      {
        element: '[data-tour="standings-table"]',
        keepIfHidden: true,
        popover: {
          title: 'Vista de Tabla',
          description:
            'Consulta los puntos, partidos jugados, victorias, empates, derrotas y diferencia de goles de cada club. Se actualiza sola al registrar marcadores.',
          side: 'top',
          align: 'center',
          onNextClick: (_el, _step, { driver }) => {
            if (callbacks?.onSwitchToChart) {
              callbacks.onSwitchToChart()
              window.setTimeout(() => driver.moveNext(), 80)
            } else {
              driver.moveNext()
            }
          },
        },
      },
      {
        element: '[data-tour="standings-evolution-chart"]',
        keepIfHidden: true,
        popover: {
          title: 'Vista de Evolución',
          description:
            'Aquí ves la gráfica de líneas con el movimiento de cada equipo en la tabla jornada tras jornada. Haz clic en cualquier club para resaltar su camino.',
          side: 'top',
          align: 'center',
          onPrevClick: (_el, _step, { driver }) => {
            if (callbacks?.onSwitchToTable) {
              callbacks.onSwitchToTable()
              window.setTimeout(() => driver.movePrevious(), 80)
            } else {
              driver.movePrevious()
            }
          },
        },
      },
    ],
  }
}

export const STANDINGS_TOUR = createStandingsTour()
