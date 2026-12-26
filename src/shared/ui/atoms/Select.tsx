import React, { useState, useRef, useEffect } from 'react'
import { LucideIcon, ChevronDown, CheckCircle2, Plus, AlertCircle } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface SelectOption {
  value: string | number
  label: string
  disabled?: boolean
  className?: string
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label?: string
  error?: string
  helperText?: string
  icon?: LucideIcon
  options?: SelectOption[]
  placeholder?: string
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void
}

export interface ParsedOption {
  emoji?: string
  title: string
  tags: string[]
  isAction: boolean
}

export function parseOptionLabel(label: string): ParsedOption {
  const isAction =
    label.includes('➕') ||
    label.toLowerCase().includes('agregar') ||
    label.toLowerCase().includes('crear nueva')

  let emoji = ''
  let cleanLabel = label

  // Detectar emoji o íconos al inicio
  const emojiMatch = label.match(/^([⚽🏆⚡🔥➕⏳⚠️🎯🏅👑])\s*/u)
  if (emojiMatch) {
    emoji = emojiMatch[1]
    cleanLabel = label.slice(emojiMatch[0].length).trim()
  }

  // Detectar etiquetas entre paréntesis al final: "(Varonil, 18-35 años)"
  let title = cleanLabel
  let tags: string[] = []
  const tagsMatch = cleanLabel.match(/^(.*?)\s*\(([^)]+)\)$/)
  if (tagsMatch) {
    title = tagsMatch[1].trim()
    tags = tagsMatch[2]
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
  }

  return { emoji, title, tags, isAction }
}

