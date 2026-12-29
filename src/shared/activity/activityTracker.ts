import { ENV } from '../config/env'

export type ActivityEventName =
  | 'session_started'
  | 'page_viewed'
  | 'onboarding_started'
  | 'onboarding_step_viewed'
  | 'onboarding_completed'
  | 'onboarding_reopened'
  | 'score_modal_opened'
  | 'score_modal_abandoned'
  | 'coming_soon_clicked'
  | 'credential_generated'
  | 'logout'
  | 'api_error'

const SESSION_KEY = 'lm_activity_session_id'

export function getActivitySessionId(): string {
  try {
    let existing = sessionStorage.getItem(SESSION_KEY)
    if (!existing) {
      existing = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`
      sessionStorage.setItem(SESSION_KEY, existing)
    }
    return existing
  } catch {
    return 's_fallback'
  }
}

function getStoredToken(): string | null {
  try {
    const raw = localStorage.getItem('lm_auth_session')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.token) return String(parsed.token)
    }
    return localStorage.getItem('lm_token')
  } catch {
    return null
  }
}

export interface TrackActivityOptions {
  section?: string
  leagueId?: number
  token?: string | null
  metadata?: Record<string, string | number | boolean | null | undefined>
}

/**
 * Envía un evento seguro de actividad al backend sin bloquear la UI.
 */
export function trackActivity(
  eventName: ActivityEventName,
  options: TrackActivityOptions = {}
): void {
  const token = options.token ?? getStoredToken()
  if (!token) return

  const sessionId = getActivitySessionId()

  fetch(`${ENV.API_BASE_URL}/activity/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      'X-Session-Id': sessionId,
    },
    body: JSON.stringify({
      event_name: eventName,
      section: options.section ?? null,
      session_id: sessionId,
      league_id: options.leagueId ?? null,
      metadata: options.metadata ?? {},
    }),
    keepalive: eventName === 'logout',
  }).catch(() => {
    // El seguimiento nunca debe interrumpir la experiencia del usuario
  })
}
