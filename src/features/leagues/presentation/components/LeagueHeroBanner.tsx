import React, { useEffect, useState } from 'react'
import { Settings, ChevronDown, ChevronUp } from 'lucide-react'
import { useAuth } from '../../../auth/presentation/context/AuthContext'
import { useTournaments } from '../../../tournaments/application/hooks/useTournaments'
import { useVenues } from '../../../venues/application/hooks/useVenues'

interface LeagueHeroBannerProps {
  leagueId?: number
  leagueTitle?: string
  slug?: string
  isLoading?: boolean
  onOpenSettings?: () => void
}

// Custom Stadium SVG Icon matching the cyber-sports look
const StadiumIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 2C6.48 2 2 3.79 2 6v12c0 2.21 4.48 4 10 4s10-1.79 10-4V6c0-2.21-4.48-4-10-4zm0 2c4.42 0 8 1.34 8 2.5S16.42 9 12 9 4 7.66 4 6.5 7.58 4 12 4zm8 14c0 1.16-3.58 2.5-8 2.5s-8-1.34-8-2.5V8.2c1.78 1.12 4.7 1.8 8 1.8s6.22-.68 8-1.8V18z"
      opacity="0.9"
    />
    <path d="M7 11h2v5H7zm4 0h2v5h-2zm4 0h2v5h-2z" opacity="0.6" />
  </svg>
)

