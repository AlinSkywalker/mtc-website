import { handleAsync } from '../../utils/asyncAction'
import { Dialog } from '@mui/material'
import { useForm, useWatch } from 'react-hook-form'
import { useFetchEquipmentTypeList, useFetchStorageList } from '../../queries/equipment'
import type { EquipmentItem } from '../../types/api'
import { Field } from './Field'
import './ProfileForm.css'
import './EquipmentForm.css'

export type EquipmentValues = Pick<
  EquipmentItem,
  'equip_name' | 'equip' | 'quantity' | 'loss' | 'equip_storage'
>
type Fields = EquipmentValues & { category: string }
export const categoryLabel = (name?: string) => (name === 'Шмотки' ? 'Одежда' : name || 'Прочее')
const required = 'Поле обязательно для заполнения'
type Props = {
  item: EquipmentItem | null
  busy: boolean
  onCancel: () => void
  onSave: (values: EquipmentValues) => void
}

export function EquipmentForm({ item, busy, onCancel, onSave }: Props) {
  const types = useFetchEquipmentTypeList()
  const storage = useFetchStorageList()
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<Fields>({
    defaultValues: {
      category: item ? categoryLabel(item.category) : '',
      equip: item?.equip || 0,
      equip_name: item?.equip_name || '',
      quantity: item?.quantity ?? 1,
      equip_storage: item?.equip_storage || 0,
      loss: !!item?.loss,
    },
  })
  const [category, equip, equipmentStorage] = useWatch({
    control,
    name: ['category', 'equip', 'equip_storage'],
  })
  const categories = [...new Set(types.data?.map((t) => categoryLabel(t.equip_type)))]
  const options = types.data?.filter((t) => categoryLabel(t.equip_type) === category)
  const failed = types.isError || storage.isError
  const submit = handleSubmit(({ category, ...values }) => {
    if (!busy) onSave({ ...values, equip_name: values.equip_name.trim() })
  })
  return (
    <Dialog
      className='profile-editor equipment-editor'
      open
      onClose={busy ? undefined : onCancel}
      maxWidth={false}
      aria-labelledby='equipment-title'
      aria-describedby='equipment-description'
    >
      <form className='registration profile-editor-form' noValidate onSubmit={handleAsync(submit)}>
        <header>
          <div>
            <h2 id='equipment-title'>
              {item ? 'Редактирование снаряжения' : 'Добавить снаряжение'}
            </h2>
            <p id='equipment-description'>
              {item
                ? 'Измените данные существующей позиции.'
                : 'Добавьте новую позицию в список снаряжения.'}
            </p>
          </div>
          <button type='button' aria-label='Закрыть' disabled={busy} onClick={onCancel}>
            ×
          </button>
        </header>
        <div className='profile-editor-body'>
          {failed && (
            <div role='alert' className='text-destructive'>
              Не удалось загрузить справочники.{' '}
              <button
                type='button'
                className='underline'
                onClick={() => {
                  void types.refetch()
                  void storage.refetch()
                }}
              >
                Повторить
              </button>
            </div>
          )}
          <div className='editor-row'>
            <Field name='category' label='Категория' error={errors.category?.message}>
              <select
                className='reg-input reg-icon-input'
                id='category'
                value={category}
                required
                {...register('category', { required, onChange: () => setValue('equip', 0) })}
              >
                <option disabled value=''>
                  Выберите категорию
                </option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field name='equip' label='Тип снаряжения' error={errors.equip?.message}>
              <select
                className='reg-input reg-icon-input'
                id='equip'
                disabled={!category}
                value={equip}
                {...register('equip', {
                  valueAsNumber: true,
                  validate: (v) => options?.some((t) => t.id === v) || required,
                })}
              >
                <option disabled value={0}>
                  Выберите тип
                </option>
                {options?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.equip_name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field name='equip_name' label='Название' error={errors.equip_name?.message}>
            <input
              className='reg-input'
              id='equip_name'
              placeholder='Введите название'
              maxLength={100}
              {...register('equip_name', { validate: (v) => !!v.trim() || required })}
            />
          </Field>
          <div className='editor-row equipment-count'>
            <Field name='quantity' label='Количество' error={errors.quantity?.message}>
              <input
                type='number'
                className='reg-input'
                min={1}
                step={1}
                id='quantity'
                {...register('quantity', {
                  valueAsNumber: true,
                  validate: (v) => (Number.isInteger(v) && v > 0) || 'Введите целое число от 1',
                })}
              />
            </Field>
            <Field name='equip_storage' label='Склад'>
              <select
                className='reg-input reg-icon-input'
                id='equip_storage'
                value={equipmentStorage}
                {...register('equip_storage', { valueAsNumber: true })}
              >
                <option value={0}>Выберите склад</option>
                {storage.data?.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.stor_name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <label className='flex items-center gap-2 font-medium'>
            <input type='checkbox' className='reg-check' {...register('loss')} />
            Утеряно
          </label>
        </div>
        <footer>
          <button type='button' disabled={busy} onClick={onCancel}>
            Отменить
          </button>
          <button type='submit' disabled={busy || !types.data || !storage.data}>
            {busy ? 'Сохранение…' : item ? 'Сохранить' : 'Добавить'}
          </button>
        </footer>
      </form>
    </Dialog>
  )
}
