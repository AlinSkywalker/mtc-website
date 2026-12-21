import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useFetchEventMemberList, type EventDetails } from '../../queries/event'
import type { EventMemberItem } from '../../types/api'
import { Button } from '../../components/ui/button'
import { useCanManageEvent } from '../../components/publicEvent/EventEditor'
import { MemberEditor } from './MemberEditor'
import { Status } from '../../components/publicEvent/Status'
import { MemberList } from './MemberList'
import { useIsAdmin } from '../../hooks/useIsAdmin'

export function Members({ event }: { event: EventDetails }) {
  const { data, isLoading, isError, refetch } = useFetchEventMemberList(event.id)
  const isAdmin = useIsAdmin()
  const canManage = useCanManageEvent(event) && (isAdmin || event.status !== 'closed')
  const [editing, setEditing] = useState<EventMemberItem | null>()
  return (
    <>
      {canManage && (
        <div className='mb-4 flex justify-end'>
          <Button type='button' className='h-11 w-full sm:w-auto' onClick={() => setEditing(null)}>
            <Plus aria-hidden /> Добавить участника
          </Button>
        </div>
      )}
      {data?.length ? (
        <MemberList event={event} data={data} onEdit={canManage ? setEditing : undefined} />
      ) : (
        <Status
          loading={isLoading}
          error={isError}
          retry={() => void refetch()}
          subject='список участников'
          empty='Пока никто не записался'
        />
      )}
      {canManage && editing !== undefined && (
        <MemberEditor
          eventId={event.id}
          member={editing ?? undefined}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  )
}