const getTagBadgeClass = (tag: string) => {
  const lower = tag.toLowerCase()
  if (lower.includes('varonil')) {
    return 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/30'
  }
  if (lower.includes('femenil')) {
    return 'bg-pink-500/10 text-pink-300 border-pink-500/30'
  }
  if (lower.includes('mixto')) {
    return 'bg-amber-500/10 text-amber-300 border-amber-500/30'
  }
  return 'bg-[#182635] text-gray-300 border-[#22354A]'
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      icon: Icon,
      options,
      placeholder,
      children,
      id,
      disabled,
      value,
      onChange,
      name,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    // Manejador para cerrar al hacer clic afuera o pulsar Escape
    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
          setIsOpen(false)
        }
      }
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsOpen(false)
        }
      }
      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('keydown', handleKeyDown)
      }
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
        document.removeEventListener('keydown', handleKeyDown)
      }
    }, [isOpen])

    // Si NO se pasan options estructuradas sino children nativos, fallback a <select> nativo
    if (!options) {
      return (
        <div className="w-full space-y-1.5 text-left">
          {label && (
            <label
              htmlFor={selectId}
              className="block text-xs font-semibold uppercase tracking-wider text-gray-300"
            >
              {label}
            </label>
          )}
          <div className="relative flex items-center">
            {Icon && (
              <div className="absolute left-3.5 flex items-center pointer-events-none text-gray-400 z-10">
                <Icon className="w-4 h-4" />
              </div>
            )}
            <select
              ref={ref}
              id={selectId}
              name={name}
              value={value}
              onChange={onChange}
              disabled={disabled}
              className={cn(
                'w-full bg-[#111A24] text-gray-100 rounded-xl border border-[#223347] px-3.5 py-3 text-sm transition-all duration-200 appearance-none cursor-pointer',
                'focus:outline-none focus:border-[#00E599] focus:ring-1 focus:ring-[#00E599] focus:bg-[#131E2B]',
                Icon && 'pl-10',
                'pr-10',
                error && 'border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/40 text-rose-100',
                className
              )}
              {...props}
            >
              {children}
            </select>
            <div className="absolute right-3.5 flex items-center pointer-events-none text-gray-400">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
          {error ? (
            <p className="text-xs font-medium text-rose-400 animate-fadeIn">{error}</p>
          ) : helperText ? (
            <p className="text-xs text-gray-400">{helperText}</p>
          ) : null}
        </div>
      )
    }

    // Buscar opción seleccionada actual
    const selectedOption = options.find((opt) => String(opt.value) === String(value))

    const handleSelectOption = (opt: SelectOption) => {
      if (opt.disabled || disabled) return
      if (onChange) {
        const syntheticEvent = {
          target: {
            value: String(opt.value),
            name: name || '',
            id: selectId || '',
          },
          currentTarget: {
            value: String(opt.value),
            name: name || '',
            id: selectId || '',
          },
          bubbles: true,
          cancelable: true,
        } as unknown as React.ChangeEvent<HTMLSelectElement>
        onChange(syntheticEvent)
      }
      setIsOpen(false)
    }

    const renderTriggerContent = () => {
      if (!selectedOption) {
        return (
          <span className="text-gray-400 text-xs font-mono">
            {placeholder || 'Seleccionar...'}
          </span>
        )
      }

      const { emoji, title, tags } = parseOptionLabel(selectedOption.label)

      return (
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          {emoji && <span className="text-sm shrink-0">{emoji}</span>}
          <span className="text-xs font-bold text-white font-mono truncate">{title}</span>
          {tags.map((tag) => (
            <span
              key={tag}
              className={cn(
                'px-1.5 py-0.5 rounded text-[10px] font-mono border font-medium',
                getTagBadgeClass(tag)
              )}
            >
              {tag}
            </span>
          ))}
        </div>
      )
    }

    return (
      <div className="w-full space-y-1.5 text-left" ref={dropdownRef}>
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold uppercase tracking-wider text-gray-300"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {/* Botón Trigger con Estilo Cyber-Sports */}
          <button
            type="button"
            id={selectId}
            disabled={disabled}
            onClick={() => !disabled && setIsOpen(!isOpen)}
            className={cn(
              'w-full bg-[#111A24] text-gray-100 rounded-xl border border-[#223347] px-3.5 py-2.5 text-sm transition-all duration-200 flex items-center justify-between cursor-pointer text-left',
              'hover:border-[#38BDF8]/40 focus:outline-none focus:border-[#00E599] focus:ring-1 focus:ring-[#00E599]',
              isOpen && 'border-[#00E599] ring-1 ring-[#00E599] bg-[#131E2B]',
              Icon && 'pl-10',
              error && 'border-rose-500/80 focus:border-rose-500 text-rose-100',
              disabled && 'opacity-50 cursor-not-allowed hover:border-[#223347]',
              className
            )}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              {Icon && <Icon className="w-4 h-4 text-gray-400 shrink-0" />}
              {renderTriggerContent()}
            </div>

            <ChevronDown
              className={cn(
                'w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200',
                isOpen && 'rotate-180 text-[#00E599]'
              )}
            />
          </button>

          {/* Menú Desplegable con Estilos Cyber-Sports */}
          {isOpen && !disabled && (
            <div
              role="listbox"
              id={selectId ? `${selectId}-dropdown` : undefined}
              className="absolute top-full left-0 right-0 mt-1.5 z-50 rounded-2xl bg-[#0F1722]/98 border border-[#21354A] shadow-2xl p-1.5 backdrop-blur-xl max-h-72 overflow-y-auto space-y-1 animate-fadeIn"
            >
              {options.map((opt) => {
                const isSelected = String(opt.value) === String(value)
                const { emoji, title, tags, isAction } = parseOptionLabel(opt.label)

                // Opción especial de Acción (ej. Crear / Agregar categoría)
                if (isAction) {
                  return (
                    <div key={String(opt.value)} className="pt-1 mt-1 border-t border-[#1C2C3F]/80">
                      <button
                        type="button"
                        onClick={() => handleSelectOption(opt)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#00E599]/10 hover:bg-[#00E599]/20 text-[#00E599] border border-dashed border-[#00E599]/40 font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm shadow-[#00E599]/10 group"
                      >
                        <Plus className="w-4 h-4 text-[#00E599] group-hover:scale-110 transition-transform" />
                        <span>{title}</span>
                      </button>
                    </div>
                  )
                }

                // Opción deshabilitada informativa (cargando o vacía)
                if (opt.disabled) {
                  return (
                    <div
                      key={String(opt.value)}
                      className="px-3 py-2.5 text-center text-xs font-mono text-gray-400 flex items-center justify-center gap-2"
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{opt.label}</span>
                    </div>
                  )
                }

                // Opción regular con formato Cyber-Sports
                return (
                  <button
                    type="button"
                    key={String(opt.value)}
                    onClick={() => handleSelectOption(opt)}
                    className={cn(
                      'w-full px-3.5 py-2.5 rounded-xl text-left transition-all flex items-center justify-between gap-3 font-mono cursor-pointer',
                      isSelected
                        ? 'bg-[#00E599]/15 border border-[#00E599]/40 text-white shadow-sm shadow-[#00E599]/10'
                        : 'text-gray-300 hover:bg-[#162536] hover:text-white border border-transparent',
                      opt.className
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={cn(
                          'w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0',
                          isSelected ? 'bg-[#00E599]/20 text-[#00E599]' : 'bg-[#162536] text-gray-300'
                        )}
                      >
                        {emoji || '⚽'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-white truncate">{title}</span>
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className={cn(
                                'px-1.5 py-0.5 rounded text-[10px] font-mono border font-medium',
                                getTagBadgeClass(tag)
                              )}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {isSelected && <CheckCircle2 className="w-4 h-4 text-[#00E599] shrink-0" />}
                  </button>
                )
              })}
            </div>
          )}

          {/* Select nativo oculto para accesibilidad, compatibilidad con refs y forms */}
          <select
            ref={ref}
            name={name}
            value={value}
            tabIndex={-1}
            className="sr-only"
            aria-hidden="true"
            onChange={onChange}
            disabled={disabled}
            {...props}
          >
            {options.map((opt) => (
              <option key={String(opt.value)} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {error ? (
          <p className="text-xs font-medium text-rose-400 animate-fadeIn">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-gray-400">{helperText}</p>
        ) : null}
      </div>
    )
  }
)

Select.displayName = 'Select'
export default Select
