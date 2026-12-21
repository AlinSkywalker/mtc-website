import type { ReactNode } from 'react'

export function Badge({
  children,
  tone = 'gray',
}: {
  children: ReactNode
  tone?: 'dark' | 'orange' | 'soft' | 'gray'
}) {
  const colors = {
    dark: 'bg-secondary text-white',
    orange: 'bg-primary text-white',
    soft: 'bg-primary/10 text-primary',
    gray: 'bg-accent text-muted-foreground',
  }
  return (
    <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${colors[tone]}`}>
      {children}
    </span>
  )
}
