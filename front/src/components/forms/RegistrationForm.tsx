import { ActivitySharingCheckbox } from '../../publicZone/profile/ActivitySharingCheckbox'
import { handleAsync } from '../../utils/asyncAction'
import { Field } from './Field'
import { PasswordInput } from './PasswordInput'
import { Link } from 'react-router-dom'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Autocomplete, TextField } from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { format } from 'date-fns'
import * as Yup from 'yup'
import PhoneInput from 'react-phone-number-input/input'
import { useAuth } from '../../hooks/useAuth'
import { useFetchCityDictionaryList } from '../../queries/dictionary'
import type { AuthResponse, CityItem } from '../../types/api'
import apiClient from '../../api/api'
import { Button } from '../ui/button'
import { CalendarIcon } from './CalendarIcon'
import chevron from '../../assets/registration/chevron.svg'
import next from '../../assets/registration/next.svg'

const required = 'Поле обязательно для заполнения'
const schema = Yup.object({
  email: Yup.string().trim().email('Введите корректный адрес электронной почты').required(required),
  fio: Yup.string()
    .trim()
    .transform((value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ') : value))
    .required(required),
  tel_1: Yup.string().required(required),
  date_birth: Yup.date()
    .nullable()
    .defined()
    .typeError('Введите корректную дату')
    .test('birthday', required, (value) => value !== null)
    .max(new Date(), 'Дата рождения не может быть в будущем'),
  gender: Yup.string().required(required),
  city: Yup.object({ id: Yup.number().required(), name_city: Yup.string().required() })
    .nullable()
    .defined(),
  password: Yup.string().required(required),
  password_repeat: Yup.string()
    .required(required)
    .oneOf([Yup.ref('password')], 'Пароли не совпадают'),
  share_activity: Yup.boolean().defined(),
  personal_data_consent: Yup.boolean()
    .defined()
    .oneOf([true], 'Подтвердите согласие на обработку данных'),
})

type Values = Yup.InferType<typeof schema>
const defaultValues: Values = {
  email: '',
  fio: '',
  tel_1: '',
  date_birth: null,
  gender: '',
  city: null,
  password: '',
  password_repeat: '',
  personal_data_consent: false,
  share_activity: false,
}

export function RegistrationForm() {
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ defaultValues, resolver: yupResolver(schema) })
  const { setIsAuthenticated, setUserInfo } = useAuth()
  const cities = useFetchCityDictionaryList()
  const consent = useWatch({ control, name: 'personal_data_consent' })
  const submit = handleSubmit(async (values) => {
    if (!values.date_birth) return
    try {
      const { data } = await apiClient.post<AuthResponse>('/api/register', {
        ...values,
        date_birth: format(values.date_birth, 'yyyy-MM-dd'),
      })
      localStorage.setItem('token', data.token)
      setUserInfo({
        id: data.user_id,
        role: data.user_role,
        memberId: data.user_member_id ?? -1,
        isClubMember: false,
        isBoardMember: false,
        isHeadCoach: false,
      })
      setIsAuthenticated(true)
    } catch (error) {
      const message = (error as { response?: { data?: { message?: unknown } } }).response?.data
        ?.message
      setError('root.server', {
        message:
          typeof message === 'string'
            ? message
            : 'Не удалось зарегистрироваться. Попробуйте ещё раз.',
      })
    }
  })
  return (
    <form
      noValidate
      onSubmit={handleAsync(submit)}
      className='reg-card signup-card flex flex-col gap-[18px] rounded-lg bg-white px-4 py-5 md:gap-5 md:px-8 md:py-7'
    >
      <section className='reg-section'>
        <h2>Контактные данные</h2>
        <div className='reg-pair'>
          <Field name='email' label='Электронная почта' error={errors.email?.message}>
            <input
              className='reg-input'
              id='email'
              type='email'
              autoComplete='email'
              placeholder='name@example.com'
              {...register('email')}
            />
          </Field>
          <Field name='tel_1' label='Основной телефон' error={errors.tel_1?.message}>
            <Controller
              control={control}
              name='tel_1'
              render={({ field }) => (
                <PhoneInput
                  {...field}
                  id='tel_1'
                  className='reg-input'
                  defaultCountry='RU'
                  autoComplete='tel'
                  placeholder='+7 (___) ___-__-__'
                  onChange={(value) => field.onChange(value || '')}
                />
              )}
            />
          </Field>
        </div>
      </section>
      <div className='h-px bg-border' />
      <section className='reg-section'>
        <h2>Личные данные</h2>
        <Field name='fio' label='ФИО' error={errors.fio?.message}>
          <input
            className='reg-input'
            id='fio'
            autoComplete='name'
            placeholder='Фамилия Имя Отчество'
            {...register('fio')}
          />
        </Field>
        <div className='reg-pair'>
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
          <Field name='gender' label='Пол' error={errors.gender?.message}>
            <div className='relative'>
              <select
                id='gender'
                className='reg-input reg-icon-input appearance-none'
                required
                {...register('gender')}
              >
                <option disabled value=''>
                  Выберите пол
                </option>
                <option value='М'>Мужской</option>
                <option value='Ж'>Женский</option>
              </select>
              <img
                className='pointer-events-none absolute top-1/2 right-3 -translate-y-1/2'
                src={chevron}
                alt=''
              />
            </div>
          </Field>
        </div>
        <Field
          name='city'
          label='Город'
          error={cities.isError ? 'Не удалось загрузить список городов' : errors.city?.message}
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
                getOptionKey={(city) => city.id}
                renderOption={(
                  { key, ...props }: React.HTMLAttributes<HTMLLIElement> & { key?: unknown },
                  city,
                ) => (
                  <li
                    key={typeof key === 'string' || typeof key === 'number' ? key : city.id}
                    {...props}
                  >
                    <div>
                      {city.name_city}
                      <div className='text-xs text-muted-foreground'>
                        {[city.count_name, city.okr_name, city.sub_name].filter(Boolean).join(', ')}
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
      </section>
      <div className='h-px bg-border' />
      <section className='reg-section'>
        <h2>Пароль</h2>
        <div className='reg-pair'>
          <Field name='password' label='Пароль' error={errors.password?.message}>
            <PasswordInput field={register('password')} placeholder='Введите пароль' />
          </Field>
          <Field
            name='password_repeat'
            label='Повторите пароль'
            error={errors.password_repeat?.message}
          >
            <PasswordInput
              field={register('password_repeat')}
              placeholder='Введите пароль ещё раз'
            />
          </Field>
        </div>
      </section>
      <div className='h-px bg-border' />
      <div className='flex flex-col gap-4'>
        <label className='flex cursor-pointer items-start gap-2.5 text-muted-foreground'>
          <input type='checkbox' className='reg-check' {...register('personal_data_consent')} />
          <span>
            Даю согласие на{' '}
            <Link
              className='text-[#ac4100] underline'
              to='/personalDataConsent'
              target='_blank'
              rel='noopener'
            >
              обработку своих персональных данных
            </Link>
          </span>
        </label>
        <ActivitySharingCheckbox {...register('share_activity')} />
        {errors.root?.server && (
          <div role='alert' className='text-destructive'>
            {errors.root.server.message}
          </div>
        )}
        <Button className='reg-submit' disabled={!consent || isSubmitting} type='submit'>
          {isSubmitting ? 'Регистрация…' : 'Зарегистрироваться'}
          <img src={next} alt='' />
        </Button>
        <div className='text-center text-muted-foreground'>
          Уже есть аккаунт?{' '}
          <Link className='ml-0.5 font-semibold text-[#ac4100] underline' to='/crm/login'>
            Войти
          </Link>
        </div>
      </div>
    </form>
  )
}
