import { useForm } from 'react-hook-form'
import { useAuth } from '../../hooks/useAuth'
import { AuthPage } from '../../components/AuthPage'
import { Field } from '../../components/forms/Field'
import { PasswordInput } from '../../components/forms/PasswordInput'
import { Button } from '../../components/ui/button'
import next from '../../assets/registration/next.svg'
import { Link } from 'react-router-dom'
import apiClient from '../../api/api'
import { yupResolver } from '@hookform/resolvers/yup'
import * as Yup from 'yup'

interface LoginFormData {
  username: string
  password: string
}

interface LoginResponse {
  token: string
  user_id: number
  user_role: string
  user_member_id: number | null
}

const validationSchema = Yup.object({
  username: Yup.string().trim().required('Поле обязательно для заполнения'),
  password: Yup.string().required('Поле обязательно для заполнения'),
})

const defaultValues: LoginFormData = {
  username: '',
  password: '',
}

export const LoginPage = () => {
  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    register,
    setError,
  } = useForm<LoginFormData>({ defaultValues, resolver: yupResolver(validationSchema) })

  const { setIsAuthenticated, setUserInfo } = useAuth()
  const handleLogin = async (values: LoginFormData) => {
    try {
      const { data } = await apiClient.post<LoginResponse>('/api/login', values)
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
    } catch {
      setError('root.server', { message: 'Неправильный логин или пароль' })
    }
  }
  const submit = handleSubmit(handleLogin)

  return (
    <AuthPage variant='login'>
      <form
        noValidate
        onSubmit={(event) => void submit(event)}
        className='reg-card flex flex-col gap-[18px] rounded-lg bg-white px-4 py-5 md:gap-5 md:px-8 md:py-7'
      >
        <div className='reg-section'>
          <Field name='username' label='Электронная почта' error={errors.username?.message}>
            <input
              className='reg-input'
              type='email'
              autoComplete='username'
              id='username'
              placeholder='name@example.com'
              {...register('username')}
            />
          </Field>
          <Field name='password' label='Пароль' error={errors.password?.message}>
            <PasswordInput
              field={register('password')}
              placeholder='Введите пароль'
              autoComplete='current-password'
            />
          </Field>
        </div>
        <div className='flex flex-col items-center gap-3'>
          {errors.root?.server && (
            <div role='alert' className='text-destructive'>
              {errors.root.server.message}
            </div>
          )}
          <Button className='reg-submit' disabled={isSubmitting} type='submit'>
            {isSubmitting ? 'Вход…' : 'Войти'}
            <img src={next} alt='' />
          </Button>
          <Link className='font-semibold text-[#ac4100] underline' to='/crm/reset-password'>
            Восстановить пароль
          </Link>
        </div>
        <div className='h-px bg-border' />
        <div className='text-center text-muted-foreground'>
          Нет аккаунта?{' '}
          <Link className='ml-0.5 font-semibold text-[#ac4100] underline' to='/crm/register'>
            Зарегистрироваться
          </Link>
        </div>
      </form>
    </AuthPage>
  )
}
