import { Dialog } from '@mui/material'
import { Controller, type UseFormReturn } from 'react-hook-form'
import type { DepartmentPlanFormData } from '../../components/eventTabs/dialogs/EventDepartmentPlanDialog'
import { DEPARTMENT_PLAN_TYPES } from '../../constants'
import type { DepartmentItem } from '../../types/api'
import { Field } from '../../components/forms/Field'
import { dateLabel } from '../../components/publicEvent/shared'
import '../../components/forms/ProfileForm.css'
import '../../components/forms/EquipmentForm.css'

type Option = { id: number; name: string; comp?: string; head?: number }
type Props = {
  form: UseFormReturn<DepartmentPlanFormData>
  department: DepartmentItem
  date: string
  editing: boolean
  laboratories?: Option[]
  summits: Option[]
  routes: Option[]
  members: Option[]
  onCancel: () => void
  onSubmit: React.FormEventHandler<HTMLFormElement>
}

const selectStyle = 'reg-input reg-icon-input'

export function PublicPlanForm({
  form,
  department,
  date,
  editing,
  laboratories,
  summits,
  routes,
  members,
  onCancel,
  onSubmit,
}: Props) {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form
  const type = watch('type')
  const summit = watch('mount_id')
  const optionField = (
    id: 'laba' | 'mount_id' | 'route_id' | 'ascent_head_id',
    name: 'laba_name' | 'mount_name' | 'rout_name' | 'ascent_head_fio',
    label: string,
    options: Option[],
    placeholder: string,
  ) => (
    <Field name={id} label={label} error={errors[name]?.message}>
      <Controller
        name={id}
        control={control}
        render={({ field }) => (
          <select
            {...field}
            id={id}
            className={selectStyle}
            disabled={isSubmitting || (id === 'route_id' && !summit)}
            aria-invalid={!!errors[name]}
            onChange={(event) => {
              const selected = options.find((option) => String(option.id) === event.target.value)
              field.onChange(selected?.id ?? '')
              setValue(name, selected?.name ?? '', { shouldValidate: true })
              if (id === 'mount_id') {
                setValue('route_id', '')
                setValue('rout_name', '')
              }
            }}
          >
            <option value=''>{placeholder}</option>
            {Boolean(field.value) && !options.some((o) => o.id === field.value) && (
              <option value={field.value}>{form.getValues(name)}</option>
            )}
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {[option.name, option.comp, option.head].filter(Boolean).join(' · ')}
              </option>
            ))}
          </select>
        )}
      />
    </Field>
  )
  return (
    <Dialog
      open
      className='profile-editor plan-editor'
      maxWidth={false}
      onClose={isSubmitting ? undefined : onCancel}
      aria-labelledby='plan-title'
      aria-describedby='plan-description'
    >
      <form className='registration profile-editor-form' onSubmit={onSubmit} noValidate>
        <header>
          <div>
            <h2 id='plan-title'>{editing ? 'Редактировать план' : 'Добавить план'}</h2>
            <p id='plan-description'>
              Отделение «{[department.depart_tip, department.depart_name].filter(Boolean).join(' ')}
              »
            </p>
          </div>
          <button type='button' aria-label='Закрыть' disabled={isSubmitting} onClick={onCancel}>
            ×
          </button>
        </header>
        <div className='profile-editor-body'>
          <div className='editor-row'>
            <Field name='plan-date' label='Дата'>
              <input id='plan-date' className='reg-input' value={dateLabel(date)} readOnly />
            </Field>
            <Field name='plan-type' label='Тип плана *' error={errors.type?.message}>
              <select
                id='plan-type'
                className={selectStyle}
                required
                disabled={isSubmitting}
                {...register('type')}
              >
                <option value=''>Выберите тип</option>
                {DEPARTMENT_PLAN_TYPES.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </Field>
          </div>
          {laboratories &&
            optionField(
              'laba',
              'laba_name',
              type === 'Занятие' ? 'Лаборатория *' : 'Лаборатория',
              laboratories,
              'Выберите лабораторию',
            )}
          {type === 'Восхождение' && (
            <>
              {optionField('mount_id', 'mount_name', 'Гора *', summits, 'Выберите гору')}
              {optionField(
                'route_id',
                'rout_name',
                'Маршрут *',
                routes,
                summit ? 'Выберите маршрут' : 'Сначала выберите гору',
              )}
              {optionField(
                'ascent_head_id',
                'ascent_head_fio',
                'Руководитель восхождения',
                members,
                'Выберите руководителя',
              )}
            </>
          )}
          <Field name='plan-comment' label='Комментарий'>
            <textarea
              className='reg-input'
              id='plan-comment'
              placeholder='Добавьте подробности плана'
              disabled={isSubmitting}
              {...register('comment')}
            />
          </Field>
          {errors.root?.message && (
            <p role='alert' className='text-destructive'>
              {errors.root.message}
            </p>
          )}
        </div>
        <footer>
          <button type='button' disabled={isSubmitting} onClick={onCancel}>
            Отмена
          </button>
          <button type='submit' disabled={isSubmitting}>
            {isSubmitting ? 'Сохранение…' : editing ? 'Сохранить' : 'Добавить'}
          </button>
        </footer>
      </form>
    </Dialog>
  )
}
