import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import QRCode from 'qrcode'
import { X, Printer } from 'lucide-react'
import { Player } from '../../domain/entities/Player'
import { Team } from '../../../teams/domain/entities/Team'
import { getLocalTeamLogoPath } from '../../../../shared/ui/TeamLogo'
import { extractLogoColor } from '../utils/extractLogoColor'

const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const clean = hex.replace('#', '')
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16)
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }
}

const shadeHex = (hex: string, factor: number): string => {
  const { r, g, b } = hexToRgb(hex)
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
  const toHex = (v: number) => v.toString(16).padStart(2, '0')
  return `#${toHex(clamp(r * factor))}${toHex(clamp(g * factor))}${toHex(clamp(b * factor))}`
}

const hexWithAlpha = (hex: string, alpha: number): string => {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const getContrastText = (hex: string): string => {
  const { r, g, b } = hexToRgb(hex)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6 ? '#111111' : '#ffffff'
}

const getRegistroLogoPath = (teamId?: number, name?: string): string | null => {
  if (!teamId || !name || !name.trim()) return null
  const paddedId = String(teamId).padStart(3, '0')
  const normalizedName = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')

  return normalizedName ? `/registros/logos_registros/${paddedId}_${normalizedName}.png` : null
}

interface PlayerCredentialModalProps {
  isOpen: boolean
  onClose: () => void
  players: Player[]
  team: Team
  leagueName?: string
  tournamentName?: string
}

export const PlayerCredentialModal: React.FC<PlayerCredentialModalProps> = ({
  isOpen,
  onClose,
  players,
  team,
  leagueName = 'Central de Aficionados',
  tournamentName = 'Torneo Oficial',
}) => {
  const [qrMap, setQrMap] = useState<Record<number, string>>({})
  const [teamColor, setTeamColor] = useState<string>('#e50916')

  const registroLogoPath = getRegistroLogoPath(team.id, team.name)
  const localLogoPath = getLocalTeamLogoPath(team.id, team.name)
  const remoteLogoUrl = team.logoVariants?.['512'] || team.logoUrl || null
  const primaryCrestUrl = remoteLogoUrl || registroLogoPath || localLogoPath || ''

  useEffect(() => {
    if (!isOpen) return
    if (team.dominantColor) {
      setTeamColor(team.dominantColor)
      return
    }
    let cancelled = false
    const detectColor = async () => {
      let color = remoteLogoUrl ? await extractLogoColor(remoteLogoUrl, '') : ''
      if (!color && registroLogoPath) {
        color = await extractLogoColor(registroLogoPath, '')
      }
      if (!color && localLogoPath) {
        color = await extractLogoColor(localLogoPath, '#e50916')
      }
      if (!cancelled) {
        setTeamColor(color || '#e50916')
      }
    }
    detectColor()
    return () => {
      cancelled = true
    }
  }, [isOpen, team.dominantColor, remoteLogoUrl, registroLogoPath, localLogoPath])

  const cardThemeStyle = {
    '--cred-accent': teamColor,
    '--cred-accent-dark': shadeHex(teamColor, 0.72),
    '--cred-accent-deep': shadeHex(teamColor, 0.55),
    '--cred-accent-glow': hexWithAlpha(teamColor, 0.22),
    '--cred-accent-text': getContrastText(teamColor),
  } as React.CSSProperties

  useEffect(() => {
    if (!isOpen || players.length === 0) return

    let cancelled = false
    const generateQRs = async () => {
      const entries = await Promise.all(
        players.map(async (p) => {
          const url = `${window.location.origin}/equipos/${team.id}?jugador=${p.id}`
          const dataUrl = await QRCode.toDataURL(url, {
            width: 180,
            margin: 1,
            color: { dark: '#101014', light: '#ffffff' },
          })
          return [p.id, dataUrl] as const
        })
      )
      if (!cancelled) {
        setQrMap(Object.fromEntries(entries))
      }
    }

    generateQRs()
    return () => {
      cancelled = true
    }
  }, [isOpen, players, team.id])

  if (!isOpen) return null

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    const [y, m, d] = dateStr.split('-')
    if (!y || !m || !d) return dateStr
    return `${d}·${m}·${y}`
  }

  const teamInitials =
    team.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'LM'
  const currentYear = new Date().getFullYear()

  const handlePrint = () => {
    const printArea = document.getElementById('cred-print-area')
    if (!printArea) return

    const iframe = document.createElement('iframe')
    iframe.style.position = 'fixed'
    iframe.style.right = '0'
    iframe.style.bottom = '0'
    iframe.style.width = '0'
    iframe.style.height = '0'
    iframe.style.border = '0'
    document.body.appendChild(iframe)

    const doc = iframe.contentWindow?.document
    if (!doc) return

    const styleEl = document.getElementById('cred-styles')
    doc.open()
    doc.write(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Credenciales · ${team.name}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #fff; font-family: Arial, Helvetica, sans-serif; }
    ${styleEl?.innerHTML || ''}
  </style>
</head>
<body>
  ${printArea.innerHTML}
</body>
</html>`)
    doc.close()

    iframe.contentWindow?.focus()
    setTimeout(() => {
      iframe.contentWindow?.print()
      setTimeout(() => document.body.removeChild(iframe), 1000)
    }, 250)
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <style id="cred-styles">{`
        .cred-sheet {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 24px;
          max-width: 1000px;
          margin: auto;
        }
        @media screen {
          .cred-sheet {
            transform: scale(1.25);
            transform-origin: top center;
            margin-bottom: 60px;
          }
        }
        .cred-card {
          width: 85.6mm;
          height: 54mm;
          position: relative;
          overflow: hidden;
          border-radius: 3.2mm;
          background: linear-gradient(135deg, #17181d 0%, #090a0d 65%, #1b1c22 100%);
          box-shadow: 0 12px 32px #0003;
          isolation: isolate;
          flex: none;
          color: #fff;
          font-family: Arial, Helvetica, sans-serif;
        }
        .cred-card:before {
          content: "";
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(132deg, transparent 0 8px, #ffffff08 8.4px 8.8px),
            radial-gradient(ellipse at 100% 0%, var(--cred-accent-glow, #e509162e), transparent 56%);
          z-index: -1;
        }
        .cred-card:after {
          content: "";
          position: absolute;
          inset: 1.2mm;
          border: 1px solid #ffffff35;
          border-radius: 2.4mm;
          pointer-events: none;
        }
        .cred-front-top {
          height: 12mm;
          display: flex;
          align-items: center;
          padding: 2.8mm 5mm 1mm;
          gap: 2.8mm;
          border-bottom: 1px solid #ffffff24;
          background: linear-gradient(90deg, #0b0b0d, #202126);
        }
        .cred-crest {
          width: 8.5mm;
          height: 8.5mm;
          object-fit: contain;
          filter: drop-shadow(0 1px 2px #000);
          flex-shrink: 0;
        }
        .cred-team {
          font-size: 11pt;
          font-weight: 900;
          letter-spacing: .11em;
          line-height: 1;
          text-transform: uppercase;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 48mm;
        }
        .cred-league {
          font-size: 5.1pt;
          color: #c5c7cc;
          letter-spacing: .17em;
          margin-top: 1mm;
          text-transform: uppercase;
        }
        .cred-chip {
          margin-left: auto;
          border: 1px solid #ffffff55;
          padding: 1.1mm 1.5mm;
          border-radius: 1mm;
          font-size: 5pt;
          letter-spacing: .12em;
          color: #f4f4f4;
        }
        .cred-front-body {
          display: flex;
          gap: 3mm;
          padding: 3mm 3.5mm 2.5mm;
          height: 34mm;
        }
        .cred-portrait {
          width: 22mm;
          height: 29mm;
          object-fit: cover;
          object-position: center 23%;
          border: 1.1mm solid #f3f3f3;
          outline: 1px solid var(--cred-accent, #d10b17);
          box-shadow: 0 2px 8px #0009;
        }
        .cred-info {
          flex: 1;
          min-width: 0;
          position: relative;
          padding-top: .2mm;
        }
        .cred-eyebrow {
          font-size: 5pt;
          color: var(--cred-accent, #ff555d);
          letter-spacing: .2em;
          font-weight: 700;
          text-transform: uppercase;
        }
        .cred-name {
          font-size: 13pt;
          line-height: .98;
          font-weight: 900;
          letter-spacing: -.035em;
          text-transform: uppercase;
          margin: 1.1mm 0 1.3mm;
          padding-right: 19mm;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .cred-name span {
          display: block;
          color: #d9dce1;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cred-meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.3mm 2mm;
        }
        .cred-field {
          min-width: 0;
        }
        .cred-field small {
          display: block;
          font-size: 4.4pt;
          letter-spacing: .14em;
          color: #9da1a9;
          text-transform: uppercase;
          margin-bottom: .35mm;
        }
        .cred-field b {
          display: block;
          font-size: 6.3pt;
          letter-spacing: .025em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cred-number {
          position: absolute;
          right: 0;
          top: -.3mm;
          width: 18mm;
          text-align: center;
          font-size: 34pt;
          font-weight: 900;
          line-height: .8;
          color: #fff;
          text-shadow: 2px 2px 0 var(--cred-accent, #e50916), -1px -1px 0 #ffffff55;
          opacity: .96;
        }
        .cred-front-foot {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 7mm;
          background: linear-gradient(90deg, var(--cred-accent-dark, #b8000b), var(--cred-accent, #ed111d) 52%, var(--cred-accent-deep, #8e0008));
          color: var(--cred-accent-text, #ffffff);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 4mm;
          font-size: 5.2pt;
          font-weight: 800;
          letter-spacing: .16em;
          text-transform: uppercase;
        }
        .cred-front-foot span:last-child {
          color: var(--cred-accent-text, #ffe3e4);
          opacity: 0.9;
        }
        .cred-back {
          padding: 4mm 4.2mm;
        }
        .cred-back-head {
          display: flex;
          align-items: center;
          gap: 2mm;
        }
        .cred-back-head strong {
          font-size: 8pt;
          letter-spacing: .14em;
          text-transform: uppercase;
        }
        .cred-back-head small {
          display: block;
          font-size: 4.7pt;
          letter-spacing: .18em;
          color: #c1c3c8;
          margin-top: .7mm;
          text-transform: uppercase;
        }
        .cred-back-grid {
          display: flex;
          gap: 3mm;
          margin-top: 3mm;
          align-items: center;
        }
        .cred-qr-wrap {
          width: 21mm;
          height: 21mm;
          padding: 1mm;
          background: #fff;
          border-radius: 1mm;
          flex: none;
        }
        .cred-qr-wrap img {
          width: 100%;
          height: 100%;
          display: block;
        }
        .cred-back-copy {
          flex: 1;
          font-size: 5.1pt;
          line-height: 1.45;
          color: #d5d6da;
        }
        .cred-back-copy b {
          color: #fff;
        }
        .cred-serial {
          font-family: monospace;
          font-size: 7pt;
          letter-spacing: .12em;
          color: #fff;
          margin-top: 1.2mm;
        }
        .cred-signature {
          margin-top: 2mm;
          width: 100%;
          height: 8mm;
          border-bottom: 1px solid #d9dce1;
          position: relative;
        }
        .cred-signature label {
          position: absolute;
          bottom: -2.4mm;
          left: 0;
          background: #111;
          padding-right: 1.5mm;
          color: #c7c9ce;
          font-size: 4.5pt;
          letter-spacing: .12em;
          text-transform: uppercase;
        }
        .cred-admin-note {
          position: absolute;
          right: 4mm;
          bottom: 3.3mm;
          font-size: 4.2pt;
          color: #aeb2ba;
          text-align: right;
          letter-spacing: .08em;
        }
        .cred-micro {
          position: absolute;
          bottom: 1.2mm;
          left: 4mm;
          right: 4mm;
          text-align: center;
          color: #ffffff36;
          font-size: 3.2pt;
          letter-spacing: .23em;
          white-space: nowrap;
          overflow: hidden;
        }
        @media print {
          @page { size: A4; margin: 15mm; }
          .cred-sheet {
            gap: 8mm;
            justify-content: flex-start;
          }
          .cred-card {
            box-shadow: none !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
            break-inside: avoid;
          }
          .cred-crest {
            filter: none !important;
          }
        }
      `}</style>

      <div className="w-full max-w-6xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 print:hidden">
          <div>
            <h3 className="text-lg font-bold text-white">
              Credencial oficial · {team.name}
            </h3>
            <p className="text-xs text-slate-400">
              Frente y reverso · Tamaño CR80 (85.6 × 54 mm) · {players.length}{' '}
              {players.length === 1 ? 'jugador' : 'jugadores'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
            >
              <Printer size={15} />
              Imprimir / Guardar PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div
          id="cred-print-area"
          className="p-6 max-h-[78vh] overflow-y-auto bg-[#e9eaed] print:max-h-none print:overflow-visible print:p-0 print:bg-white"
        >
          <main className="cred-sheet">
            {players.map((player) => {
              const serial = `REG-${team.id}-${String(player.id).padStart(5, '0')}`
              return (
                <React.Fragment key={player.id}>
                  {/* FRENTE */}
                  <section className="cred-card" style={cardThemeStyle} aria-label="Frente de registro">
                    <header className="cred-front-top">
                      <img
                        className="cred-crest"
                        src={primaryCrestUrl}
                        crossOrigin="anonymous"
                        onError={(e) => {
                          const img = e.currentTarget
                          if (localLogoPath && !img.src.endsWith(localLogoPath)) {
                            img.src = localLogoPath
                          }
                        }}
                        alt={`Escudo ${team.name}`}
                      />
                      <div className="min-w-0">
                        <div className="cred-league">{leagueName} · Registro de jugador</div>
                      </div>
                      {/* <div className="cred-chip">JUGADOR</div> */}
                    </header>

                    <div className="cred-front-body">
                      {player.photoUrl ? (
                        <img
                          className="cred-portrait"
                          src={player.photoUrl}
                          alt={`Fotografía de ${player.name} ${player.lastName}`}
                        />
                      ) : (
                        <div className="cred-portrait flex items-center justify-center bg-slate-800 text-slate-300 font-black text-lg">
                          {player.name.charAt(0)}
                          {player.lastName.charAt(0)}
                        </div>
                      )}

                      <div className="cred-info">
                        <div className="cred-name">
                          {player.name} <span>{player.lastName}</span>
                        </div>
                        <div className="cred-meta">
                          <div className="cred-field">
                            <small>Torneo</small>
                            <b>{tournamentName}</b>
                          </div>
                          <div className="cred-field">
                            <small>Nacimiento</small>
                            <b>{formatDate(player.birthDate)}</b>
                          </div>
                          <div className="cred-field">
                            <small>Equipo</small>
                            <b>{team.name}</b>
                          </div>
                          <div className="cred-field">
                            <small>Vigencia</small>
                            <b>Temporada {currentYear}</b>
                          </div>
                        </div>
                        <div className="cred-number">{player.number}</div>
                      </div>
                    </div>

                    <footer className="cred-front-foot">
                      <span>Identificación oficial de liga</span>
                      <span>
                        {teamInitials} · {currentYear}
                      </span>
                    </footer>
                  </section>

                  {/* REVERSO */}
                  <section className="cred-card cred-back" style={cardThemeStyle} aria-label="Reverso de registro">
                    <div className="cred-back-head">
                      <div>
                        <strong>{team.name}</strong>
                        <small>{leagueName} · Verificación</small>
                      </div>
                    </div>

                    <div className="cred-back-grid">
                      <div className="cred-qr-wrap">
                        {qrMap[player.id] && (
                          <img src={qrMap[player.id]} alt="QR de verificación" />
                        )}
                      </div>
                      <div className="cred-back-copy">
                        <b>Uso obligatorio en cancha:</b> Esta credencial acredita al
                        jugador para participar en partidos oficiales. Escanea el QR para
                        consultar la información del equipo.
                        <div className="cred-serial">{serial}</div>
                      </div>
                    </div>

                    <div className="cred-signature">
                      <label>Firma del jugador / delegado</label>
                    </div>
                    <div className="cred-admin-note">Uso exclusivo de liga</div>
                    <div className="cred-micro">
                      {team.name.toUpperCase()} · {leagueName.toUpperCase()} · {serial}
                    </div>
                  </section>
                </React.Fragment>
              )
            })}
          </main>
        </div>
      </div>
    </div>,
    document.body
  )
}
