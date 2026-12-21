import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { DEPARTMENT_TYPE_ARRAY } from '../../constants'
import {
  createApplication,
  deleteApplication,
  invalidateApplicationLists,
  updateApplication,
} from '../../queries/application'
import type { ApplicationListItem } from '../../types/api'
import { Field } from '../../components/forms/Field'
import { EventEditor, textValue } from '../../components/publicEvent/EventEditor'
import { ApplicantFields } from './ApplicantFields'

export type ApplicationSelection =
  | { kind: 'create' }
  | { kind: 'edit' | 'delete'; item: ApplicationListItem }

export function ApplicationEditor({
  selection,
  onClose,
}: {
  selection: ApplicationSelection
  onClose: () => void
}) {
  const client = useQueryClient()
  const item = selection.kind === 'create' ? undefined : selection.item

  async function save(values: FormData) {
    if (selection.kind === 'delete') {
      await deleteApplication(selection.item.id)
      await invalidateApplicationLists(client, selection.item.event)
      return
    }

    const date_start = textValue(values, 'date_start')
    const date_finish = textValue(values, 'date_finish')
    const department_type = DEPARTMENT_TYPE_ARRAY.find(
      (type) => type === values.get('department_type'),
    )
    if (!date_start || !date_finish || !department_type)
      throw new Error('Заполните обязательные поля.')
    if (date_finish < date_start) throw new Error('Дата выезда не может быть раньше даты заезда.')
    const fields = { date_start, date_finish, department_type }

    if (item) {
      try {
        await updateApplication(item.id, fields)
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 409) {
          void invalidateApplicationLists(client, item.event)
          throw new Error('Заявка уже принята. Изменить её нельзя.', { cause: error })
        }
        throw error
      }
      await invalidateApplicationLists(client, item.event)
    } else {
      const eventId = Number(values.get('eventId'))
      const member = Number(values.get('member'))
      if (!eventId || !member) throw new Error('Выберите мероприятие и участника.')
      await createApplication({ ...fields, eventId, member })
      await invalidateApplicationLists(client, eventId)
    }
  }

  if (selection.kind === 'delete') {
    return (
      <EventEditor
        title='Удалить заявку'
        editing
        submitLabel='Удалить'
        onClose={onClose}
        onSave={save}
      >
        <p>
          Удалить заявку участника {selection.item.fio || `№${selection.item.member}`} на
          мероприятие «{selection.item.event_name || `№${selection.item.event}`}»?
        </p>
      </EventEditor>
    )
  }
  return (
    <EventEditor
      title={item ? 'Редактировать заявку' : 'Добавить заявку'}
      editing={!!item}
      onClose={onClose}
      onSave={save}
    >
      {item ? (
        <p>
          {item.fio} · {item.event_name}
        </p>
      ) : (
        <ApplicantFields />
      )}
      <div className='editor-row'>
        <Field name='application-arrival' label='Дата заезда *'>
          <input
            id='application-arrival'
            name='date_start'
            type='date'
            className='reg-input'
            defaultValue={item?.date_start}
            required
          />
        </Field>
        <Field name='application-departure' label='Дата выезда *'>
          <input
            id='application-departure'
            name='date_finish'
            type='date'
            className='reg-input'
            defaultValue={item?.date_finish}
            required
          />
        </Field>
      </div>
      <Field name='application-department-type' label='Тип отделения *'>
        <select
          id='application-department-type'
          name='department_type'
          className='reg-input reg-icon-input'
          defaultValue={item?.department_type ?? ''}
          required
        >
          <option value='' disabled>
            Выберите тип
          </option>
          {DEPARTMENT_TYPE_ARRAY.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </Field>
    </EventEditor>
  )
}
