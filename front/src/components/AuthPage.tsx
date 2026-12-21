import { Link } from 'react-router-dom'
import { Fragment, type ReactNode } from 'react'
import back from '../assets/registration/back.svg'

const content = {
  login: ['Вход', 'Войдите в аккаунт ЦАП.'],
  register: ['Регистрация', 'Создайте аккаунт, чтобы записываться на мероприятия ЦАП.'],
  reset: [
    <Fragment key='reset-title'>
      Восстановление
      <br />
      пароля
    </Fragment>,
    'Укажите почту, которую использовали при регистрации.',
  ],
  password: ['Новый пароль', 'Придумайте новый пароль для аккаунта ЦАП.'],
}

export function AuthPage({
  variant,
  children,
}: {
  variant: keyof typeof content
  children: ReactNode
}) {
  const [title, description] = content[variant]
  const compact = variant !== 'register'
  const recovery = variant === 'reset' || variant === 'password'
  return (
    <main
      className={`registration min-h-[calc(100svh-57px)] md:min-h-[calc(100svh-65px)] bg-background px-4 pt-6 pb-9 md:px-10 md:pb-14 ${compact ? 'md:pt-[52px]' : 'md:pt-10'}`}
    >
      <div
        className={`mx-auto flex flex-col gap-5 md:gap-6 ${compact ? 'max-w-[480px]' : 'max-w-[704px]'}`}
      >
        <Link
          to={recovery ? '/crm/login' : '/'}
          className='inline-flex w-fit items-center gap-2 font-medium text-muted-foreground no-underline hover:underline'
        >
          <img src={back} alt='' />
          {recovery ? 'Ко входу' : 'На главную'}
        </Link>
        <div className='flex flex-col gap-2'>
          <h1
            className={`m-0 font-display font-bold tracking-[-0.4px] uppercase md:tracking-[-0.9px] ${variant === 'reset' ? 'text-[min(6.15vw,24px)] leading-[32px] md:text-[36px] md:leading-[44px]' : 'text-[clamp(20px,6.67vw,26px)] leading-[34px] md:text-[40px] md:leading-[48px]'}`}
          >
            {title}
          </h1>
          <p className='m-0 text-[15px] leading-[22px] text-muted-foreground md:text-[17px] md:leading-[26px]'>
            {description}
          </p>
        </div>
        {children}
      </div>
    </main>
  )
}
