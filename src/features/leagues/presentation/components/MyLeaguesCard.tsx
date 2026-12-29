import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Trophy,
  Plus,
  ChevronDown,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  X,
  AlertCircle,
} from 'lucide-react'
import { Button } from '../../../../shared/ui/Button'
import { Input } from '../../../../shared/ui/Input'
import { useLeagues } from '../../application/hooks/useLeagues'

export const MyLeaguesCard: React.FC = () => {
  const navigate = useNavigate()
  const {
    leagues,
    isLoading,
    isCreating,
    error,
    createLeague,
    clearError,
  } = useLeagues()

  const [isOpen, setIsOpen] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newLeagueName, setNewLeagueName] = useState('')
  const [formValidation, setFormValidation] = useState<string | null>(null)

  const handleCreateLeague = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    const trimmed = newLeagueName.trim()

    if (!trimmed) {
      setFormValidation('Por favor ingresa un nombre para la liga.')
      return
    }

    if (trimmed.length < 3) {
      setFormValidation('El nombre de la liga debe tener al menos 3 caracteres.')
      return
    }

    const created = await createLeague(trimmed)
    if (created) {
      setNewLeagueName('')
      setShowCreateForm(false)
      setFormValidation(null)
      setIsOpen(true)
    }
  }

  const handleLeagueClick = (slug: string) => {
    navigate(`/dashboard/league/${slug}`)
  }

  return (
    <div className="w-full rounded-3xl bg-[#0F1722]/95 border border-[#1E2E42] shadow-2xl p-6 sm:p-7 relative overflow-hidden backdrop-blur-xl transition-all">
      {/* Top Accent Line */}
      <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-[#00E599] to-transparent opacity-80" />

      {/* Header Desplegable */}
      <div className="flex items-center justify-between gap-4">
        {/* Clickable Header Trigger */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3.5 text-left group focus:outline-none flex-1"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#00E599]/15 border border-[#00E599]/30 text-[#00E599] flex items-center justify-center shadow-lg shadow-[#00E599]/10 group-hover:scale-105 transition-transform">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight group-hover:text-[#00E599] transition-colors">
                Mis Ligas Administradas
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#162536] border border-[#22384F] text-xs font-semibold text-gray-300">
                {isLoading ? '...' : leagues.length}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              {isOpen ? 'Haz clic para contraer la lista' : 'Haz clic para desplegar tus ligas'}
            </p>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {!showCreateForm && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                setShowCreateForm(true)
                setIsOpen(true)
                setFormValidation(null)
              }}
              icon={Plus}
              iconPosition="left"
              className="hidden sm:inline-flex"
            >
              Crear Liga
            </Button>
          )}

          {/* Toggle Chevron */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="w-9 h-9 rounded-xl bg-[#14202E] hover:bg-[#1A2A3D] border border-[#223448] text-gray-300 hover:text-white flex items-center justify-center transition-colors focus:outline-none"
            title={isOpen ? 'Contraer' : 'Desplegar'}
          >
            <ChevronDown
              className={`w-5 h-5 text-[#00E599] transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Botón Crear Liga en Móvil */}
      {!showCreateForm && (
        <div className="mt-3 sm:hidden">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              setShowCreateForm(true)
              setIsOpen(true)
              setFormValidation(null)
            }}
            icon={Plus}
            iconPosition="left"
            className="w-full"
          >
            Crear Liga
          </Button>
        </div>
      )}

      {/* Error alert */}
      {error && (
        <div className="mt-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-2.5 animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="text-rose-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quick Create League Form (Inline) */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateLeague}
          className="mt-5 p-4 sm:p-5 rounded-2xl bg-[#121E2C] border border-[#233A52] space-y-3.5 animate-fadeIn"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Sparkles className="w-4 h-4 text-[#00E599]" />
              <span>Nueva Liga</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(false)
                setNewLeagueName('')
                setFormValidation(null)
              }}
              disabled={isCreating}
              className="text-gray-400 hover:text-white p-1 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-full flex-1">
              <Input
                placeholder="Nombre de la liga (ej. Liga Mayor Premier CDMX)"
                value={newLeagueName}
                onChange={(e) => {
                  setNewLeagueName(e.target.value)
                  if (formValidation) setFormValidation(null)
                }}
                error={formValidation || undefined}
                disabled={isCreating}
                autoFocus
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isCreating}
                className="flex-1 sm:flex-initial"
              >
                Guardar
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                disabled={isCreating}
                onClick={() => {
                  setShowCreateForm(false)
                  setNewLeagueName('')
                  setFormValidation(null)
                }}
                className="flex-1 sm:flex-initial"
              >
                Cancelar
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Contenido Desplegable */}
      {isOpen && (
        <div className="mt-5 pt-4 border-t border-[#1A283A] divide-y divide-[#162333] animate-fadeIn">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 py-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-[#0B121C]/70 border border-[#162333] flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-2xl skeleton-shimmer shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 skeleton-shimmer rounded-md" />
                    <div className="h-3 w-1/2 skeleton-shimmer rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          ) : leagues.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#162333] text-gray-500 flex items-center justify-center mx-auto">
                <Trophy className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-gray-300">Aún no tienes ligas creadas</p>
              <p className="text-xs text-gray-400">
                Haz clic en "+ Crear Liga" para registrar tu primera liga oficial.
              </p>
            </div>
          ) : (
            leagues.map((league) => (
              <div
                key={league.id}
                onClick={() => handleLeagueClick(league.slug)}
                className="py-4 first:pt-2 last:pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-2xl hover:bg-[#131F2E]/90 hover:border-[#00E599]/20 border border-transparent transition-all duration-150 cursor-pointer group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#16283C] to-[#111D2B] border border-[#23384E] text-[#00E599] font-bold text-base flex items-center justify-center shrink-0 group-hover:border-[#00E599]/40 group-hover:scale-105 transition-all">
                    {league.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white group-hover:text-[#00E599] transition-colors">
                        {league.name}
                      </h3>
                      {league.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00E599]/10 border border-[#00E599]/25 text-[10px] font-semibold text-[#00E599]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00E599] animate-pulse" />
                          Activa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-[10px] font-semibold text-amber-300">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Inactiva
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="text-gray-400 font-mono text-[11px]">/league/{league.slug}</span>
                      <span>•</span>
                      <span>
                        Creada:{' '}
                        {new Date(league.createdAt).toLocaleDateString('es-MX', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Arrow Action */}
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <span className="text-xs text-gray-400 group-hover:text-[#00E599] font-semibold flex items-center gap-1">
                    Ingresar al panel
                    <ChevronRight className="w-4 h-4 text-[#00E599] group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