export const LeagueHeroBanner: React.FC<LeagueHeroBannerProps> = ({
  leagueId,
  leagueTitle,
  slug,
  isLoading,
  onOpenSettings,
}) => {
  const { user } = useAuth()
  const { tournaments } = useTournaments(leagueId)
  const { venues } = useVenues(leagueId)

  const seenStorageKey = `lm_hero_banner_seen_${user?.id ?? 'default'}`

  const [isSlim, setIsSlim] = useState<boolean>(() => {
    try {
      return localStorage.getItem(seenStorageKey) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      if (localStorage.getItem(seenStorageKey) !== '1') {
        localStorage.setItem(seenStorageKey, '1')
      }
    } catch {
      // Ignorar errores de almacenamiento (modo privado / cuota)
    }
  }, [seenStorageKey])

  const activeTournamentsCount = tournaments.filter(
    (t) => t.isActive !== false && t.status !== 'cancelled'
  ).length

  const displayTitle = isLoading
    ? 'CARGANDO LIGA...'
    : leagueTitle
    ? leagueTitle.toUpperCase()
    : 'COPA ÉLITE INTERNACIONAL'

  return (
    <section
      className={`relative w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-[#080D14] border border-[#1E2E42] shadow-2xl flex flex-col justify-between transition-all duration-300 ${
        isSlim
          ? 'px-5 py-3.5 sm:px-7 sm:py-4'
          : 'min-h-[250px] sm:min-h-[300px] lg:min-h-[340px] p-6 sm:p-10 lg:p-12'
      }`}
    >
      {/* Fotografía nocturna del campo - Amplia, visible y sin elementos que la obstruyan */}
      <div
        className={`absolute inset-0 bg-cover bg-center sm:bg-right-center mix-blend-screen pointer-events-none transition-opacity duration-700 ${
          isSlim ? 'opacity-45 sm:opacity-55' : 'opacity-65 sm:opacity-75'
        }`}
        style={{
          backgroundImage: `url('/img_test_tournament.png')`,
        }}
      />

      {/* Gradientes y Viñetas de Contraste para legibilidad perfecta */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#080D14] via-[#080D14]/80 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#080D14]/90 via-transparent to-[#080D14]/30 pointer-events-none" />
      <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-[#00E599]/70 to-transparent opacity-80" />
      <div className="absolute -left-20 -top-20 w-96 h-96 bg-[#00E599]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Controles en la esquina superior derecha: Toggle Slim/Extendido + Ajustes */}
      <div
        className={`flex items-center gap-2 z-20 ${
          isSlim
            ? 'absolute top-1/2 -translate-y-1/2 right-4 sm:right-6'
            : 'absolute top-4 right-4 sm:top-6 sm:right-6'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsSlim((prev) => !prev)}
          title={isSlim ? 'Extender banner' : 'Minificar banner'}
          aria-label={isSlim ? 'Extender banner' : 'Minificar banner'}
          aria-expanded={!isSlim}
          className="p-2 sm:p-2.5 bg-[#0E1520]/80 hover:bg-[#1A2636] text-gray-300 hover:text-[#c7ff00] rounded-xl border border-[#21354A] hover:border-[#c7ff00]/50 transition-all shadow-lg backdrop-blur-md cursor-pointer"
        >
          {isSlim ? <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5" /> : <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5" />}
        </button>

        {onOpenSettings && (
          <button
            type="button"
            data-tour="league-settings-btn"
            onClick={onOpenSettings}
            title="Ajustes de la liga"
            className="p-2 sm:p-2.5 bg-[#0E1520]/80 hover:bg-[#1A2636] text-gray-300 hover:text-[#00E599] rounded-xl border border-[#21354A] hover:border-[#00E599]/50 transition-all shadow-lg backdrop-blur-md group cursor-pointer"
          >
            <Settings className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-45 transition-transform duration-300" />
          </button>
        )}
      </div>

      {isSlim ? (
        /* Versión Slim: Compacta para visitas posteriores */
        <div className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-1.5 pr-24 sm:pr-28">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-heading font-black text-xl sm:text-2xl lg:text-3xl uppercase text-white tracking-tight leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
              {displayTitle}
            </h1>
            <span className="font-heading font-black text-lg sm:text-xl lg:text-2xl text-[#C3F400] tracking-widest italic drop-shadow-[0_0_12px_rgba(195,244,0,0.35)]">
              2026
            </span>
          </div>

          {activeTournamentsCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 bg-[#C3F400] px-2.5 py-0.5 rounded-sm text-[#161E00] font-mono text-[10px] uppercase tracking-wider font-extrabold shadow-[0_0_10px_rgba(195,244,0,0.35)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#161E00] animate-ping" />
              {activeTournamentsCount === 1 ? 'TORNEO EN PROCESO' : 'TORNEOS EN PROCESO'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 bg-[#38BDF8]/15 border border-[#38BDF8]/30 px-2.5 py-0.5 rounded-sm text-[#38BDF8] font-mono text-[10px] uppercase tracking-wider font-bold">
              LIGA REGISTRADA
            </span>
          )}

          <span className="hidden lg:inline text-gray-400 font-mono text-[11px] tracking-widest uppercase">
            // CENTRO DE CONTROL TÁCTICO {slug ? slug.replace(/-/g, ' ').toUpperCase() : 'FIFA 2026'}
          </span>
        </div>
      ) : (
        <>
          {/* Información Superior: Badge de Estado y Subtítulo Táctico */}
          <div className="relative z-10 flex items-center gap-3 flex-wrap pr-24 sm:pr-28">
            {activeTournamentsCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 bg-[#C3F400] px-3 py-1 rounded-sm text-[#161E00] font-mono text-[11px] uppercase tracking-wider font-extrabold shadow-[0_0_14px_rgba(195,244,0,0.4)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#161E00] animate-ping" />
                {activeTournamentsCount === 1 ? 'TORNEO EN PROCESO' : 'TORNEOS EN PROCESO'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-[#38BDF8]/15 border border-[#38BDF8]/30 px-3 py-1 rounded-sm text-[#38BDF8] font-mono text-[11px] uppercase tracking-wider font-bold">
                LIGA REGISTRADA
              </span>
            )}
            <span className="text-gray-400 font-mono text-xs tracking-widest uppercase">
              // CENTRO DE CONTROL TÁCTICO {slug ? slug.replace(/-/g, ' ').toUpperCase() : 'FIFA 2026'}
            </span>
          </div>

          {/* Centro Principal: Nombre de la Liga con Máxima Relevancia Visual y Tipografía Impactante */}
          <div className="relative z-10 my-4 sm:my-6 space-y-2">
            <div className="flex flex-wrap items-baseline gap-3 sm:gap-4">
              <h1 className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl xl:text-7xl uppercase text-white tracking-tight leading-none drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
                {displayTitle}
              </h1>
              <span className="font-heading font-black text-2xl sm:text-4xl lg:text-5xl text-[#C3F400] tracking-widest italic drop-shadow-[0_0_18px_rgba(195,244,0,0.4)]">
                2026
              </span>
            </div>
            <p className="text-gray-300 text-xs sm:text-sm font-sans max-w-xl leading-relaxed drop-shadow-sm">
              Panel oficial de administración de competencia, clubes y fixtures de la temporada.
            </p>
          </div>
        </>
      )}

      {/* Parte Inferior: Sedes deshabilitadas temporalmente para el lanzamiento demo */}
      {false && (
        <div className="relative z-10 pt-2">
          {venues.length > 0 ? (
            <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-300 font-sans flex-wrap">
              {venues.map((venue, idx) => (
                <React.Fragment key={venue.id || idx}>
                  {idx > 0 && <span className="text-gray-600 font-bold">•</span>}
                  {venue.locationUrl ? (
                    <a
                      href={venue.locationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0F1722]/85 border border-[#21354A] text-gray-200 hover:text-[#00E599] transition-colors group backdrop-blur-sm shadow-md"
                      title="Ver ubicación en el mapa"
                    >
                      <StadiumIcon className="w-4 h-4 text-[#03F59B] group-hover:scale-110 transition-transform" />
                      <span className="font-mono text-xs">{venue.address}</span>
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0F1722]/85 border border-[#21354A] text-gray-200 backdrop-blur-sm shadow-md">
                      <StadiumIcon className="w-4 h-4 text-[#03F59B]" />
                      <span className="font-mono text-xs">{venue.address}</span>
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <div className="text-[11px] font-mono text-gray-500 uppercase tracking-wider">
              Sede Central • Liga Mayor MX
            </div>
          )}
        </div>
      )}
    </section>
  )
}
