import React, { useState } from 'react'
import {
  Trophy,
  ArrowRight,
  Zap,
  Settings,
  Shield,
  Layers,
  Loader2,
  AlertCircle,
} from 'lucide-react'

export interface EmptyLeagueSummaryProps {
  onCreateLeague?: (name: string) => Promise<any>
  isCreating?: boolean
  error?: string | null
}

export function EmptyLeagueSummary({
  onCreateLeague,
  isCreating = false,
  error = null,
}: EmptyLeagueSummaryProps) {
  const [started, setStarted] = useState(false)
  const [leagueName, setLeagueName] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = leagueName.trim()
    if (!trimmed) {
      setValidationError('Ingresa el nombre de tu liga para continuar.')
      return
    }
    if (trimmed.length < 3) {
      setValidationError('El nombre debe tener al menos 3 caracteres.')
      return
    }
    setValidationError(null)
    if (onCreateLeague) {
      await onCreateLeague(trimmed)
    }
  }

  return (
    <section className="empty-summary">
      <div className="empty-grid" aria-hidden="true" />
      <div className="empty-orbit empty-orbit-one" aria-hidden="true" />
      <div className="empty-orbit empty-orbit-two" aria-hidden="true" />

      <div className="empty-content">
        <div className="empty-badge">
          <span /> CONFIGURACIÓN INICIAL
        </div>

        <div className="empty-visual" aria-hidden="true">
          <div className="empty-shield">
            <Trophy size={42} />
          </div>

          <span className="orbit-dot orbit-dot-lime" />
          <span className="orbit-dot orbit-dot-cyan" />
        </div>

        <p className="empty-kicker">
          BIENVENIDO A TU PANEL
        </p>

        <p className="empty-title">
          NOMBRA TU LIGA
          <br />
          PARA <span>COMENZAR</span>
        </p>

        <p className="empty-copy">
          Asigna el nombre de tu liga o cancha deportiva para activar tu panel.
          Desde aquí podrás crear torneos, sumar equipos y gestionar tus partidos al instante.
        </p>

        <div className="empty-actions">
          {!started ? (
            <>
              <button
                type="button"
                className="action action-lime empty-primary cursor-pointer"
                onClick={() => setStarted(true)}
              >
                <Trophy size={17} />
                Nombrar mi liga
                <ArrowRight size={16} />
              </button>

              <p>Solo toma unos segundos · Puedes cambiarlo después</p>
            </>
          ) : (
            <div className="w-full flex flex-col items-center animate-fadeIn">
              <div className="onboarding-ready">
                <Zap size={18} className="shrink-0" />

                <div>
                  <b>Nombre de tu liga</b>
                  <span>
                    Escribe cómo se llamará tu liga para ingresar al centro de control.
                  </span>
                </div>

                <ArrowRight size={18} className="shrink-0 hidden sm:block" />
              </div>

              <form onSubmit={handleSubmit} className="mt-4 w-full max-w-[520px] flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  placeholder="ej. Liga Premier, Torneo Nocturno..."
                  value={leagueName}
                  onChange={(e) => {
                    setLeagueName(e.target.value)
                    if (validationError) setValidationError(null)
                  }}
                  autoFocus
                  disabled={isCreating}
                  className="flex-1 px-4 py-3 rounded-lg bg-[#070D11] border border-[#21354A] text-white text-xs font-mono placeholder:text-gray-500 focus:outline-none focus:border-[#c7ff00] transition-colors"
                />

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="action action-lime !min-h-[44px] !px-5 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isCreating ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Guardando...</span>
                      </>
                    ) : (
                      <>
                        <span>Guardar y entrar</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isCreating}
                    onClick={() => {
                      setStarted(false)
                      setLeagueName('')
                      setValidationError(null)
                    }}
                    className="px-3 py-2 text-xs font-mono text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </form>

              {(validationError || error) && (
                <div className="mt-2.5 flex items-center gap-1.5 text-xs font-mono text-rose-400 animate-fadeIn">
                  <AlertCircle size={14} />
                  <span>{validationError || error}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="empty-steps">
          <div>
            <span>01</span>
            <Settings size={19} />

            <p>
              <b>Nombra tu liga</b>
              Elige el nombre de tu competencia.
            </p>
          </div>

          <i />

          <div>
            <span>02</span>
            <Layers size={19} />

            <p>
              <b>Crea tu torneo</b>
              Elige el formato y las categorías.
            </p>
          </div>

          <i />

          <div>
            <span>03</span>
            <Shield size={19} />

            <p>
              <b>Suma tus equipos</b>
              Inscribe clubes y genera el rol de juegos.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default EmptyLeagueSummary
