import React, { useEffect, useState, useCallback } from 'react'
import { Activity, AlertTriangle, CheckCircle2, Clock, RefreshCw, ShieldAlert, User } from 'lucide-react'
import { ENV } from '../../../../shared/config/env'
import { useAuth } from '../../../auth/presentation/context/AuthContext'

interface AdminUserSummary {
  id: number
  name: string
  email: string
  league_id: number | null
  league_name: string | null
  first_login_at: string | null
  last_seen_at: string | null
  last_section: string | null
  last_event_name: string | null
  events_count: number
  errors_count: number
  onboardings_completed: string[]
  last_onboarding_step: {
    section: string | null
    metadata: Record<string, unknown> | null
    at: string | null
  } | null
}

interface AdminTimelineEvent {
  id: number
  user_id: number | null
  user_name: string | null
  user_email: string | null
  league_id: number | null
  league_name: string | null
  session_id: string | null
  event_name: string
  section: string | null
  metadata: Record<string, unknown> | null
  device: string | null
  created_at: string | null
}

const EVENT_COLORS: Record<string, string> = {
  first_login: 'bg-[#c7ff00]/15 text-[#c7ff00] border-[#c7ff00]/30',
  login_success: 'bg-[#00E599]/15 text-[#00E599] border-[#00E599]/30',
  login_failed: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  api_error: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  score_saved: 'bg-[#00E599]/15 text-[#00E599] border-[#00E599]/30',
  score_edited: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  onboarding_completed: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
}

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString('es-MX', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  } catch {
    return iso
  }
}

export const AdminActivityPage: React.FC = () => {
  const { session } = useAuth()
  const [users, setUsers] = useState<AdminUserSummary[]>([])
  const [timeline, setTimeline] = useState<AdminTimelineEvent[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [selectedEvent, setSelectedEvent] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    if (!session?.token) return
    setIsLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (selectedUserId) params.set('user_id', selectedUserId)
      if (selectedEvent) params.set('event_name', selectedEvent)
      params.set('limit', '150')

      const res = await fetch(`${ENV.API_BASE_URL}/admin/activity?${params.toString()}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
      })

      if (res.status === 403) {
        setError('Acceso restringido: esta vista es solo para la cuenta admin.')
        setUsers([])
        setTimeline([])
        return
      }

      if (!res.ok) {
        throw new Error(`Error ${res.status}`)
      }

      const json = await res.json()
      setUsers(json?.data?.users || [])
      setTimeline(json?.data?.timeline || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar la actividad.')
    } finally {
      setIsLoading(false)
    }
  }, [session?.token, selectedUserId, selectedEvent])

  useEffect(() => {
    loadData()
  }, [loadData])

  return (
    <div className="min-h-screen bg-[#080D14] text-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-[#c7ff00] font-bold">
              // ADMIN · SOPORTE DEL PILOTO
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5 mt-1">
              <Activity className="w-6 h-6 text-[#00E599]" />
              <span>Actividad de Usuarios</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0F1722] border border-[#1E2E42] hover:border-[#00E599]/50 text-xs font-bold text-white cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-200 text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Resumen por usuario / liga */}
        {users.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u) => (
              <div
                key={u.id}
                onClick={() => setSelectedUserId((prev) => (prev === String(u.id) ? '' : String(u.id)))}
                className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-3 ${
                  selectedUserId === String(u.id)
                    ? 'bg-[#122032] border-[#00E599]/60'
                    : 'bg-[#0F1722] border-[#1E2E42] hover:border-[#2E4663]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                      <span className="truncate">{u.name}</span>
                    </p>
                    <p className="text-[11px] text-gray-400 truncate">{u.league_name || 'Sin liga'}</p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-gray-300 shrink-0">
                    {u.events_count} eventos
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-gray-500 block">Primer login</span>
                    <span className="text-gray-200 font-mono">{formatDate(u.first_login_at)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Última vez</span>
                    <span className="text-gray-200 font-mono">{formatDate(u.last_seen_at)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Última pantalla</span>
                    <span className="text-[#c7ff00] font-mono">{u.last_section || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Errores</span>
                    <span className={u.errors_count > 0 ? 'text-rose-400 font-bold' : 'text-gray-300'}>
                      {u.errors_count}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#1E2E42] flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#00E599]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {u.onboardings_completed.length} guías completadas
                  </span>
                  {u.errors_count > 0 && (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filtros de línea de tiempo */}
        {!error && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-[#0F1722] border border-[#1E2E42] text-white"
            >
              <option value="">Todos los usuarios</option>
              {users.map((u) => (
                <option key={u.id} value={String(u.id)}>
                  {u.name} ({u.league_name || 'Sin liga'})
                </option>
              ))}
            </select>

            <input
              type="text"
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              placeholder="Filtrar evento (ej. score_saved)"
              className="px-3 py-2 rounded-xl text-xs bg-[#0F1722] border border-[#1E2E42] text-white placeholder:text-gray-500"
            />
          </div>
        )}

        {/* Línea de tiempo cronológica */}
        {!error && (
          <div className="rounded-2xl border border-[#1E2E42] bg-[#0F1722] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#1E2E42] flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#c7ff00]" />
                Línea de tiempo ({timeline.length})
              </h2>
            </div>

            {timeline.length === 0 ? (
              <p className="p-8 text-center text-xs text-gray-400">
                Aún no hay eventos registrados con estos filtros.
              </p>
            ) : (
              <div className="divide-y divide-[#1A283A] max-h-[600px] overflow-y-auto">
                {timeline.map((ev) => (
                  <div key={ev.id} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded-lg border font-mono font-bold text-[11px] ${
                          EVENT_COLORS[ev.event_name] || 'bg-white/5 text-gray-200 border-white/10'
                        }`}
                      >
                        {ev.event_name}
                      </span>
                      <span className="font-semibold text-white">{ev.user_name || 'Anónimo'}</span>
                      {ev.section && (
                        <span className="text-gray-400 font-mono">· {ev.section}</span>
                      )}
                      {ev.device && (
                        <span className="text-[11px] text-gray-500">{ev.device}</span>
                      )}
                      {ev.metadata && Object.keys(ev.metadata).length > 0 && (
                        <span className="text-[10px] font-mono text-gray-400 bg-black/30 px-2 py-0.5 rounded truncate max-w-[320px]">
                          {JSON.stringify(ev.metadata)}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-gray-400 shrink-0">
                      {formatDate(ev.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminActivityPage
