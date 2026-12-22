import { handleAsync } from '../../../utils/asyncAction'
import { Dialog } from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers'
import { useQueryClient } from '@tanstack/react-query'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { isValid } from 'date-fns'
import { useSnackbar } from 'notistack'
import apiClient from '../../../api/api'
import { useAuth } from '../../../hooks/useAuth'
import { useFetchEventDepartmentList } from '../../../queries/eventDepartment'
import { invalidateApplicationLists } from '../../../queries/application'
import { DEPARTMENT_TYPE_ARRAY } from '../../../constants'
import type { EventItem } from '../../../types/api'
import { Field } from '../../forms/Field'
import { dateLabel } from '../../publicEvent/shared'
import { CalendarIcon } from '../../forms/CalendarIcon'
import '../../forms/ProfileForm.css'
import './EventApplicationDialog.css'

type Fields = {
  department: string
  departmentType: string
  start: Date | null
  finish: Date | null
}
type Props = { event: EventItem<string | Date>; onClose: () => void }

export function EventApplicationDialog({ event, onClose }: Props) {
  const { userInfo } = useAuth()
  const { enqueueSnackbar } = useSnackbar()
  const client = useQueryClient()
  const query = useFetchEventDepartmentList(event.id)
  const departments = query.data?.filter((d) => d.depart_tip && d.depart_tip !== 'ХЗ') ?? []
  const {
    register,
    control,
    setValue,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Fields>({
    defaultValues: { department: '', departmentType: '', start: null, finish: null },
  })
  const [department, departmentType, start, finish] = useWatch({
    control,
    name: ['department', 'departmentType', 'start', 'finish'],
  })
  const selected = departments.find((d) => String(d.id) === department)
  const reversed = !!(start && finish && start > finish)
  const valid = selected
    ? !!selected.depart_tip &&
      dateLabel(selected.depart_dates) !== '—' &&
      dateLabel(selected.depart_datef) !== '—'
    : !!departmentType && isValid(start) && isValid(finish) && !reversed
  const submit = handleSubmit(async (values) => {
    if (!valid || isSubmitting) return
    try {
      await apiClient.put(`/api/eventList/${event.id}/eventApplication`, {
        department: selected?.id ?? null,
        date_start: dateLabel(selected?.depart_dates ?? values.start ?? undefined, 'yyyy-MM-dd'),
        date_finish: dateLabel(selected?.depart_datef ?? values.finish ?? undefined, 'yyyy-MM-dd'),
        department_type: selected?.depart_tip ?? values.departmentType,
        member: userInfo.memberId,
      })
    } catch {
      setError('root.server', { message: 'Не удалось отправить заявку. Попробуйте ещё раз.' })
      return
    }
    void invalidateApplicationLists(client, event.id)
    enqueueSnackbar('Заявка отправлена', { variant: 'success' })
    onClose()
  })
  const dateField = (name: 'start' | 'finish', label: string) => {
    const value = name === 'start' ? start : finish
    const error =
      value && !isValid(value)
        ? 'Введите корректную дату'
        : name === 'finish' && reversed
          ? 'Дата выезда раньше даты заезда'
          : undefined
    return (
      <Field name={name} label={label} error={error}>
        <Controller
          control={control}
          name={name}
          render={({ field }) => (
            <DatePicker
              value={field.value}
              onChange={(date) => {
                setValue('department', '')
                field.onChange(date)
              }}
              inputRef={field.ref}
              format='dd.MM.yyyy'
              enableAccessibleFieldDOMStructure={false}
              slots={{ openPickerIcon: CalendarIcon }}
              slotProps={{
                textField: {
                  id: name,
                  onBlur: field.onBlur,
                  placeholder: 'ДД.ММ.ГГГГ',
                  error: !!error,
                  fullWidth: true,
                },
              }}
            />
          )}
        />
      </Field>
    )
  }
  return (
    <Dialog
      open
      maxWidth={false}
      className='profile-editor application-dialog'
      onClose={isSubmitting ? undefined : onClose}
      aria-labelledby='application-title'
      aria-describedby='application-event'
    >
      <form className='registration profile-editor-form' onSubmit={handleAsync(submit)} noValidate>
        <header>
          <div>
            <h2 id='application-title'>Заявка на участие</h2>
            <p id='application-event'>
              {event.event_name} · {dateLabel(event.event_start)}–{dateLabel(event.event_finish)}
            </p>
          </div>
          <button type='button' aria-label='Закрыть' onClick={onClose} disabled={isSubmitting}>
            ×
          </button>
        </header>
        <div className='profile-editor-body'>
          <Field
            name='department'
            label='Подходящее отделение'
            error={
              query.isError
                ? 'Не удалось загрузить отделения'
                : selected && !valid
                  ? 'Даты отделения не указаны'
                  : undefined
            }
          >
            <select
              id='department'
              className='reg-input reg-icon-input'
              disabled={!departments.length}
              {...register('department', {
                onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
                  if (e.target.value) {
                    setValue('departmentType', '')
                    setValue('start', null)
                    setValue('finish', null)
                  }
                },
              })}
            >
              <option value=''>
                {query.isLoading
                  ? 'Загрузка…'
                  : !departments.length
                    ? 'Нет доступных отделений'
                    : 'Выберите отделение'}
              </option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {[d.depart_tip, d.depart_name].filter(Boolean).join(' ')} ·{' '}
                  {dateLabel(d.depart_dates)}–{dateLabel(d.depart_datef)}
                  {d.inst_fio ? ' · Инструктор: ' + d.inst_fio : ''}
                </option>
              ))}
            </select>
          </Field>
          <div className='application-divider'>или</div>
          <section>
            <h3>Укажите тип отделения и свои даты</h3>
            <Field name='departmentType' label='Тип отделения'>
              <select
                id='departmentType'
                className='reg-input reg-icon-input'
                {...register('departmentType', { onChange: () => setValue('department', '') })}
              >
                <option value=''>Выберите тип отделения</option>
                {DEPARTMENT_TYPE_ARRAY.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </Field>
            <div className='editor-row'>
              {dateField('start', 'Дата заезда')}
              {dateField('finish', 'Дата выезда')}
            </div>
          </section>
          {errors.root?.server && (
            <div role='alert' className='text-destructive'>
              {errors.root.server.message}
            </div>
          )}
        </div>
        <footer>
          <button type='button' onClick={onClose} disabled={isSubmitting}>
            Отмена
          </button>
          <button type='submit' disabled={!valid || isSubmitting}>
            {isSubmitting ? 'Отправляем…' : 'Отправить заявку'}
          </button>
        </footer>
      </form>
    </Dialog>
  )
}
