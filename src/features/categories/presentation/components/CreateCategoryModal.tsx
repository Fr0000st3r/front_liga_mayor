import React, { useState } from 'react'
import { Layers, X, Save, AlertCircle, Sparkles, Loader2 } from 'lucide-react'
import { Category, CreateCategoryData } from '../../domain/entities/Category'
import { Button } from '../../../../shared/ui/Button'
import { Input } from '../../../../shared/ui/Input'
import { Select } from '../../../../shared/ui/Select'

interface CreateCategoryModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (category: Category) => void
  createCategory: (data: CreateCategoryData) => Promise<Category | null>
  isCreating: boolean
}

export const CreateCategoryModal: React.FC<CreateCategoryModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  createCategory,
  isCreating,
}) => {
  const [name, setName] = useState('')
  const [gender, setGender] = useState<'M' | 'F' | 'X'>('M')
  const [minAge, setMinAge] = useState('')
  const [maxAge, setMaxAge] = useState('')
  const [description, setDescription] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  if (!isOpen) return null

  const resetForm = () => {
    setName('')
    setGender('M')
    setMinAge('')
    setMaxAge('')
    setDescription('')
    setErrorMsg(null)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    const trimmedName = name.trim()
    if (!trimmedName || trimmedName.length < 2) {
      setErrorMsg('El nombre de la categoría es obligatorio y debe tener al menos 2 caracteres.')
      return
    }

    const minAgeNum = minAge ? parseInt(minAge, 10) : undefined
    const maxAgeNum = maxAge ? parseInt(maxAge, 10) : undefined

    if (minAge && (isNaN(minAgeNum!) || minAgeNum! < 0 || minAgeNum! > 120)) {
      setErrorMsg('La edad mínima ingresada no es válida.')
      return
    }

    if (maxAge && (isNaN(maxAgeNum!) || maxAgeNum! < 0 || maxAgeNum! > 120)) {
      setErrorMsg('La edad máxima ingresada no es válida.')
      return
    }

    if (minAgeNum !== undefined && maxAgeNum !== undefined && maxAgeNum < minAgeNum) {
      setErrorMsg('La edad máxima no puede ser menor a la edad mínima.')
      return
    }

    const payload: CreateCategoryData = {
      name: trimmedName,
      gender: gender || null,
      minAge: minAgeNum ?? null,
      maxAge: maxAgeNum ?? null,
      description: description.trim() || null,
    }

    const result = await createCategory(payload)
    if (result) {
      resetForm()
      onSuccess(result)
    } else {
      setErrorMsg('Ocurrió un error al intentar crear la categoría. Verifica los datos ingresados.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={isCreating ? undefined : handleClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-lg bg-[#0F1722] border border-[#1E2E42] rounded-3xl shadow-2xl p-6 sm:p-7 overflow-hidden z-10 space-y-6 animate-fadeIn">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-12 bg-[#00E599]/15 blur-2xl pointer-events-none rounded-full" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#1A2634] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#00E599]/10 border border-[#00E599]/30 flex items-center justify-center text-[#00E599] shadow-inner shadow-[#00E599]/20">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Agregar Nueva Categoría
                <Sparkles className="w-4 h-4 text-[#00E599]" />
              </h3>
              <p className="text-xs text-gray-400">
                Define las especificaciones de edad y género para la liga
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isCreating}
            className="w-8 h-8 rounded-xl bg-[#14202D] hover:bg-[#1C2C3E] text-gray-400 hover:text-white flex items-center justify-center transition-colors border border-[#223347]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nombre de Categoría (Obligatorio) */}
          <Input
            label="Nombre de la Categoría *"
            placeholder="ej. Libre Varonil, Sub-20, Femenil Mayor"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (errorMsg) setErrorMsg(null)
            }}
            disabled={isCreating}
            required
            autoFocus
          />

          {/* Género */}
          <Select
            label="Género"
            value={gender}
            onChange={(e) => setGender(e.target.value as 'M' | 'F' | 'X')}
            disabled={isCreating}
            options={[
              { value: 'M', label: 'Masculino' },
              { value: 'F', label: 'Femenino' },
              { value: 'X', label: 'Mixto' },
            ]}
          />

          {/* Rango de Edad: Mínima y Máxima */}
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Edad Mínima"
              type="number"
              placeholder="ej. 18"
              value={minAge}
              onChange={(e) => {
                setMinAge(e.target.value)
                if (errorMsg) setErrorMsg(null)
              }}
              disabled={isCreating}
              min={0}
              max={120}
              helperText="Opcional"
            />
            <Input
              label="Edad Máxima"
              type="number"
              placeholder="ej. 40"
              value={maxAge}
              onChange={(e) => {
                setMaxAge(e.target.value)
                if (errorMsg) setErrorMsg(null)
              }}
              disabled={isCreating}
              min={0}
              max={120}
              helperText="Opcional"
            />
          </div>

          {/* Descripción (Textarea large text) */}
          <div className="w-full space-y-1.5 text-left">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300">
              Descripción
            </label>
            <textarea
              rows={3}
              placeholder="Detalles adicionales, requisitos o reglamentos específicos de la categoría..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isCreating}
              className="w-full bg-[#111A24] text-gray-100 placeholder-gray-500 rounded-xl border border-[#223347] p-3.5 text-sm transition-all duration-200 focus:outline-none focus:border-[#00E599] focus:ring-1 focus:ring-[#00E599] focus:bg-[#131E2B] resize-none"
            />
            <p className="text-[11px] text-gray-400">Opcional · Máximo 500 caracteres</p>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleClose}
              disabled={isCreating}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isCreating || !name.trim()}
              icon={isCreating ? Loader2 : Save}
            >
              {isCreating ? 'Guardando...' : 'Guardar Categoría'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
