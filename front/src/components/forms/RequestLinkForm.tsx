import { handleAsync } from '../../utils/asyncAction'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as Yup from 'yup'
import apiClient from '../../api/api'
import { Field } from './Field'
import { Button } from '../ui/button'
import next from '../../assets/registration/next.svg'

const schema = Yup.object({
  username: Yup.string()
    .trim()
    .email('Введите корректный адрес электронной почты')
    .required('Поле обязательно для заполнения'),
})

export function RequestLinkForm() {
  const [sent, setSent] = useState(false)
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema), defaultValues: { username: '' } })
  const hasEmail = Boolean(useWatch({ control, name: 'username' }).trim())
  const submit = handleSubmit(async ({ username }) => {
    if (sent) return
    try {
      await apiClient.post('/api/reset-password', { username })
      setSent(true)
    } catch {
      setError('root.server', { message: 'Не удалось отправить письмо. Попробуйте ещё раз.' })
    }
  })
  return (
    <form noValidate onSubmit={handleAsync(submit)} className='reset-card'>
      <Field name='username' label='Электронная почта' error={errors.username?.message}>
        <input
          className='reg-input'
          id='username'
          type='email'
          autoComplete='username'
          placeholder='name@example.com'
          readOnly={sent || isSubmitting}
          {...register('username')}
        />
      </Field>
      <Button type='submit' disabled={!hasEmail || sent || isSubmitting} className='reg-submit'>
        {isSubmitting ? 'Отправляем…' : 'Восстановить пароль'}
        {!sent && <img src={next} alt='' />}
      </Button>
      {sent && (
        <div role='status' className='reset-success'>
          <strong className='text-[15px] font-semibold'>Письмо отправлено</strong>
          <span>
            Ссылка для восстановления пароля отправлена на указанную почту. Проверьте входящие и
            папку «Спам».
          </span>
        </div>
      )}
      {errors.root?.server && (
        <div role='alert' className='text-destructive'>
          {errors.root.server.message}
        </div>
      )}
    </form>
  )
}
