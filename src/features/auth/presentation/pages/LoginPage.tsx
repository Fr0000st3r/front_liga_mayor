import React from 'react'
import { Trophy } from 'lucide-react'
import { LoginForm } from '../components/LoginForm'
import { StandingsBumpChart } from '../components/StandingsBumpChart'

export const LoginPage: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-[#080D14] text-gray-100 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-[#00E599] selection:text-black">
      {/* Background ambient neon lighting effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#00E599]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-[#0EA5E9]/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-[40%] right-[20%] w-[400px] h-[400px] bg-[#10B981]/5 rounded-full blur-[120px] pointer-events-none" />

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
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E599] animate-pulse" />
                Live Data
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-medium">Plataforma de Torneos de Fútbol</p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-8 z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Tournament Showcase (Desktop only showcase) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-6 pr-4">
            <div className="space-y-3">
              <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-tight text-white">
                Control total de tus <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00E599] to-[#38BDF8]">torneos</span> y estadísticas.
              </h1>
              <p className="text-gray-400 text-sm leading-relaxed max-w-md">
                Administra equipos, cédulas arbitrales, tablas de posiciones, líderes de goleo y marcadores en tiempo real.
              </p>
            </div>

            {/* Animated Standings Bump Chart */}
            <StandingsBumpChart />
          </div>

          {/* Right Login Card */}
          <div className="w-full lg:col-span-6 flex justify-center">
            <div className="w-full max-w-md bg-[#0F1722]/95 border border-[#1E2E42] rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative">
              {/* Top Accent Line */}
              <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-[#00E599] to-transparent opacity-80" />

              <div className="mb-6 text-left">
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  Iniciar Sesión
                </h2>
              </div>

              {/* Login Form component */}
              <LoginForm />

              {/* Bottom contact link (temporarily hidden) */}
              {/* <div className="mt-6 pt-5 border-t border-[#1A283A] text-center text-xs text-gray-400">
                Contacto:{' '}
                <a
                  href="mailto:code.urrutia@gmail.com"
                  className="text-[#00E599] font-semibold hover:underline"
                >
                  code.urrutia@gmail.com
                </a>
              </div> */}
            </div>
          </div>
        </div>
      </main>

      {/* Footer info */}
      <footer className="w-full px-6 py-3.5 border-t border-[#121B27] text-left text-xs text-gray-400 flex items-center justify-start z-10 bg-[#080D14]/80">
        <span>© 2026 Liga Mayor MX.</span>
      </footer>
    </div>
  )
}
