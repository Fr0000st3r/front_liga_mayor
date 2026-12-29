import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  Plus,
  Sparkles,
  CheckCircle2,
  X,
  AlertCircle,
  Shirt,
  UserCheck,
  CreditCard,
  Camera,
  HelpCircle,
  Pencil,
} from 'lucide-react'
import { useOnboarding } from '../../../../shared/onboarding/OnboardingContext'
import { TEAM_PLAYERS_TOUR } from '../../../../shared/onboarding/teamsTour'
import { Team } from '../../../teams/domain/entities/Team'
import { Player } from '../../domain/entities/Player'
import { Button } from '../../../../shared/ui/Button'
import { Input } from '../../../../shared/ui/Input'
import { TeamLogo } from '../../../../shared/ui/TeamLogo'
import { usePlayers } from '../../application/hooks/usePlayers'
import { PlayerCredentialModal } from './PlayerCredentialModal'

interface TeamPlayersViewProps {
  team: Team
  onBack: () => void
}

const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

function formatBirthDate(dateStr?: string | null): string | null {
  if (!dateStr) return null
  const match = dateStr.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return dateStr
  const [, year, monthStr, dayStr] = match
  const monthIndex = parseInt(monthStr, 10) - 1
  const day = parseInt(dayStr, 10)
  const month = MONTHS_ES[monthIndex]
  if (!month || isNaN(day)) return dateStr
  return `${day} de ${month} de ${year}`
}

