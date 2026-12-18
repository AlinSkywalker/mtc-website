import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { yupResolver } from '@hookform/resolvers/yup'
import * as Yup from 'yup'
import apiClient from '../api/api'
import { AuthPage } from '../components/AuthPage'
import { Field } from '../components/forms/AuthFields'
import { SetNewPasswordForm } from '../components/forms/SetNewPasswordForm'
import { Button } from '../components/ui/button'
import next from '../assets/registration/next.svg'

const schema = Yup.object({
  username: Yup.string()
    .trim()
    .email('Введите корректный адрес электронной почты')
    .required('Поле обязательно для заполнения'),
})

function RequestLinkForm() {
  const [sent, setSent] = useState(false)
  const {
    register,
    watch,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema), defaultValues: { username: '' } })
  const hasEmail = Boolean(watch('username').trim())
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
    <form noValidate onSubmit={submit} className='reset-card'>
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

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  return (
    <AuthPage variant={token === null ? 'reset' : 'password'}>
      {token === null ? <RequestLinkForm /> : <SetNewPasswordForm key={token} token={token} />}
    </AuthPage>
  )
}
