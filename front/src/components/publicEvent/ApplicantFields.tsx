import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useFetchEventList, useFetchEventMemberCandidates } from '../../queries/event'
import { Field } from '../forms/Field'

export function ApplicantFields() {
  const { userInfo } = useAuth()
  const events = useFetchEventList()
  const [eventId, setEventId] = useState(0)
  const people = useFetchEventMemberCandidates(eventId, false, eventId > 0)
  const availableEvents = events.data?.filter(
    (event) => userInfo.role === 'ADMIN_ROLE' || Number(event.event_st) === userInfo.memberId,
  )
  return (
    <>
      <Field name='application-event-id' label='Мероприятие *'>
        <select
          id='application-event-id'
          name='eventId'
          className='reg-input reg-icon-input'
          value={eventId || ''}
          onChange={(event) => setEventId(Number(event.target.value))}
          required
        >
          <option value='' disabled>
            {events.isLoading ? 'Загрузка…' : 'Выберите мероприятие'}
          </option>
          {availableEvents?.map((event) => (
            <option key={event.id} value={event.id}>
              {event.event_name}
            </option>
          ))}
        </select>
        {events.isError && (
          <button
            type='button'
            className='self-start text-[#a33e16] underline'
            onClick={() => void events.refetch()}
          >
            Не удалось загрузить мероприятия. Повторить
          </button>
        )}
      </Field>
      <Field name='application-applicant' label='Участник *'>
        <select
          key={eventId}
          id='application-applicant'
          name='member'
          className='reg-input reg-icon-input'
          defaultValue=''
          disabled={!eventId}
          required
        >
          <option value='' disabled>
            {!eventId
              ? 'Сначала выберите мероприятие'
              : people.isLoading
                ? 'Загрузка…'
                : 'Выберите участника'}
          </option>
          {people.data?.map(({ id, fio }) => (
            <option key={id} value={id}>
              {fio}
            </option>
          ))}
        </select>
        {people.isError && (
          <button
            type='button'
            className='self-start text-[#a33e16] underline'
            onClick={() => void people.refetch()}
          >
            Не удалось загрузить участников. Повторить
          </button>
        )}
      </Field>
    </>
  )
}