export const TeamPlayersView: React.FC<TeamPlayersViewProps> = ({ team, onBack }) => {
  const { players, isLoading, isCreating, isUpdating, error, addPlayer, updatePlayer, clearError } =
    usePlayers(team.id)

  const [showAddForm, setShowAddForm] = useState(false)
  const { isLoaded: isOnboardingLoaded, startTour } = useOnboarding()

  useEffect(() => {
    if (!isOnboardingLoaded || isLoading) return
    const timer = window.setTimeout(() => {
      startTour(TEAM_PLAYERS_TOUR)
    }, 450)
    return () => window.clearTimeout(timer)
  }, [isOnboardingLoaded, isLoading, startTour])
  const [name, setName] = useState('')
  const [lastName, setLastName] = useState('')
  const [number, setNumber] = useState('')
  const [formValidation, setFormValidation] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Editar / Completar datos del jugador
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null)
  const [editName, setEditName] = useState('')
  const [editLastName, setEditLastName] = useState('')
  const [editNumber, setEditNumber] = useState('')
  const [editBirthDate, setEditBirthDate] = useState('')
  const [editPhoto, setEditPhoto] = useState<File | null>(null)

  // Modal de credenciales
  const [credentialPlayers, setCredentialPlayers] = useState<Player[]>([])
  const [isCredentialOpen, setIsCredentialOpen] = useState(false)

  const completePlayers = players.filter((p) => Boolean(p.birthDate && p.photoUrl))

  const handleOpenComplete = (player: Player) => {
    setEditingPlayer(player)
    setEditName(player.name)
    setEditLastName(player.lastName)
    setEditNumber(String(player.number))
    setEditBirthDate(player.birthDate ? player.birthDate.slice(0, 10) : '')
    setEditPhoto(null)
    clearError()
  }

  const compressImage = (file: File, maxSize = 800): Promise<File> =>
    new Promise((resolve) => {
      const img = new Image()
      const objectUrl = URL.createObjectURL(file)
      img.onload = () => {
        URL.revokeObjectURL(objectUrl)
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(file)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file)
              return
            }
            resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' }))
          },
          'image/jpeg',
          0.85
        )
      }
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl)
        resolve(file)
      }
      img.src = objectUrl
    })

  const handleSaveComplete = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingPlayer) return
    const trimmedName = editName.trim()
    const trimmedLastName = editLastName.trim()
    const num = parseInt(editNumber, 10)
    const photoToUpload = editPhoto ? await compressImage(editPhoto) : undefined
    const updated = await updatePlayer(editingPlayer.id, {
      name: trimmedName || undefined,
      lastName: trimmedLastName || undefined,
      number: isNaN(num) ? undefined : num,
      birthDate: editBirthDate || undefined,
      photo: photoToUpload,
    })
    if (updated) {
      setEditingPlayer(null)
      setEditPhoto(null)
      setSuccessMsg(`Datos de ${updated.name} ${updated.lastName} actualizados.`)
      setTimeout(() => setSuccessMsg(null), 3500)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    setFormValidation(null)
    setSuccessMsg(null)

    const trimmedName = name.trim()
    const trimmedLastName = lastName.trim()
    const num = parseInt(number, 10)

    if (!trimmedName || !trimmedLastName) {
      setFormValidation('El nombre y apellido son obligatorios.')
      return
    }

    if (isNaN(num) || num < 1 || num > 999) {
      setFormValidation('Ingresa un número de dorsal válido (1 - 999).')
      return
    }

    const created = await addPlayer(trimmedName, trimmedLastName, num)
    if (created) {
      setName('')
      setLastName('')
      setNumber('')
      setShowAddForm(false)
      setSuccessMsg(`¡${created.name} ${created.lastName} (#${created.number}) agregado con éxito!`)
      setTimeout(() => setSuccessMsg(null), 3500)
    }
  }

  return (
    <div className="space-y-5 animate-fadeIn relative">
      {/* Top Header with Back button and Team Info */}
      <div data-tour="players-header" className="flex items-center justify-between gap-3 pb-4 border-b border-[#1A283A]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-[#121E2C] hover:bg-[#1A2A3D] border border-[#21354A] text-gray-300 hover:text-white flex items-center justify-center transition-colors group"
            title="Volver a la lista de equipos"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-300 drop-shadow-[0_2px_12px_rgba(0,229,153,0.18)] leading-tight">
                {team.name}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#00E599]/15 border border-[#00E599]/30 text-[10px] font-bold text-[#00E599] uppercase tracking-wider">
                {players.length} Jugadores
              </span>
            </div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-gray-400/90 mt-0.5 font-medium">
              Plantilla y registro de jugadores
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => startTour(TEAM_PLAYERS_TOUR, { force: true })}
            title="Ver guía de Jugadores"
            aria-label="Ver guía de Jugadores"
            className="p-2 rounded-xl bg-[#121E2C] hover:bg-[#1A2A3D] border border-[#21354A] text-gray-400 hover:text-[#c7ff00] transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {!showAddForm && (
            <span data-tour="players-add-btn" className="inline-flex">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  setShowAddForm(true)
                  setFormValidation(null)
                }}
                icon={Plus}
                iconPosition="left"
                className="text-xs"
              >
                <span className="hidden sm:inline">Agregar Jugador</span>
                <span className="sm:hidden">Jugador</span>
              </Button>
            </span>
          )}
        </div>
      </div>

      {/* Success alert */}
      {successMsg && (
        <div className="p-3 rounded-2xl bg-[#00E599]/10 border border-[#00E599]/30 text-[#00E599] text-xs flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Error alert */}
      {error && (
        <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-2 animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={clearError} className="p-1 text-rose-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Add Player Form (Inline) */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-5 rounded-2xl bg-[#121E2C] border border-[#233A52] space-y-3.5 animate-fadeIn"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Sparkles className="w-4 h-4 text-[#00E599]" />
              <span>Nuevo Jugador para {team.name}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false)
                setFormValidation(null)
              }}
              disabled={isCreating}
              className="text-gray-400 hover:text-white p-1 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5">
              <Input
                label="Nombre"
                placeholder="ej. Guillermo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isCreating}
                required
                autoFocus
              />
            </div>
            <div className="sm:col-span-5">
              <Input
                label="Apellido"
                placeholder="ej. Ochoa"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                disabled={isCreating}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Dorsal #"
                type="number"
                placeholder="13"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                disabled={isCreating}
                required
                min={1}
                max={999}
              />
            </div>
          </div>

          {formValidation && (
            <p className="text-xs font-medium text-rose-400 animate-fadeIn">{formValidation}</p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isCreating}
              onClick={() => {
                setShowAddForm(false)
                setFormValidation(null)
              }}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isCreating}
              icon={UserCheck}
              iconPosition="left"
            >
              Guardar Jugador
            </Button>
          </div>
        </form>
      )}

      {/* Players List / Empty State */}
      <div className="space-y-2.5">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-[#0B121C]/60 border border-[#162333] flex items-center gap-3"
              >
                <div className="w-12 h-12 rounded-full skeleton-shimmer shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-3/4 skeleton-shimmer rounded-md" />
                  <div className="h-2.5 w-1/2 skeleton-shimmer rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : players.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#0B121C]/60 border border-dashed border-[#1E2E42] text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#14202E] text-gray-400 flex items-center justify-center mx-auto">
              <Shirt className="w-5 h-5 text-[#00E599]" />
            </div>
            <h3 className="text-sm font-bold text-white">No hay jugadores registrados</h3>
            <p className="text-xs text-gray-400 max-w-xs mx-auto">
              Haz clic en "+ Agregar Jugador" para dar de alta a los integrantes de <span className="text-white font-medium">{team.name}</span>.
            </p>
          </div>
        ) : (

          <div className="divide-y divide-[#162333]">
            {completePlayers.length > 0 && (
              <div className="pb-3 flex justify-end">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  icon={CreditCard}
                  iconPosition="left"
                  onClick={() => {
                    setCredentialPlayers(completePlayers)
                    setIsCredentialOpen(true)
                  }}
                >
                  Generar Credenciales ({completePlayers.length})
                </Button>
              </div>
            )}
            {players.map((player) => {
              const isReadyForCredential = Boolean(player.birthDate && player.photoUrl)
              const formattedBirthDate = formatBirthDate(player.birthDate)
              return (
                <div
                  key={player.id}
                  className="py-3.5 first:pt-1.5 last:pb-1.5 flex items-center justify-between gap-3.5 px-3 rounded-xl hover:bg-[#131F2E]/60 transition"
                >
                  <div className="flex items-center gap-3.5">
                    {/* Dorsal Badge */}
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#16283C] to-[#111D2B] border border-[#23384E] text-[#00E599] font-black text-base flex items-center justify-center shrink-0">
                      {player.number}
                    </div>

                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {player.name} {player.lastName}
                      </h4>
                      {formattedBirthDate && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {formattedBirthDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isReadyForCredential ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCredentialPlayers([player])
                          setIsCredentialOpen(true)
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
                      >
                        <CreditCard className="w-3 h-3" />
                        Credencial
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenComplete(player)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/25 transition"
                      >
                        <Camera className="w-3 h-3" />
                        Completar registro
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenComplete(player)}
                      title="Editar jugador"
                      aria-label={`Editar ${player.name} ${player.lastName}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#121E2C] hover:bg-[#1A2A3D] border border-[#21354A] text-[11px] font-semibold text-gray-300 hover:text-white transition"
                    >
                      <Pencil className="w-3 h-3" />
                      <span className="hidden sm:inline">Editar</span>
                    </button>

                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00E599]/10 border border-[#00E599]/25 text-[10px] font-semibold text-[#00E599]">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      Activo
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Modal para editar / completar información del jugador */}
      {editingPlayer &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
            <form
              onSubmit={handleSaveComplete}
              className="w-full max-w-md bg-[#0F1824] border border-[#1E2E42] rounded-2xl p-5 space-y-4 shadow-2xl my-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Editar jugador · {editingPlayer.name} {editingPlayer.lastName}
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    Actualiza los datos del jugador o su fotografía para la credencial.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPlayer(null)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5">
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={100}
                    className="w-full rounded-xl bg-[#0B121C] border border-[#1E2E42] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E599]"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Apellido
                  </label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={100}
                    className="w-full rounded-xl bg-[#0B121C] border border-[#1E2E42] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E599]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Dorsal
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    value={editNumber}
                    onChange={(e) => setEditNumber(e.target.value.replace(/\D/g, ''))}
                    required
                    className="w-full rounded-xl bg-[#0B121C] border border-[#1E2E42] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E599]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Fecha de nacimiento
                </label>
                <input
                  type="date"
                  value={editBirthDate}
                  onChange={(e) => setEditBirthDate(e.target.value)}
                  className="w-full rounded-xl bg-[#0B121C] border border-[#1E2E42] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E599]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Fotografía del jugador{' '}
                  {editingPlayer.photoUrl && (
                    <span className="text-[10px] text-gray-400 font-normal">
                      (opcional, reemplaza la actual)
                    </span>
                  )}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditPhoto(e.target.files?.[0] || null)}
                  className="w-full text-xs text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#00E599]/15 file:text-[#00E599] hover:file:bg-[#00E599]/25"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isUpdating}
                  onClick={() => setEditingPlayer(null)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={isUpdating}>
                  Guardar cambios
                </Button>
              </div>
            </form>
          </div>,
          document.body
        )}

      <PlayerCredentialModal
        isOpen={isCredentialOpen}
        onClose={() => setIsCredentialOpen(false)}
        players={credentialPlayers}
        team={team}
      />
    </div>
  )
}
