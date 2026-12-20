import type { ReactNode } from 'react'
import { caption } from './profileQualificationStyles'

export function Details({ fields }: { fields: [string, ReactNode][] }) {
  return (
    <dl className='grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#e3e8ed] pt-3'>
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt className={caption}>{label}</dt>
          <dd className={`mt-px ${!value || value === '—' ? 'text-muted-foreground' : ''}`}>
            {value || '—'}
          </dd>
        </div>
      ))}
    </dl>
  )
}
