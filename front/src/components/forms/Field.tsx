import type { ReactNode } from 'react'
import './AuthForm.css'

export function Field({
  name,
  label,
  error,
  children,
}: {
  name: string
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className='flex min-w-0 flex-col gap-1.5' data-invalid={!!error}>
      <label className='font-medium' htmlFor={name}>
        {label}
      </label>
      {children}
      {error && (
        <span role='alert' id={name + '-error'} className='text-destructive'>
          {error}
        </span>
      )}
    </div>
  )
}
