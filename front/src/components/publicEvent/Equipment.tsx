import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import apiClient from '../../api/api'
import { panel, segment, segmented, Status } from './shared'

interface EquipmentRow {
  id: number
  type: string | null
  quantity: number
  equip_name: string
  equip_type: string | null
  equip_desc: string | null
}

export function Equipment({ id, guest }: { id: number; guest: boolean }) {
  const query = useQuery({
    queryKey: ['event', id, 'packingList', guest],
    queryFn: async () => {
      const path = guest ? `/api/public/events/${id}/equipment` : `/api/eventList/${id}/equipment`
      const { data } = await apiClient.get<EquipmentRow[]>(path)
      return data
    },
  })
  const [selected, setSelected] = useState<string>()
  if (!query.data?.length)
    return (
      <Status
        loading={query.isLoading}
        error={query.isError}
        empty='Список снаряжения пока не опубликован'
      />
    )
  const scopes = [
    ...new Set(['Личное', 'Групповое', ...query.data.map((item) => item.type || 'Другое')]),
  ]
  const groups = scopes.map((scope) => ({
    scope,
    items: query.data.filter((item) => (item.type || 'Другое') === scope),
  }))
  const active =
    groups.find((g) => g.scope === selected) || groups.find((g) => g.items.length) || groups[0]
  const sections = new Map<string, EquipmentRow[]>()
  for (const item of active.items) {
    const key = item.equip_type || 'Прочее'
    const section = sections.get(key) || []
    section.push(item)
    sections.set(key, section)
  }
  return (
    <>
      <div role='group' aria-label='Тип снаряжения' className={`${segmented} overflow-x-auto`}>
        {groups.map(({ scope, items }) => (
          <button
            key={scope}
            aria-pressed={scope === active.scope}
            className={segment}
            onClick={() => setSelected(scope)}
          >
            {scope} · {items.length}
          </button>
        ))}
      </div>
      {!active.items.length && <Status empty='Нет снаряжения этого типа' />}
      <div className='grid gap-6 md:grid-cols-2'>
        {[...sections].map(([name, items]) => (
          <section key={name}>
            <div className='mb-3 flex items-center justify-between gap-2'>
              <h2 className='font-display text-sm font-bold uppercase'>{name}</h2>
              <span className='shrink-0 text-xs text-muted-foreground'>{items.length} поз.</span>
            </div>
            <ul className={`${panel} divide-y`}>
              {items.map((item) => (
                <li key={item.id} className='flex items-start justify-between gap-4 px-4 py-3'>
                  <div>
                    {item.equip_name}
                    {item.equip_desc && (
                      <p className='mt-0.5 text-sm whitespace-pre-line text-muted-foreground'>
                        {item.equip_desc}
                      </p>
                    )}
                  </div>
                  <span className='rounded-md bg-accent px-2.5 py-1 font-display text-sm font-bold'>
                    ×{item.quantity}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
