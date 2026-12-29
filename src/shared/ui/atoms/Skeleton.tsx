import React from 'react'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full'
}

const roundedMap: Record<NonNullable<SkeletonProps['rounded']>, string> = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
  full: 'rounded-full',
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  rounded = 'lg',
  ...rest
}) => (
  <div
    aria-hidden="true"
    className={`skeleton-shimmer ${roundedMap[rounded]} ${className}`}
    {...rest}
  />
)

export default Skeleton
