import { useState } from 'react'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { enqueueSnackbar } from 'notistack'
import { useFetchMemberEquipmentList } from '../../queries/member'
import { useAuth } from '../../hooks/useAuth'
import apiClient from '../../api/api'
import type { EquipmentItem } from '../../types/api'
import { EquipmentList } from '../publicEvent/Equipment'
import { Status } from '../publicEvent/shared'
import { EquipmentForm, categoryLabel, type EquipmentValues } from '../forms/EquipmentForm'
import plus from '../../assets/profile/plus.svg'
import more from '../../assets/profile/more.svg'

export function ProfileEquipment({ memberId }: { memberId: number }) {
  const { userInfo } = useAuth()
  const editable = memberId === userInfo.memberId
  const query = useFetchMemberEquipmentList(memberId)
  const client = useQueryClient()
  const [editing, setEditing] = useState<EquipmentItem | null>()
  const path = '/api/memberList/' + memberId + '/equipment'
  const mutation = useMutation({
    mutationFn: async ({ id, values }: { id?: number; values?: EquipmentValues }) => {
      if (!values) await apiClient.delete(path + '/' + id)
      else if (id) await apiClient.post(path + '/' + id, values)
      else await apiClient.put(path, values)
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['member', memberId, 'equipment'] })
      setEditing(undefined)
    },
    onError: () =>
      enqueueSnackbar('Не удалось сохранить изменения. Попробуйте ещё раз.', { variant: 'error' }),
  })
  if (!query.data) return <Status loading={query.isLoading} error={query.isError} />
  const rows = query.data
  return (
    <div className='club text-sm md:pt-2'>
      <EquipmentList
        cards
        rows={rows}
        category={(item) => categoryLabel(item.category)}
        description={(item) => item.equip_type}
        action={
          editable && (
            <button
              className='flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-[13px] font-semibold hover:brightness-95 disabled:opacity-50'
              disabled={mutation.isPending}
              onClick={() => setEditing(null)}
            >
              <img src={plus} alt='' />
              Добавить снаряжение
            </button>
          )
        }
        menu={
          editable
            ? (item) => (
                <Menu.Root>
                  <Menu.Trigger
                    disabled={mutation.isPending}
                    aria-label={'Действия: ' + item.equip_name}
                    className='grid h-7 w-[30px] place-items-center rounded-md hover:bg-accent'
                  >
                    <img src={more} alt='' />
                  </Menu.Trigger>
                  <Menu.Portal>
                    <Menu.Content
                      align='end'
                      className='club z-[1250] rounded-lg border bg-white p-1 text-sm shadow-md'
                    >
                      <Menu.Item
                        className='cursor-pointer rounded px-3 py-2 data-highlighted:bg-accent'
                        onSelect={() => setEditing(item)}
                      >
                        Редактировать
                      </Menu.Item>
                      <Menu.Item
                        className='cursor-pointer rounded px-3 py-2 text-destructive data-highlighted:bg-accent'
                        onSelect={() => {
                          if (window.confirm('Удалить «' + item.equip_name + '»?'))
                            mutation.mutate({ id: item.id })
                        }}
                      >
                        Удалить
                      </Menu.Item>
                    </Menu.Content>
                  </Menu.Portal>
                </Menu.Root>
              )
            : undefined
        }
        footer={(item) => (
          <div className='flex items-center justify-between gap-3 border-t px-4 py-2.5 font-medium text-muted-foreground'>
            <span className='min-w-0 [overflow-wrap:anywhere]'>
              Склад:{' '}
              <span className='ml-1 font-medium text-foreground'>
                {item.stor_name || 'Не указан'}
              </span>
            </span>
            <label className='flex shrink-0 items-center gap-2 py-1'>
              <input
                type='checkbox'
                className='reg-check'
                checked={!!item.loss}
                disabled={!editable || mutation.isPending}
                onChange={(e) =>
                  mutation.mutate({
                    id: item.id,
                    values: {
                      equip: item.equip,
                      equip_name: item.equip_name,
                      equip_storage: item.equip_storage,
                      quantity: item.quantity,
                      loss: e.target.checked,
                    },
                  })
                }
              />
              Утеряно
            </label>
          </div>
        )}
      />
      {editing !== undefined && (
        <EquipmentForm
          item={editing}
          busy={mutation.isPending}
          onCancel={() => setEditing(undefined)}
          onSave={(values) => mutation.mutate({ id: editing?.id, values })}
        />
      )}
    </div>
  )
}
