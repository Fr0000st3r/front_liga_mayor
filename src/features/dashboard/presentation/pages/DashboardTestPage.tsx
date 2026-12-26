import React from 'react'
import { Trophy, LogOut, User as UserIcon, Shield, Sparkles, Calendar, Layers } from 'lucide-react'
import { useAuth } from '../../../auth/presentation/context/AuthContext'
import { Button } from '../../../../shared/ui/Button'

export const DashboardTestPage: React.FC = () => {
  const { user, logout } = useAuth()

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.name || 'Organizador'

  const initials =
    user?.firstName && user?.lastName
      ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
      : (user?.name?.slice(0, 2) || 'LM').toUpperCase()

  return (
    <div className="min-h-screen w-full bg-[#080D14] text-gray-100 flex flex-col font-sans selection:bg-[#00E599] selection:text-black">
      {/* Background ambient lighting */}
      <div className="fixed top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#00E599]/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-[#0EA5E9]/10 rounded-full blur-[180px] pointer-events-none" />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 w-full px-4 sm:px-8 py-3.5 border-b border-[#162232] bg-[#080D14]/85 backdrop-blur-md flex items-center justify-between">
        {/* Brand & Categories */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00E599] to-[#059669] flex items-center justify-center shadow-lg shadow-[#00E599]/20 text-[#051911]">
              <Trophy className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-white text-base">
                  LIGA MAYOR <span className="text-[#00E599]">MX</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00E599]/15 border border-[#00E599]/30 text-[10px] font-bold text-[#00E599] tracking-wider uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E599] animate-pulse" />
                  Live Data (Test)
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-medium">Panel de Administración de Prueba</p>
            </div>
          </div>

          {/* Navigation Pills */}
          <nav className="hidden md:flex items-center gap-2 pl-4 border-l border-[#192738]">
            <button className="px-3.5 py-1.5 rounded-full bg-[#00E599] text-[#051911] text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#00e599]/20 transition">
              <span>Liga Principal</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#051911]" />
            </button>
            <button className="px-3.5 py-1.5 rounded-full bg-[#111A24] hover:bg-[#162332] border border-[#1E2E40] text-gray-400 hover:text-gray-200 text-xs font-medium transition">
              <span>Sub-20</span>
            </button>
            <button className="px-3.5 py-1.5 rounded-full bg-[#111A24] hover:bg-[#162332] border border-[#1E2E40] text-gray-400 hover:text-gray-200 text-xs font-medium transition">
              <span>Femenil</span>
            </button>
            <button className="px-3.5 py-1.5 rounded-full bg-[#111A24] hover:bg-[#162332] border border-[#1E2E40] text-gray-400 hover:text-gray-200 text-xs font-medium transition">
              <span>Copa Regional</span>
            </button>
          </nav>
        </div>

        {/* User Profile & Logout */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-2xl bg-[#0F1722] border border-[#1E2E42]">
            <div className="w-8 h-8 rounded-xl bg-[#00E599]/20 border border-[#00E599]/40 text-[#00E599] font-bold text-xs flex items-center justify-center">
              {initials}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-white leading-tight">{displayName}</div>
              <div className="text-[10px] text-gray-400">@{user?.name || 'usuario'}</div>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={logout}
            icon={LogOut}
            iconPosition="right"
            className="text-xs hover:border-rose-500/50 hover:text-rose-400"
          >
            <span className="hidden sm:inline">Cerrar Sesión</span>
          </Button>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8 z-10">
        {/* Welcome Hero Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0F1722]/95 via-[#121E2D]/95 to-[#0F1722]/95 border border-[#1F3045] shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E599] to-transparent opacity-80" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00E599]/10 border border-[#00E599]/25 text-[#00E599] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Panel de Control (Test)</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                ¡Bienvenido de vuelta,{' '}
                <span className="text-[#00E599]">{displayName}</span>!
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 max-w-xl">
                Has ingresado con éxito al sistema de gestión de <span className="text-white font-medium">Liga Mayor MX</span>. Desde aquí podrás administrar tus torneos, cédulas y estadísticas.
              </p>
            </div>

            {/* Quick Status Pill */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#080D14]/80 border border-[#1E2E42] w-max">
              <div className="w-3 h-3 rounded-full bg-[#00E599] animate-ping" />
              <div className="text-xs">
                <div className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Estado de Sesión</div>
                <div className="text-[#00E599] font-semibold">Autenticado y Activo</div>
              </div>
            </div>
          </div>
        </div>

        {/* User Profile Card (Base Presentation) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-[#0F1722]/90 border border-[#1E2E42] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#00E599]/15 text-[#00E599] flex items-center justify-center">
                <UserIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Datos de la Cuenta</h3>
                <p className="text-xs text-gray-400">Información del organizador</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 text-xs border-t border-[#1A283A]">
              <div className="flex justify-between py-1 border-b border-[#14202E]">
                <span className="text-gray-400">Nombre de Usuario:</span>
                <span className="font-semibold text-white">@{user?.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#14202E]">
                <span className="text-gray-400">Nombre Responsable:</span>
                <span className="font-semibold text-white">{displayName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#14202E]">
                <span className="text-gray-400">Correo Electrónico:</span>
                <span className="font-semibold text-white">{user?.email}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-400">Estado:</span>
                <span className="inline-flex items-center gap-1 text-[#00E599] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E599]" />
                  {user?.isActive ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[#0F1722]/90 border border-[#1E2E42] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#38BDF8]/15 text-[#38BDF8] flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Rol y Permisos</h3>
                <p className="text-xs text-gray-400">Nivel de administración</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 text-xs border-t border-[#1A283A]">
              <div className="flex justify-between py-1 border-b border-[#14202E]">
                <span className="text-gray-400">Rol:</span>
                <span className="font-semibold text-[#00E599]">Organizador General</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#14202E]">
                <span className="text-gray-400">Acceso a Cédulas:</span>
                <span className="font-semibold text-white">Habilitado</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#14202E]">
                <span className="text-gray-400">Edición de Torneos:</span>
                <span className="font-semibold text-white">Ilimitado</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[#0F1722]/90 border border-[#1E2E42] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B] flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Temporada Activa</h3>
                <p className="text-xs text-gray-400">Período de competencia</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 text-xs border-t border-[#1A283A]">
              <div className="flex justify-between py-1 border-b border-[#14202E]">
                <span className="text-gray-400">Temporada:</span>
                <span className="font-semibold text-white">2026 Apertura</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#14202E]">
                <span className="text-gray-400">Fase:</span>
                <span className="font-semibold text-[#00E599]">Jornada Regular</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-400">Sistema:</span>
                <span className="font-semibold text-white">Liga Mayor MX Core</span>
              </div>
            </div>
          </div>
        </div>

        {/* Placeholder */}
        <div className="p-8 rounded-3xl bg-[#0B121C]/60 border border-dashed border-[#1E2E42] text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#14202E] text-gray-400 flex items-center justify-center mx-auto">
            <Layers className="w-6 h-6 text-[#00E599]" />
          </div>
          <h3 className="text-base font-bold text-white">Área de Módulos del Torneo</h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Vista de respaldo para pruebas.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full px-6 py-3.5 border-t border-[#121B27] text-center text-xs text-gray-400 flex flex-col sm:flex-row items-center justify-between gap-2 z-10 bg-[#080D14]/80">
        <div>© 2026 Liga Mayor MX. Todos los derechos reservados.</div>
        <div className="flex items-center gap-4 text-gray-400 text-[11px]">
          <span>Dashboard Test</span>
          <span>•</span>
          <span>Clean Architecture</span>
        </div>
      </footer>
    </div>
  )
}
