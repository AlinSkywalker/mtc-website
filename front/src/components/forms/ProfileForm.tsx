import { handleAsync } from '../../utils/asyncAction'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as Yup from 'yup'
import { Dialog, Autocomplete, TextField } from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import PhoneInput from 'react-phone-number-input/input'
import { parsePhoneNumber } from 'react-phone-number-input'
import { format } from 'date-fns'
import { sizeClothOptions, sizeShoeOptions } from '../../constants'
import { useFetchCityDictionaryList } from '../../queries/dictionary'
import type { MemberItem, CityItem } from '../../types/api'
import { CalendarIcon } from './CalendarIcon'
import chevron from '../../assets/registration/chevron.svg'
import { Field } from './Field'
import './ProfileForm.css'

const required = 'Поле обязательно для заполнения'
const schema = Yup.object({
  fio: Yup.string().trim().required(required),
  city: Yup.object({ id: Yup.number().required(), name_city: Yup.string().required() })
    .nullable()
    .defined(),
  date_birth: Yup.date()
    .nullable()
    .defined()
    .typeError('Введите корректную дату')
    .test('birthday', required, (v) => v !== null)
    .max(new Date(), 'Дата рождения не может быть в будущем'),
  gender: Yup.string().defined(),
  size_shoe: Yup.string().defined(),
  size_cloth: Yup.string().defined(),
  tel_1: Yup.string().required(required),
  tel_2: Yup.string().defined(),
  emergency_contact: Yup.string().defined(),
  about_me: Yup.string().defined(),
})
type Values = Yup.InferType<typeof schema>
export type ProfileFormData = Omit<Values, 'city' | 'date_birth'> & {
  id: number
  memb_city: number | null
  date_birth: string
}
type Props = {
  data: MemberItem<Date | null>
  onCancel: () => void
  handleSaveProfileData: (values: ProfileFormData) => Promise<void>
}
const phone = (value?: string) => (value ? parsePhoneNumber(value, 'RU')?.number || value : '')

