import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import apiClient from '../../api/api'
import { segment, segmented } from '../../components/publicEvent/shared'
import { Status } from '../../components/publicEvent/Status'
import { EquipmentList } from '../../components/publicEvent/EquipmentList'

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
        retry={() => void query.refetch()}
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
