import { ENV } from '../config/env'

export type OnboardingStatus = 'completed' | 'skipped'

export interface UserOnboardingRecord {
  tourKey: string
  version: number
  status: OnboardingStatus
  completedAt?: string | null
}

export type OnboardingMap = Record<string, UserOnboardingRecord>

export async function fetchUserOnboardings(token: string): Promise<OnboardingMap> {
  const response = await fetch(`${ENV.API_BASE_URL}/me/onboardings`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new Error(`Error al obtener onboardings (${response.status})`)
  }

  const json = await response.json()
  return (json?.data && !Array.isArray(json.data) ? json.data : {}) as OnboardingMap
}

export async function saveUserOnboarding(
  token: string,
  tourKey: string,
  version: number,
  status: OnboardingStatus
): Promise<UserOnboardingRecord> {
  const response = await fetch(`${ENV.API_BASE_URL}/me/onboardings/${encodeURIComponent(tourKey)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ version, status }),
  })

  if (!response.ok) {
    throw new Error(`Error al guardar onboarding (${response.status})`)
  }

  const json = await response.json()
  return json.data as UserOnboardingRecord
}