export function ProfileForm({ data, onCancel, handleSaveProfileData }: Props) {
  const cities = useFetchCityDictionaryList()
  const {
    control,
    register,
    handleSubmit,
    formState: { isDirty, isSubmitting, errors },
  } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: {
      fio: data.fio || '',
      city: (data.city as CityItem | null) ?? null,
      date_birth: data.date_birth ? new Date(data.date_birth) : null,
      gender: data.gender || '',
      size_shoe: data.size_shoe || '?',
      size_cloth: data.size_cloth || '?',
      tel_1: phone(data.tel_1),
      tel_2: phone(data.tel_2),
      emergency_contact: data.emergency_contact || '',
      about_me: data.about_me || '',
    },
  })
  const submit = handleSubmit(async ({ date_birth, city, ...values }) => {
    if (!date_birth || !isDirty || isSubmitting) return
    await handleSaveProfileData({
      ...values,
      id: data.id,
      date_birth: format(date_birth, 'yyyy-MM-dd'),
      memb_city: city?.id ?? null,
    })
  })
  const select = (
    name: 'gender' | 'size_shoe' | 'size_cloth',
    label: string,
    options: string[],
  ) => (
    <Field name={name} label={label}>
      <select className='reg-input reg-icon-input' id={name} {...register(name)}>
        {name === 'gender' && <option value=''>Выберите пол</option>}
        {options.map((v) => (
          <option key={v} value={v}>
            {v === '?' ? 'Не указан' : v}
          </option>
        ))}
      </select>
    </Field>
  )
  const telephone = (name: 'tel_1' | 'tel_2', label: string) => (
    <Field name={name} label={label} error={errors[name]?.message}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <PhoneInput
            {...field}
            id={name}
            className='reg-input'
            defaultCountry='RU'
            placeholder='+7 (___) ___-__-__'
            onChange={(v) => field.onChange(v || '')}
          />
        )}
      />
    </Field>
  )
  return (
    <Dialog
      open
      onClose={isSubmitting ? undefined : onCancel}
      className='profile-editor'
      maxWidth={false}
      aria-labelledby='profile-edit-title'
      aria-describedby='profile-edit-description'
    >
      <form className='registration profile-editor-form' noValidate onSubmit={handleAsync(submit)}>
        <header>
          <div>
            <h2 id='profile-edit-title'>Редактирование профиля</h2>
            <p id='profile-edit-description'>Обновите личные и контактные данные.</p>
          </div>
          <button type='button' aria-label='Закрыть' disabled={isSubmitting} onClick={onCancel}>
            ×
          </button>
        </header>
        <div className='profile-editor-body'>
          <section>
            <h3>Личные данные</h3>
            <div className='editor-row editor-name'>
              <Field name='fio' label='ФИО' error={errors.fio?.message}>
                <input id='fio' className='reg-input' autoComplete='name' {...register('fio')} />
              </Field>
              <Field
                name='city'
                label='Город'
                error={
                  cities.isError ? 'Не удалось загрузить список городов' : errors.city?.message
                }
              >
                <Controller
                  control={control}
                  name='city'
                  render={({ field }) => (
                    <Autocomplete<CityItem>
                      id='city'
                      value={field.value}
                      options={cities.data || []}
                      loading={cities.isLoading}
                      loadingText='Загрузка…'
                      noOptionsText='Город не найден'
                      popupIcon={<img src={chevron} alt='' />}
                      isOptionEqualToValue={(a, b) => a.id === b.id}
                      getOptionLabel={(city) => city.name_city}
                      onBlur={field.onBlur}
                      onChange={(_, city) =>
                        field.onChange(city ? { id: city.id, name_city: city.name_city } : null)
                      }
                      renderOption={({ key, ...props }, city) => (
                        <li key={city.id} {...props}>
                          <div>
                            {city.name_city}
                            <div className='text-xs text-muted-foreground'>
                              {[city.count_name, city.okr_name, city.sub_name]
                                .filter(Boolean)
                                .join(', ')}
                            </div>
                          </div>
                        </li>
                      )}
                      renderInput={(params) => (
                        <TextField {...params} inputRef={field.ref} placeholder='Выберите город' />
                      )}
                    />
                  )}
                />
              </Field>
            </div>
            <div className='editor-row editor-sizes'>
              <Field name='date_birth' label='Дата рождения' error={errors.date_birth?.message}>
                <Controller
                  control={control}
                  name='date_birth'
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onChange={field.onChange}
                      inputRef={field.ref}
                      disableFuture
                      format='dd.MM.yyyy'
                      enableAccessibleFieldDOMStructure={false}
                      slots={{ openPickerIcon: CalendarIcon }}
                      slotProps={{
                        textField: {
                          id: field.name,
                          onBlur: field.onBlur,
                          placeholder: 'ДД.ММ.ГГГГ',
                          error: !!errors.date_birth,
                          fullWidth: true,
                        },
                      }}
                    />
                  )}
                />
              </Field>
              {select('gender', 'Пол', ['М', 'Ж'])}
              {select('size_shoe', 'Размер обуви', sizeShoeOptions)}
              {select('size_cloth', 'Размер одежды', sizeClothOptions)}
            </div>
          </section>
          <section>
            <h3>Контактные данные</h3>
            <div className='editor-row'>
              <Field name='memb_email' label='Электронная почта'>
                <input
                  className='reg-input'
                  id='memb_email'
                  readOnly
                  value={data.memb_email || String(data.login || '')}
                />
              </Field>
              {telephone('tel_1', 'Основной телефон')}
              <Field name='emergency_contact' label='Экстренный контакт'>
                <input
                  id='emergency_contact'
                  className='reg-input'
                  {...register('emergency_contact')}
                />
              </Field>
              {telephone('tel_2', 'Телефон экстренного контакта')}
            </div>
          </section>
          <Field name='about_me' label='О себе'>
            <textarea
              id='about_me'
              className='reg-input'
              placeholder='Расскажите о себе'
              {...register('about_me')}
            />
          </Field>
        </div>
        <footer>
          <button type='button' onClick={onCancel} disabled={isSubmitting}>
            Отменить
          </button>
          <button type='submit' disabled={!isDirty || isSubmitting}>
            {isSubmitting ? 'Сохранение…' : 'Сохранить'}
          </button>
        </footer>
      </form>
    </Dialog>
  )
}
