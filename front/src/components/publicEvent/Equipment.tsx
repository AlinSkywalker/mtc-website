import { useState, type ReactNode } from 'react'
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
        retry={query.refetch}
        subject='список снаряжения'
        empty='Список снаряжения пока не опубликован'
      />
    )
  const rows = query.data
  const scopes = [...new Set(['Личное', 'Групповое', ...rows.map((item) => item.type || 'Другое')])]
  const groups = scopes.map((scope) => ({
    scope,
    items: rows.filter((item) => (item.type || 'Другое') === scope),
  }))
  const active =
    groups.find((g) => g.scope === selected) || groups.find((g) => g.items.length) || groups[0]
  return (
    <>
      <div role='group' aria-label='Вид снаряжения' className={`${segmented} overflow-x-auto`}>
        {groups.map(({ scope, items }) => (
          <button
            type='button'
            key={scope}
            aria-pressed={scope === active.scope}
            className={segment}
            onClick={() => setSelected(scope)}
          >
            {scope} · {items.length}
          </button>
        ))}
      </div>
      {active.items.length ? (
        <EquipmentList
          rows={active.items}
          category={(item) => item.equip_type}
          description={(item) => item.equip_desc}
        />
      ) : (
        <Status empty='Нет снаряжения этого типа' />
      )}
    </>
  )
}

export function EquipmentList<T extends { id: number; equip_name: string; quantity: number }>({
  rows,
  cards = false,
  category,
  description,
  action,
  menu,
  footer,
}: {
  rows: T[]
  cards?: boolean
  category: (item: T) => string | null | undefined
  description: (item: T) => string | null | undefined
  action?: ReactNode
  menu?: (item: T) => ReactNode
  footer?: (item: T) => ReactNode
}) {
  const sections = new Map<string, T[]>()
  for (const item of rows) {
    const key = category(item) || 'Прочее'
    const section = sections.get(key) || []
    section.push(item)
    sections.set(key, section)
  }
  return (
    <>
      {action && <div className='mb-6 flex flex-col sm:flex-row sm:justify-end'>{action}</div>}
      {!rows.length && <Status empty='Снаряжение пока не добавлено' />}
      <div className='grid gap-6 md:grid-cols-2'>
        {[...sections].map(([name, items]) => (
          <section key={name}>
            <div className='mb-3 flex items-center justify-between gap-2'>
              <h2 className='font-display text-sm font-bold uppercase'>{name}</h2>
              <span
                className={`shrink-0 text-muted-foreground ${cards ? 'text-[13px] leading-[18px] font-medium' : 'text-xs'}`}
              >
                {items.length} поз.
              </span>
            </div>
            <ul className={cards ? 'flex flex-col gap-3' : `${panel} divide-y`}>
              {items.map((item) => (
                <li key={item.id} className={cards ? panel : 'min-w-0'}>
                  <div
                    className={`flex items-start px-4 ${cards ? 'gap-2.5 py-[13px]' : 'gap-3 py-3'}`}
                  >
                    <div className='min-w-0 flex-1 [overflow-wrap:anywhere]'>
                      {cards ? (
                        <span className='block text-base leading-[22px] font-medium'>
                          {item.equip_name}
                        </span>
                      ) : (
                        item.equip_name
                      )}
                      {description(item) && (
                        <p className='mt-0.5 text-sm whitespace-pre-line text-muted-foreground'>
                          {description(item)}
                        </p>
                      )}
                    </div>
                    <span
                      className={`rounded-md bg-accent py-1 font-display text-sm font-bold ${cards ? 'px-[9px]' : 'px-2.5'}`}
                    >
                      ×{item.quantity}
                    </span>
                    {menu?.(item)}
                  </div>
                  {footer?.(item)}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
