import React from 'react'
import { LucideIcon, Loader2 } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  icon?: LucideIcon
  iconPosition?: 'left' | 'right'
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      icon: Icon,
      iconPosition = 'left',
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0d1520] disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]'

    const variants = {
      primary:
        'bg-[#00E599] text-[#051911] hover:bg-[#10f4a8] shadow-lg shadow-[#00e599]/20 focus:ring-[#00E599] font-bold',
      secondary:
        'bg-[#192738] text-white hover:bg-[#22364c] border border-[#273d56] focus:ring-[#00E599]',
      outline:
        'border border-[#2d4460] text-gray-200 hover:bg-[#192738]/60 hover:border-[#00E599]/60 hover:text-white focus:ring-[#00E599]',
      ghost:
        'text-gray-400 hover:text-white hover:bg-[#162333]/50 focus:ring-[#00E599]',
    }

    const sizes = {
      sm: 'text-xs px-3 py-2 gap-1.5',
      md: 'text-sm px-4 py-3 gap-2',
      lg: 'text-base px-6 py-3.5 gap-2.5',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {!isLoading && Icon && iconPosition === 'left' && <Icon className="w-4 h-4" />}
        {children}
        {!isLoading && Icon && iconPosition === 'right' && <Icon className="w-4 h-4" />}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
