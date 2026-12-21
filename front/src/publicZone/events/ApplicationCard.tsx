import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { acceptApplication, invalidateAcceptedApplication } from '../../queries/application'
import type { ApplicationListItem } from '../../types/api'
import { Button } from '../../components/ui/button'
import type { ApplicationSelection } from './ApplicationEditor'
import { Badge } from './Badge'
import { dateLabel } from '../../components/publicEvent/shared'

export function ApplicationCard({
  item,
  onSelect,
}: {
  item: ApplicationListItem
  onSelect: (selection: ApplicationSelection) => void
}) {
  const admin = useIsAdmin()
  const client = useQueryClient()
  const accepted = !!item.accepted
  const closed = item.event_status === 'closed'
  const canAccept = !accepted && (admin || !closed)
  const applicant = item.fio || `Участник №${item.member}`
  const accept = useMutation({
    mutationFn: () => acceptApplication(item.id),
    onSuccess: () => invalidateAcceptedApplication(client, item.event),
  })
  return (
    <li className='flex min-w-0 flex-col gap-2.5 rounded-lg border border-[#d1d9df] bg-white p-[14px] wrap-anywhere md:p-[18px]'>
      <div className='flex items-center justify-between gap-2'>
        <time
          dateTime={item.created_date.slice(0, 10)}
          className='text-[13px] text-muted-foreground'
        >
          {dateLabel(item.created_date.replace(' ', 'T'))}
        </time>
        {accepted ? (
          <span className='rounded-md bg-[#e6f4eb] px-2 py-0.5 text-xs font-semibold text-[#166447]'>
            Принята
          </span>
        ) : closed ? (
          <Badge tone='soft'>Мероприятие закрыто</Badge>
        ) : (
          <Badge tone='soft'>Новая</Badge>
        )}
      </div>
      <h2 className='text-[17px] leading-[23px] font-semibold text-[#a33e16]'>
        <Link to={`/event/${item.event}`} className='hover:underline'>
          {item.event_name || `Мероприятие №${item.event}`}
        </Link>
      </h2>
      <div className='text-sm font-semibold'>
        {admin ? (
          <Link to={`/crm/member/${item.member}`} className='hover:underline'>
            {applicant}
          </Link>
        ) : (
          applicant
        )}
      </div>
      <dl className='grid grid-cols-3 gap-2 rounded-md bg-[#f7f9fb] p-3 text-sm'>
        <div>
          <dt className='text-xs text-muted-foreground'>Заезд</dt>
          <dd className='mt-1 font-medium'>{dateLabel(item.date_start)}</dd>
        </div>
        <div>
          <dt className='text-xs text-muted-foreground'>Выезд</dt>
          <dd className='mt-1 font-medium'>{dateLabel(item.date_finish)}</dd>
        </div>
        <div>
          <dt className='text-xs text-muted-foreground'>Тип отделения</dt>
          <dd className='mt-1 font-medium'>{item.department_type}</dd>
        </div>
      </dl>
      <div className='flex flex-wrap items-center gap-2 border-t pt-2.5'>
        {canAccept && (
          <Button
            type='button'
            className='h-11 flex-1'
            disabled={accept.isPending}
            onClick={() => accept.mutate()}
          >
            {accept.isPending ? 'Принимаем…' : 'Принять'}
          </Button>
        )}
        {!accepted && (
          <Button
            type='button'
            variant='outline'
            className='h-11'
            disabled={accept.isPending}
            onClick={() => onSelect({ kind: 'edit', item })}
          >
            <Pencil aria-hidden /> Изменить
          </Button>
        )}
        <Button
          type='button'
          variant='ghost'
          size='icon'
          className='size-11 text-destructive'
          aria-label={`Удалить заявку · ${applicant}`}
          title='Удалить заявку'
          disabled={accept.isPending}
          onClick={() => onSelect({ kind: 'delete', item })}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
      {accept.isError && (
        <p role='alert' className='text-sm text-destructive'>
          Не удалось принять заявку. Попробуйте ещё раз.
        </p>
      )}
    </li>
  )
}
