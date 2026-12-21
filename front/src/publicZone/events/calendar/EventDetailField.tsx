import type { ReactNode } from 'react'

export function Field({
  label,
  children,
  wide,
}: {
  label: string
  children: ReactNode
  wide?: boolean
}) {
  if (!children) return null
  return (
    <div className={wide ? 'md:col-span-2' : ''}>
      <dt className='mb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase'>
        {label}
      </dt>
      <dd className='text-sm leading-relaxed whitespace-pre-wrap'>{children}</dd>
    </div>
  )
}
