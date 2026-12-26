import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Lock, AlertCircle, ArrowRight } from 'lucide-react'
import { Input } from '../../../../shared/ui/Input'
import { Button } from '../../../../shared/ui/Button'
import { useAuth } from '../context/AuthContext'
import { AuthSession } from '../../domain/entities/AuthSession'

interface LoginFormProps {
  onLoginSuccess?: (session: AuthSession) => void
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate()
  const { login, isLoading, error, clearError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()

    const session = await login({ email, password })
    if (session) {
      onLoginSuccess?.(session)
      navigate('/dashboard')
    }
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{error}</div>
          </div>
        )}

        <div className="space-y-4">
          <Input
            label="Usuario o Correo"
            type="text"
            placeholder="usuario o tu@correo.com"
            icon={User}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            autoComplete="username"
          />

          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            icon={Lock}
            isPassword
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            autoComplete="current-password"
          />
        </div>

        <div className="flex items-center justify-start pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-gray-300 hover:text-white transition-colors">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded bg-[#111A24] border-[#223347] text-[#00E599] focus:ring-[#00E599]/30 focus:ring-offset-0 transition"
            />
            <span>Recordar sesión</span>
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full mt-2"
          isLoading={isLoading}
          icon={ArrowRight}
          iconPosition="right"
        >
          Iniciar Sesión
        </Button>
      </form>
    </div>
  )
}
