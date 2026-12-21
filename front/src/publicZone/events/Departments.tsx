import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { EventDetails } from '../../queries/event'
import { useFetchEventDepartmentList } from '../../queries/eventDepartment'
import type { DepartmentItem } from '../../types/api'
import { Button } from '../../components/ui/button'
import { DepartmentEditor } from './DepartmentEditor'
import { useCanManageEvent } from '../../components/publicEvent/EventEditor'
import { Plans } from './Plans'
import { Status } from '../../components/publicEvent/Status'
import { Roster } from './DepartmentRoster'
import { useIsAdmin } from '../../hooks/useIsAdmin'

export function Departments({ event, view }: { event: EventDetails; view: string }) {
  const { data, isLoading, isError, refetch } = useFetchEventDepartmentList(event.id)
  const isAdmin = useIsAdmin()
  const canManage =
    useCanManageEvent(event) && (isAdmin || event.status !== 'closed') && view === ''
  const [editing, setEditing] = useState<DepartmentItem | null>()
  return (
    <>
      {canManage && (
        <div className='mb-4 flex justify-end'>
          <Button type='button' className='h-11 w-full sm:w-auto' onClick={() => setEditing(null)}>
            <Plus aria-hidden /> Добавить отделение
          </Button>
        </div>
      )}
      {!data?.length ? (
        <Status
          loading={isLoading}
          error={isError}
          retry={() => void refetch()}
          subject='отделения'
          empty='Отделения пока не объявлены'
        />
      ) : view === 'plans' ? (
        <Plans key={event.id} event={event} departments={data} />
      ) : (
        <Roster
          key={event.id}
          event={event}
          departments={data}
          showPeople={view === 'depMembersView'}
          onEdit={canManage ? setEditing : undefined}
        />
      )}
      {canManage && editing !== undefined && (
        <DepartmentEditor
          eventId={event.id}
          department={editing ?? undefined}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  )
}
