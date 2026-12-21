import { useQueryClient } from '@tanstack/react-query'
import apiClient from '../../api/api'
import type { EventMemberItem } from '../../types/api'
import { useFetchEventMemberCandidates } from '../../queries/event'
import { Field } from '../../components/forms/Field'
import { EventEditor, textValue } from '../../components/publicEvent/EventEditor'

const roles = ['Участник', 'Инструктор', 'Стажёр', 'Турист', 'Спортсмен']

export function MemberEditor({
  eventId,
  member,
  onClose,
}: {
  eventId: number
  member?: EventMemberItem
  onClose: () => void
}) {
  const client = useQueryClient()
  const {
    data: people,
    isLoading,
    isError,
    refetch,
  } = useFetchEventMemberCandidates(eventId, false, !member)

  async function save(values: FormData) {
    const person = people?.find(({ id }) => id === Number(values.get('eventmemb_memb')))
    if (!member && !person) throw new Error('Выберите участника из списка.')
    const arrival = textValue(values, 'eventmemb_dates')
    const departure = textValue(values, 'eventmemb_datef')
    if (departure < arrival) throw new Error('Дата выезда не может быть раньше даты заезда.')

    const data = new FormData()
    data.append(
      'data',
      JSON.stringify({
        fio: member?.fio ?? person?.fio,
        eventmemb_memb: person?.id,
        eventmemb_dates: arrival,
        eventmemb_datef: departure,
        eventmemb_role: values.get('eventmemb_role'),
        eventmemb_pred: Number(values.get('eventmemb_pred')),
        eventmemb_nstrah: values.has('eventmemb_nstrah'),
        eventmemb_nmed: values.has('eventmemb_nmed'),
        eventmemb_gen: values.has('eventmemb_gen'),
      }),
    )
    for (const name of ['strah_file', 'med_file']) {
      const file = values.get(name)
      if (file instanceof File && file.name) data.append(name, file)
    }

    const path = `/api/eventList/${eventId}/member`
    if (member) await apiClient.post(`${path}/${member.id}`, data)
    else await apiClient.put(path, data)
    await Promise.all([
      client.invalidateQueries({ queryKey: ['event', eventId, 'member'] }),
      client.invalidateQueries({ queryKey: ['event', eventId, 'instructors'] }),
      client.invalidateQueries({ queryKey: ['event', eventId, 'department'] }),
    ])
  }

  const role = member?.eventmemb_role || 'Участник'
  return (
    <EventEditor
      title={member ? 'Редактировать участника' : 'Добавить участника'}
      editing={!!member}
      onClose={onClose}
      onSave={save}
    >
      <Field name='eventmemb_memb' label='ФИО *'>
        {member ? (
          <input id='eventmemb_memb' className='reg-input' value={member.fio ?? ''} readOnly />
        ) : (
          <select
            id='eventmemb_memb'
            name='eventmemb_memb'
            className='reg-input reg-icon-input'
            defaultValue=''
            required
          >
            <option value='' disabled>
              {isLoading
                ? 'Загружаем список…'
                : isError
                  ? 'Список недоступен'
                  : 'Выберите участника'}
            </option>
            {people?.map((person) => (
              <option key={person.id} value={person.id}>
                {[person.fio, person.alprazr, person.skali, person.ledu]
                  .filter(Boolean)
                  .join(' · ')}
              </option>
            ))}
          </select>
        )}
        {!member && isError && (
          <button
            type='button'
            className='self-start text-[#a33e16] underline'
            onClick={() => void refetch()}
          >
            Загрузить список ещё раз
          </button>
        )}
      </Field>
      <div className='editor-row'>
        <Field name='eventmemb_dates' label='Дата заезда *'>
          <input
            id='eventmemb_dates'
            name='eventmemb_dates'
            className='reg-input'
            type='date'
            defaultValue={member?.eventmemb_dates?.slice(0, 10)}
            required
          />
        </Field>
        <Field name='eventmemb_datef' label='Дата выезда *'>
          <input
            id='eventmemb_datef'
            name='eventmemb_datef'
            className='reg-input'
            type='date'
            defaultValue={member?.eventmemb_datef?.slice(0, 10)}
            required
          />
        </Field>
      </div>
      <div className='editor-row'>
        <Field name='eventmemb_role' label='Роль *'>
          <select
            id='eventmemb_role'
            name='eventmemb_role'
            className='reg-input reg-icon-input'
            defaultValue={role}
            required
          >
            {roles.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </Field>
        <Field name='eventmemb_pred' label='Оплата'>
          <input
            id='eventmemb_pred'
            name='eventmemb_pred'
            className='reg-input'
            type='number'
            defaultValue={member?.eventmemb_pred ?? 0}
          />
        </Field>
      </div>
      <div className='grid gap-2 sm:grid-cols-2'>
        {(
          [
            ['eventmemb_nstrah', 'Страховка'],
            ['eventmemb_nmed', 'Справка'],
            ['eventmemb_gen', 'Проживание по полу'],
          ] as const
        ).map(([name, label]) => (
          <label key={name} className='flex min-h-8 items-center gap-2 font-medium'>
            <input
              type='checkbox'
              name={name}
              defaultChecked={Number(member?.[name]) === 1}
              className='size-5 accent-[#a33e16]'
            />
            {label}
          </label>
        ))}
      </div>
      <div className='editor-row'>
        <Field name='strah_file' label='Файл страховки'>
          <input
            id='strah_file'
            name='strah_file'
            type='file'
            className='w-full rounded-md border px-2 py-2'
          />
          {member?.strah_file_name && (
            <span className='text-xs text-[#565e69]'>{member.strah_file_name}</span>
          )}
        </Field>
        <Field name='med_file' label='Файл справки'>
          <input
            id='med_file'
            name='med_file'
            type='file'
            className='w-full rounded-md border px-2 py-2'
          />
          {member?.med_file_name && (
            <span className='text-xs text-[#565e69]'>{member.med_file_name}</span>
          )}
        </Field>
      </div>
    </EventEditor>
  )
}
