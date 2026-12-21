import { useId, useState, type ReactNode } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import LockOutlined from '@mui/icons-material/LockOutlined'
import LockOpenOutlined from '@mui/icons-material/LockOpenOutlined'
import apiClient from '../../../api/api'
import { useIsAdmin } from '../../../hooks/useIsAdmin'
import type { EventItem } from '../../../types/api'
import type { EventDetails } from '../../../queries/event'
import { EventEditor } from '../../publicEvent/EventEditor'

const closeTitle = 'Закрыть мероприятие?'
const closeLabel = 'Закрыть мероприятие'
const closingLabel = 'Закрываем…'
const closeDescription =
  'После закрытия составы отделений, список участников и планы отделений будут доступны только для просмотра.'
const closeError = 'Не удалось закрыть мероприятие. Попробуйте ещё раз.'

export function EventStatusControl({
  event,
  guest = false,
  publicDialog = false,
  renderStatusButton,
}: {
  event: Pick<EventItem, 'id' | 'status' | 'isHeadCoach'>
  guest?: boolean
  publicDialog?: boolean
  renderStatusButton?: (action: {
    closed: boolean
    disabled: boolean
    label: string
    onClick: () => void
  }) => ReactNode
}) {
  const isAdmin = useIsAdmin()
  const client = useQueryClient()
  const [confirm, setConfirm] = useState(false)
  const titleId = useId()
  const changeStatus = useMutation({
    mutationFn: async (action: 'close' | 'open') => {
      const { data } = await apiClient.post<{ status: EventItem['status'] }>(
        `/api/eventList/${event.id}/${action}`,
      )
      return data
    },
    onSuccess: async ({ status }) => {
      setConfirm(false)
      const details = { queryKey: ['event', event.id, 'details'] }
      await client.cancelQueries(details)
      client.setQueriesData<EventDetails>(details, (current) =>
        current ? { ...current, status } : current,
      )
      await Promise.all([
        client.invalidateQueries({ queryKey: ['event', event.id] }),
        client.invalidateQueries({ queryKey: ['eventList'] }),
        client.invalidateQueries({ queryKey: ['mainPageEventList'] }),
        client.invalidateQueries({ queryKey: ['applicationList'] }),
      ])
    },
  })
  if (guest || (!isAdmin && event.isHeadCoach !== true)) return null

  const closed = event.status === 'closed'
  const statusAction = {
    closed,
    disabled: changeStatus.isPending,
    label: closed
      ? changeStatus.isPending && changeStatus.variables === 'open'
        ? 'Открываем…'
        : 'Открыть мероприятие'
      : closeLabel,
    onClick: () => {
      if (closed) {
        changeStatus.mutate('open')
      } else {
        changeStatus.reset()
        setConfirm(true)
      }
    },
  }

  return (
    <>
      <Chip
        size='small'
        color={closed ? 'warning' : 'success'}
        label={closed ? 'Закрыто' : 'Открыто'}
      />
      {isAdmin &&
        (renderStatusButton ? (
          renderStatusButton(statusAction)
        ) : (
          <Button
            variant='contained'
            size='small'
            startIcon={closed ? <LockOpenOutlined /> : <LockOutlined />}
            disabled={statusAction.disabled}
            onClick={statusAction.onClick}
          >
            {statusAction.label}
          </Button>
        ))}
      {isAdmin && closed && changeStatus.isError && changeStatus.variables === 'open' && (
        <span role='alert'>Не удалось открыть мероприятие. Попробуйте ещё раз.</span>
      )}
      {confirm && !closed && isAdmin && publicDialog && (
        <EventEditor
          title={closeTitle}
          editing
          mobileSheet
          submitLabel={closeLabel}
          submitPendingLabel={closingLabel}
          onClose={() => setConfirm(false)}
          onSave={async () => {
            try {
              await changeStatus.mutateAsync('close')
            } catch (error) {
              throw new Error(closeError, { cause: error })
            }
          }}
        >
          <p>{closeDescription}</p>
        </EventEditor>
      )}
      {confirm && !closed && isAdmin && !publicDialog && (
        <Dialog
          open
          aria-labelledby={titleId}
          onClose={changeStatus.isPending ? undefined : () => setConfirm(false)}
        >
          <DialogTitle id={titleId}>{closeTitle}</DialogTitle>
          <DialogContent dividers>
            {closeDescription}
            {changeStatus.isError && <p role='alert'>{closeError}</p>}
          </DialogContent>
          <DialogActions>
            <Button autoFocus disabled={changeStatus.isPending} onClick={() => setConfirm(false)}>
              Отмена
            </Button>
            <Button
              variant='contained'
              disabled={changeStatus.isPending}
              onClick={() => changeStatus.mutate('close')}
            >
              {changeStatus.isPending ? closingLabel : closeLabel}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  )
}
