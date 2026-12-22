import { handleAsync } from '../../utils/asyncAction'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as Yup from 'yup'
import { isAxiosError } from 'axios'
import apiClient from '../../api/api'
import { Field } from './Field'
import { PasswordInput } from './PasswordInput'
import { Button } from '../ui/button'
import next from '../../assets/registration/next.svg'

const schema = Yup.object({
  password: Yup.string().required('Поле обязательно для заполнения'),
  password_repeat: Yup.string()
    .required('Поле обязательно для заполнения')
    .oneOf([Yup.ref('password')], 'Пароли не совпадают'),
})

export function SetNewPasswordForm({ token }: { token: string }) {
  const [status, setStatus] = useState<'checking' | 'ready' | 'invalid' | 'error' | 'done'>(
    token ? 'checking' : 'invalid',
  )
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { password: '', password_repeat: '' },
  })
  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    apiClient
      .post('/api/verify-token', { token }, { signal: controller.signal })
      .then(() => {
        if (!controller.signal.aborted) setStatus('ready')
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setStatus(
            isAxiosError<{ success?: boolean; message?: unknown }>(error) &&
              error.response?.data?.success === false &&
              !error.response.data.message
              ? 'invalid'
              : 'error',
          )
      })
    return () => controller.abort()
  }, [token])

  const submit = handleSubmit(async ({ password }) => {
    try {
      await apiClient.post('/api/reset-password', { password, token })
      setStatus('done')
    } catch (error) {
      if (
        isAxiosError<{ success?: boolean; message?: unknown }>(error) &&
        error.response?.status === 400
      )
        setStatus('invalid')
      else setError('root.server', { message: 'Не удалось изменить пароль. Попробуйте ещё раз.' })
    }
  })

  if (status !== 'ready')
    return (
      <div className='reset-card' role='status'>
        {status === 'checking' && 'Проверяем ссылку…'}
        {status === 'done' && <div className='reset-success'>Пароль успешно изменён.</div>}
        {status === 'invalid' && (
          <>
            Ссылка недействительна или срок её действия истёк.
            <Link
              className='font-semibold text-[#ac4100] underline'
              to='/crm/reset-password'
              replace
            >
              Запросить новую ссылку
            </Link>
          </>
        )}
        {status === 'error' &&
          'Не удалось проверить ссылку. Обновите страницу, чтобы попробовать ещё раз.'}
      </div>
    )

  return (
    <form noValidate onSubmit={handleAsync(submit)} className='reset-card'>
      <div className='reg-section'>
        <Field name='password' label='Новый пароль' error={errors.password?.message}>
          <PasswordInput field={register('password')} placeholder='Введите новый пароль' />
        </Field>
        <Field
          name='password_repeat'
          label='Повторите пароль'
          error={errors.password_repeat?.message}
        >
          <PasswordInput field={register('password_repeat')} placeholder='Введите пароль ещё раз' />
        </Field>
      </div>
      {errors.root?.server && (
        <div role='alert' className='text-destructive'>
          {errors.root.server.message}
        </div>
      )}
      <Button className='reg-submit' type='submit' disabled={isSubmitting}>
        {isSubmitting ? 'Сохраняем…' : 'Сменить пароль'}
        <img src={next} alt='' />
      </Button>
    </form>
  )
}
