import React from 'react'
import { Trophy, Shield, Users, Award } from 'lucide-react'
import { RegisterForm } from '../components/RegisterForm'

export const RegisterPage: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-[#080D14] text-gray-100 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-[#00E599] selection:text-black">
      {/* Background ambient lighting */}
      <div className="absolute top-[-10%] right-[-10%] w-[550px] h-[550px] bg-[#00E599]/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#0EA5E9]/10 rounded-full blur-[160px] pointer-events-none" />

      {/* Top Bar / Navigation Branding */}
      <header className="w-full px-6 py-4 flex items-center justify-between z-10 border-b border-[#14202E]/80 backdrop-blur-md bg-[#080D14]/70">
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
                Registro Oficial
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-medium">Crea tu cuenta de organizador o delegado</p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-8 z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Showcase (Desktop only) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-center space-y-6 pr-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121E2C] border border-[#21354A] text-xs text-gray-300 w-max">
              <Shield className="w-3.5 h-3.5 text-[#00E599]" />
              <span className="font-semibold text-white">Alta de Organizadores</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight text-white">
                Comienza a gestionar tus <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00E599] to-[#38BDF8]">torneos de fútbol</span> hoy mismo.
              </h1>
              <p className="text-gray-400 text-sm leading-relaxed">
                Crea tu cuenta para registrar equipos, armar roles de juego, programar partidos y transmitir estadísticas en vivo.
              </p>
            </div>

            {/* Feature Cards */}
            <div className="space-y-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-[#0F1722]/80 border border-[#1F2F42] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#00E599]/15 text-[#00E599] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Gestión de Equipos y Jugadores</h4>
                  <p className="text-[11px] text-gray-400">Registra plantillas, números de dorsal y fotos de jugadores.</p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#0F1722]/80 border border-[#1F2F42] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#38BDF8]/15 text-[#38BDF8] flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Tablas y Liguillas Automáticas</h4>
                  <p className="text-[11px] text-gray-400">Puntos, diferencia de goles y llaves de eliminación directa.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Register Card */}
          <div className="w-full lg:col-span-7 flex justify-center">
            <div className="w-full max-w-lg bg-[#0F1722]/95 border border-[#1E2E42] rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative">
              {/* Top Accent Line */}
              <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-[#00E599] to-transparent opacity-80" />

              <div className="mb-5 text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00E599]/10 border border-[#00E599]/25 text-[#00E599] text-xs font-semibold mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E599]" />
                  Nueva Cuenta
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  Registrar Organizador
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Completa tus datos para crear la cuenta de administración.
                </p>
              </div>

              {/* Register Form */}
              <RegisterForm />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full px-6 py-3.5 border-t border-[#121B27] text-left text-xs text-gray-400 flex items-center justify-start z-10 bg-[#080D14]/80">
        <span>© 2026 Liga Mayor MX.</span>
      </footer>
    </div>
  )
}
