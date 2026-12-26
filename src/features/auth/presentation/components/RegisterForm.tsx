import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User as UserIcon,
  Mail,
  Lock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  UserCheck,
} from 'lucide-react'
import { Input } from '../../../../shared/ui/Input'
import { Button } from '../../../../shared/ui/Button'
import { useRegister } from '../../application/hooks/useRegister'

export const RegisterForm: React.FC = () => {
  const navigate = useNavigate()
  const { register, isLoading, error, clearError, registeredUser } = useRegister()

  const [formData, setFormData] = useState({
    name: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    passwordConfirmation: '',
  })

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()

    await register({
      name: formData.name,
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      password: formData.password,
      passwordConfirmation: formData.passwordConfirmation,
    })
  }

  return (
    <div className="w-full">
      {registeredUser ? (
        <div className="p-6 rounded-2xl bg-[#00E599]/10 border border-[#00E599]/30 text-center space-y-4 animate-fadeIn">
          <div className="w-12 h-12 rounded-full bg-[#00E599]/20 text-[#00E599] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">¡Registro completado con éxito!</h3>
            <p className="text-sm text-gray-300 mt-1">
              Tu cuenta <span className="text-[#00E599] font-semibold">@{registeredUser.name}</span> ha sido creada.
            </p>
            <p className="text-xs text-gray-400 mt-1">Ya puedes ingresar con tu correo y contraseña.</p>
          </div>
          <div className="pt-2">
            <Button
              type="button"
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => navigate('/login')}
              icon={ArrowRight}
              iconPosition="right"
            >
              Ir a Iniciar Sesión
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">{error}</div>
            </div>
          )}

          <div className="space-y-3.5">
            <Input
              label="Nombre de Usuario / Identificador"
              placeholder="ej. equipofuerte"
              icon={UserIcon}
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              disabled={isLoading}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Nombre(s)"
                placeholder="Carlos"
                icon={UserCheck}
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                disabled={isLoading}
                required
              />
              <Input
                label="Apellido(s)"
                placeholder="Urrutia"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <Input
              label="Correo Electrónico"
              type="email"
              placeholder="contacto@equipo.com"
              icon={Mail}
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              disabled={isLoading}
              required
              autoComplete="email"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Contraseña"
                type="password"
                placeholder="Mínimo 8 caracteres"
                icon={Lock}
                isPassword
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                disabled={isLoading}
                required
                autoComplete="new-password"
              />

              <Input
                label="Confirmar Contraseña"
                type="password"
                placeholder="Repite la contraseña"
                icon={ShieldCheck}
                isPassword
                value={formData.passwordConfirmation}
                onChange={(e) => handleChange('passwordConfirmation', e.target.value)}
                disabled={isLoading}
                required
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
              icon={ArrowRight}
              iconPosition="right"
            >
              Crear Cuenta
            </Button>
          </div>

          <div className="pt-2 text-center text-xs text-gray-400">
            ¿Ya tienes una cuenta registrada?{' '}
            <Link to="/login" className="text-[#00E599] font-semibold hover:underline">
              Inicia sesión aquí
            </Link>
          </div>
        </form>
      )}
    </div>
  )
}
