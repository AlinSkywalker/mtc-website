import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import apiClient from '../../api/api'
import { DEPARTMENT_TYPE_ARRAY } from '../../constants'
import { useFetchEventMemberCandidates } from '../../queries/event'
import type { DepartmentItem } from '../../types/api'
import { Field } from '../../components/forms/Field'
import { EventEditor, textValue } from '../../components/publicEvent/EventEditor'

const types = [...DEPARTMENT_TYPE_ARRAY, 'ХЗ']

export function DepartmentEditor({
  eventId,
  department,
  onClose,
}: {
  eventId: number
  department?: DepartmentItem
  onClose: () => void
}) {
  const client = useQueryClient()
  const [type, setType] = useState(department?.depart_tip ?? '')
  const {
    data: instructors,
    isLoading,
    isError,
    refetch,
  } = useFetchEventMemberCandidates(eventId, ['НП', 'УТ'].includes(type))

  async function save(values: FormData) {
    const name = textValue(values, 'depart_name').trim()
    const start = textValue(values, 'depart_dates')
    const finish = textValue(values, 'depart_datef')
    if (!name) throw new Error('Укажите позывной отделения.')
    if (finish < start) throw new Error('Дата окончания не может быть раньше даты начала.')
    const data = {
      depart_tip: type,
      depart_name: name,
      depart_dates: start,
      depart_datef: finish,
      depart_inst: Number(values.get('depart_inst')) || null,
    }
    const path = `/api/eventList/${eventId}/department`
    if (department) await apiClient.post(`${path}/${department.id}`, data)
    else await apiClient.put(path, data)
    await Promise.all([
      client.invalidateQueries({ queryKey: ['event', eventId, 'department'] }),
      client.invalidateQueries({ queryKey: ['event', eventId, 'member'] }),
      client.invalidateQueries({ queryKey: ['mainPageEventList'] }),
    ])
  }

  const [instructor, setInstructor] = useState(String(department?.depart_inst ?? ''))
  const currentInstructor = instructor === String(department?.depart_inst)
  const instructorName =
    typeof department?.inst_fio === 'string' ? department.inst_fio : department?.instructor_fio
  return (
    <EventEditor
      title={department ? 'Редактировать отделение' : 'Добавить отделение'}
      editing={!!department}
      onClose={onClose}
      onSave={save}
    >
      <div className='editor-row'>
        <Field name='depart_tip' label='Тип *'>
          <select
            id='depart_tip'
            name='depart_tip'
            className='reg-input reg-icon-input'
            value={type}
            onChange={(event) => {
              const nextType = event.target.value
              if (['НП', 'УТ'].includes(nextType) && !['НП', 'УТ'].includes(type)) {
                setInstructor('')
              }
              setType(nextType)
            }}
            required
          >
            <option value='' disabled>
              Выберите тип
            </option>
            {types.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </Field>
        <Field name='depart_name' label='Позывной *'>
          <input
            id='depart_name'
            name='depart_name'
            className='reg-input'
            defaultValue={department?.depart_name}
            maxLength={100}
            required
          />
        </Field>
      </div>
      <div className='editor-row'>
        <Field name='depart_dates' label='Старт *'>
          <input
            id='depart_dates'
            name='depart_dates'
            className='reg-input'
            type='date'
            defaultValue={department?.depart_dates?.slice(0, 10)}
            required
          />
        </Field>
        <Field name='depart_datef' label='Финиш *'>
          <input
            id='depart_datef'
            name='depart_datef'
            className='reg-input'
            type='date'
            defaultValue={department?.depart_datef?.slice(0, 10)}
            required
          />
        </Field>
      </div>
      <Field name='depart_inst' label='Инструктор / тренер'>
        <select
          id='depart_inst'
          name='depart_inst'
          className='reg-input reg-icon-input'
          value={instructor}
          aria-busy={isLoading}
          onChange={(event) => setInstructor(event.target.value)}
        >
          <option value=''>Не назначен</option>
          {instructor && !instructors?.some(({ id }) => String(id) === instructor) && (
            <option value={instructor}>
              {(currentInstructor && instructorName) || `Участник №${instructor}`}
            </option>
          )}
          {instructors?.map(({ id, fio }) => (
            <option key={id} value={id}>
              {fio}
            </option>
          ))}
          {isLoading && <option disabled>Загрузка списка…</option>}
        </select>
        {isError && (
          <button
            type='button'
            className='self-start text-[#a33e16] underline'
            onClick={() => void refetch()}
          >
            Не удалось загрузить список. Повторить
          </button>
        )}
      </Field>
    </EventEditor>
  )
}
