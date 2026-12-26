import { TourDefinition } from './OnboardingContext'

/**
 * Tour de la sección Equipos.
 */
export const TEAMS_MAIN_TOUR: TourDefinition = {
  key: 'teams_main',
  version: 1,
  getSteps: () => [
    {
      element: '[data-tour="teams-header"]',
      popover: {
        title: 'Equipos de tu liga',
        description:
          'Aquí ves todos los clubes registrados en tu liga y el total de equipos dados de alta.',
        side: 'bottom',
        align: 'start',
      },
    },
    {
      element: '[data-tour="teams-create-btn"]',
      popover: {
        title: 'Registra un nuevo equipo',
        description:
          'Usa este botón para dar de alta un nuevo club en la liga en cualquier momento.',
        side: 'bottom',
        align: 'end',
      },
    },
    {
      element: '[data-tour="teams-list"]',
      popover: {
        title: 'Administra sus jugadores',
        description:
          'Haz clic en cualquier equipo de la lista para entrar a su plantilla, registrar jugadores y ver sus credenciales.',
        side: 'top',
        align: 'center',
      },
    },
  ],
}

/**
 * Tour de la vista de Jugadores dentro de un equipo.
 */
export const TEAM_PLAYERS_TOUR: TourDefinition = {
  key: 'team_players',
  version: 1,
  getSteps: () => [
    {
      element: '[data-tour="players-header"]',
      popover: {
        title: 'Plantilla del equipo',
        description:
          'Aquí ves los jugadores registrados en este club y puedes regresar a la lista de equipos cuando quieras.',
        side: 'bottom',
        align: 'start',
      },
    },
    {
      element: '[data-tour="players-add-btn"]',
      popover: {
        title: 'Agrega nuevos jugadores',
        description:
          'Registra jugadores con su nombre, número de camiseta, fecha de nacimiento y foto.',
        side: 'bottom',
        align: 'end',
      },
    },
    {
      element: '[data-tour="players-list"]',
      popover: {
        title: 'Lista y credenciales',
        description:
          'Consulta la plantilla completa, actualiza datos faltantes o abre la credencial digital de cada jugador.',
        side: 'top',
        align: 'center',
      },
    },
  ],
}
