import React, { useState, useEffect } from 'react'
import {
  Settings,
  X,
  Save,
  CheckCircle2,
  MapPin,
  Sliders,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { League } from '../../domain/entities/League'
import { Button } from '../../../../shared/ui/Button'
import { Input } from '../../../../shared/ui/Input'
import { MapLocationPicker } from '../../../../shared/ui/MapLocationPicker'
import { useLeagues } from '../../application/hooks/useLeagues'
import { useVenues } from '../../../venues/application/hooks/useVenues'

interface LeagueSettingsModalProps {
  isOpen?: boolean
  onClose?: () => void
  league?: League
  slug?: string
  variant?: 'modal' | 'page'
}

type TabType = 'general' | 'location'

export const LeagueSettingsModal: React.FC<LeagueSettingsModalProps> = ({
  isOpen = true,
  onClose,
  league,
  slug,
  variant = 'modal',
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('general')

  // General Settings State
  const [name, setName] = useState('')
  const [isSavingGeneral, setIsSavingGeneral] = useState(false)
  const [generalSavedSuccess, setGeneralSavedSuccess] = useState(false)

  // Location / Venues State (API)
  const {
    venues,
    isLoading: isLoadingVenues,
    createVenue,
    isSaving: isSavingVenue,
    error: venueError,
    createdVenue,
    clearError: clearVenueError,
  } = useVenues(league?.id)

  const currentSavedVenue = createdVenue || (venues.length > 0 ? venues[0] : null)
  const hasExistingVenue = !!currentSavedVenue

  // Helper para parsear latitud y longitud desde la URL de Google Maps
  const parseCoordsFromLocationUrl = (url?: string | null): { lat: number; lng: number } | null => {
    if (!url) return null
    const match = url.match(/[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)/)
    if (match) {
      const parts = match[0].split(',')
      const lat = parseFloat(parts[0].trim())
      const lng = parseFloat(parts[1].trim())
      if (!isNaN(lat) && !isNaN(lng)) {
        return { lat, lng }
      }
    }
    return null
  }

  const savedCoords = parseCoordsFromLocationUrl(currentSavedVenue?.locationUrl)

  const [address, setAddress] = useState('')
  const [locationUrl, setLocationUrl] = useState('')
  const [venueSuccessMsg, setVenueSuccessMsg] = useState<string | null>(null)

  // Cargar automáticamente la ubicación guardada cuando el usuario entra al modal
  useEffect(() => {
    if (currentSavedVenue) {
      setAddress(currentSavedVenue.address || '')
      setLocationUrl(currentSavedVenue.locationUrl || '')
    }
  }, [currentSavedVenue])

  useEffect(() => {
    if (league) {
      setName(league.name)
    } else if (slug) {
      setName(slug.replace(/-/g, ' ').toUpperCase())
    }
  }, [league, slug])

  const { updateMyLeague } = useLeagues()

  if (variant === 'modal' && !isOpen) return null

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSavingGeneral(true)
    try {
      const res = await updateMyLeague({
        name: name.trim(),
      })
      if (res) {
        setGeneralSavedSuccess(true)
        setTimeout(() => {
          setGeneralSavedSuccess(false)
          if (variant === 'modal') {
            onClose?.()
          }
        }, 900)
      }
    } catch {
      // Handled in useLeagues
    } finally {
      setIsSavingGeneral(false)
    }
  }

  const handleSaveVenue = async (e: React.FormEvent) => {
    e.preventDefault()
    clearVenueError()
    setVenueSuccessMsg(null)

    if (!address.trim()) {
      return
    }

    const res = await createVenue(address.trim(), locationUrl.trim() || undefined)
    if (res) {
      setVenueSuccessMsg('¡Sede guardada exitosamente!')
      setTimeout(() => {
        setVenueSuccessMsg(null)
      }, 3500)
    }
  }

  const cardContent = (
      <div className={`relative w-full ${variant === 'modal' ? 'max-w-xl max-h-[92vh] overflow-y-auto z-10' : ''} bg-[#0F1722] border border-[#1E2E42] rounded-2xl shadow-2xl p-5 sm:p-7 space-y-5`}>
        {/* Top Neon Line */}
        <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-[#00E599] to-transparent opacity-80" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#1A283A]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00E599]/15 border border-[#00E599]/30 text-[#00E599] flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">
                {variant === 'page' ? 'Reglas y Configuración' : 'Ajustes de la Liga'}
              </h3>
              <p className="text-xs text-gray-400">
                Parámetros generales de la liga
              </p>
            </div>
          </div>

          {variant === 'modal' && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-[#14202E] hover:bg-[#1A2A3D] border border-[#223448] text-gray-400 hover:text-white flex items-center justify-center transition focus:outline-none"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Categorías / Tabs (Sedes deshabilitado temporalmente para el lanzamiento demo) */}
        {false && (
          <div className="flex items-center gap-2 p-1 rounded-xl bg-[#111A24] border border-[#1E2E40]">
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition ${
                activeTab === 'general'
                  ? 'bg-[#192738] text-white border border-[#273D56] shadow-sm'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-[#00E599]" />
              <span>General</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('location')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition ${
                activeTab === 'location'
                  ? 'bg-[#192738] text-white border border-[#273D56] shadow-sm'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Ubicación & Sedes</span>
            </button>
          </div>
        )}

        {/* TAB 1: General */}
        {activeTab === 'general' && (
          <form onSubmit={handleSaveGeneral} className="space-y-4 animate-fadeIn">
            {generalSavedSuccess && (
              <div className="p-3 rounded-xl bg-[#00E599]/10 border border-[#00E599]/30 text-[#00E599] text-xs flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4" />
                <span>¡Ajustes generales actualizados!</span>
              </div>
            )}

            <Input
              label="Nombre Oficial de la Liga"
              placeholder="ej. Liga Mayor Premier CDMX"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#1A283A]">
              {variant === 'modal' && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={onClose}
                  disabled={isSavingGeneral}
                >
                  Cancelar
                </Button>
              )}
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSavingGeneral}
                icon={Save}
                iconPosition="left"
              >
                Guardar Cambios
              </Button>
            </div>
          </form>
        )}

        {/* TAB 2: Ubicación & Sedes */}
        {activeTab === 'location' && (
          <form onSubmit={handleSaveVenue} className="space-y-4 animate-fadeIn">
            {/* Success alert */}
            {venueSuccessMsg && (
              <div className="p-3 rounded-xl bg-[#00E599]/10 border border-[#00E599]/30 text-[#00E599] text-xs flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4" />
                <span>{venueSuccessMsg}</span>
              </div>
            )}

            {/* Error alert */}
            {venueError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-2 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  <span>{venueError}</span>
                </div>
                <button type="button" onClick={clearVenueError} className="p-1 text-rose-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Banner de Estado / Invitación para Sede */}
            {isLoadingVenues ? (
              <div className="p-3.5 rounded-xl bg-[#121E2C] border border-[#21354A] flex items-center gap-2.5 text-xs text-gray-400 animate-fadeIn">
                <Loader2 className="w-4 h-4 text-[#38BDF8] animate-spin shrink-0" />
                <span>Consultando ubicación de la liga...</span>
              </div>
            ) : hasExistingVenue ? (
              <div className="p-3.5 rounded-xl bg-[#00E599]/10 border border-[#00E599]/30 text-xs space-y-1 animate-fadeIn">
                <div className="font-bold text-[#00E599] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00E599] shrink-0" />
                    <span>Sede Oficial Configurada</span>
                  </div>
                  <span className="text-[10px] font-mono bg-[#00E599]/20 text-[#00E599] px-2 py-0.5 rounded-md font-semibold">
                    Guardada
                  </span>
                </div>
                <p className="text-gray-300 text-[11px] leading-relaxed">
                  Esta es la ubicación actual registrada para tu liga. Puedes ajustar el punto en el mapa o ingresar una nueva dirección si deseas actualizarla.
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1 animate-fadeIn">
                <div className="font-bold text-amber-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Aún no has registrado una sede o cancha oficial</span>
                </div>
                <p className="text-gray-300 text-[11px] leading-relaxed">
                  Selecciona en el mapa o busca la dirección del deportivo donde se jugarán los partidos de tu liga para que equipos y árbitros puedan ubicarse.
                </p>
              </div>
            )}

            {/* Mapa Interactivo con Geocoding */}
            <MapLocationPicker
              initialLat={savedCoords?.lat}
              initialLng={savedCoords?.lng}
              initialAddress={address}
              onLocationSelect={(data) => {
                setAddress(data.address)
                setLocationUrl(data.locationUrl)
              }}
              height="240px"
            />

            <Input
              label="Dirección de la Sede / Canchas"
              placeholder="ej. Av. Insurgentes Sur 1602, Benito Juárez, CDMX"
              icon={MapPin}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />


            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#1A283A]">
              {variant === 'modal' && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={onClose}
                  disabled={isSavingVenue}
                >
                  Cerrar
                </Button>
              )}
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSavingVenue}
                icon={Save}
                iconPosition="left"
                className="bg-[#38BDF8] text-[#051924] hover:bg-[#60cdff] shadow-[#38bdf8]/20 focus:ring-[#38BDF8]"
              >
                {hasExistingVenue ? 'Guardar Cambios de Sede' : 'Registrar Sede'}
              </Button>
            </div>
          </form>
        )}
      </div>
  )

  if (variant === 'page') {
    return cardContent
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      {/* Click outside backdrop */}
      <div className="fixed inset-0" onClick={onClose} />
      {cardContent}
    </div>
  )
}
