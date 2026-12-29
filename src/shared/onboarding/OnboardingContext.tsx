import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { driver, DriveStep } from 'driver.js'
import 'driver.js/dist/driver.css'
import { useAuth } from '../../features/auth/presentation/context/AuthContext'
import {
  fetchUserOnboardings,
  OnboardingMap,
  OnboardingStatus,
  saveUserOnboarding,
} from './onboardingApi'
import { trackActivity } from '../activity/activityTracker'

export interface TourStep extends DriveStep {
  keepIfHidden?: boolean
}

export interface TourDefinition {
  key: string
  version: number
  getSteps: () => TourStep[]
}

interface OnboardingContextValue {
  isLoaded: boolean
  isTourActive: boolean
  hasSeenTour: (tourKey: string, version: number) => boolean
  startTour: (definition: TourDefinition, options?: { force?: boolean }) => void
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined)

export const OnboardingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, isAuthenticated } = useAuth()
  const token = session?.token

  const [records, setRecords] = useState<OnboardingMap>({})
  const [isLoaded, setIsLoaded] = useState(false)
  const [isTourActive, setIsTourActive] = useState(false)

  const activeDriverRef = useRef<ReturnType<typeof driver> | null>(null)
  const isTourActiveRef = useRef(false)

  useEffect(() => {
    let cancelled = false

    if (!isAuthenticated || !token) {
      setRecords({})
      setIsLoaded(false)
      return
    }

    fetchUserOnboardings(token)
      .then((data) => {
        if (!cancelled) {
          setRecords(data)
          setIsLoaded(true)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsLoaded(true)
        }
      })

    return () => {
      cancelled = true
    }
  }, [isAuthenticated, token])

  const hasSeenTour = useCallback(
    (tourKey: string, version: number) => {
      const saved = records[tourKey]
      return Boolean(saved && saved.version >= version)
    },
    [records]
  )

  const persistStatus = useCallback(
    (tourKey: string, version: number, status: OnboardingStatus) => {
      setRecords((prev) => ({
        ...prev,
        [tourKey]: {
          tourKey,
          version,
          status,
          completedAt: new Date().toISOString(),
        },
      }))

      if (token) {
        saveUserOnboarding(token, tourKey, version, status).catch(() => {
          // Si falla la red, mantenemos el estado en memoria durante la sesión
        })
      }
    },
    [token]
  )

  const startTour = useCallback(
    (definition: TourDefinition, options?: { force?: boolean }) => {
      const force = options?.force ?? false

      if (!force && hasSeenTour(definition.key, definition.version)) {
        return
      }

      if (isTourActiveRef.current && !force) {
        return
      }

      if (activeDriverRef.current) {
        activeDriverRef.current.destroy()
        activeDriverRef.current = null
      }

      const steps = definition.getSteps().filter((step) => {
        if (step.keepIfHidden) return true
        if (!step.element || typeof step.element !== 'string') return true
        const el = document.querySelector<HTMLElement>(step.element)
        return Boolean(el && el.offsetParent !== null)
      })

      if (steps.length === 0) return

      const isReplay = force && hasSeenTour(definition.key, definition.version)
      let cleanupActiveClick: (() => void) | null = null

      trackActivity(isReplay ? 'onboarding_reopened' : 'onboarding_started', {
        section: definition.key,
        token,
        metadata: { version: definition.version, total_steps: steps.length },
      })

      const instance = driver({
        showProgress: true,
        progressText: '{{current}} / {{total}}',
        animate: true,
        allowClose: isReplay,
        disableActiveInteraction: !isReplay,
        allowKeyboardControl: true,
        overlayOpacity: 0.68,
        stagePadding: 6,
        stageRadius: 12,
        popoverClass: 'lm-tour-popover',
        showButtons: isReplay ? ['next', 'previous', 'close'] : ['next', 'previous'],
        nextBtnText: 'Siguiente',
        prevBtnText: 'Atrás',
        doneBtnText: 'Finalizar',
        onHighlighted: (el, _step, opts) => {
          if (cleanupActiveClick) {
            cleanupActiveClick()
            cleanupActiveClick = null
          }
          trackActivity('onboarding_step_viewed', {
            section: definition.key,
            token,
            metadata: {
              step_index: (opts?.state?.activeIndex ?? 0) + 1,
              total_steps: steps.length,
            },
          })
          if (el) {
            window.dispatchEvent(new CustomEvent('lm-tour-step-highlighted', { detail: el }))
            if (isReplay) {
              const handleClick = () => {
                instance.destroy()
              }
              el.addEventListener('click', handleClick, { once: true })
              cleanupActiveClick = () => el.removeEventListener('click', handleClick)
            }
          }
        },
        onDeselected: () => {
          if (cleanupActiveClick) {
            cleanupActiveClick()
            cleanupActiveClick = null
          }
        },
        onDestroyed: (_el, _step, opts) => {
          if (cleanupActiveClick) {
            cleanupActiveClick()
            cleanupActiveClick = null
          }
          isTourActiveRef.current = false
          setIsTourActive(false)
          activeDriverRef.current = null
          if (!force || !hasSeenTour(definition.key, definition.version)) {
            persistStatus(
              definition.key,
              definition.version,
              opts.reason === 'done' ? 'completed' : 'skipped'
            )
          }
          if (opts.reason === 'done') {
            trackActivity('onboarding_completed', {
              section: definition.key,
              token,
              metadata: { version: definition.version },
            })
          }
        },
        steps,
      })

      activeDriverRef.current = instance
      isTourActiveRef.current = true
      setIsTourActive(true)
      instance.drive()
    },
    [hasSeenTour, persistStatus]
  )

  const value = useMemo<OnboardingContextValue>(
    () => ({
      isLoaded,
      isTourActive,
      hasSeenTour,
      startTour,
    }),
    [isLoaded, isTourActive, hasSeenTour, startTour]
  )

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>
}

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext)
  if (!ctx) {
    throw new Error('useOnboarding debe usarse dentro de OnboardingProvider')
  }
  return ctx
}
