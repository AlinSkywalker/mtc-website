import { useState } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import eye from '../../assets/registration/eye.svg'
import './AuthForm.css'

export function PasswordInput({
  field,
  placeholder,
  autoComplete = 'new-password',
}: {
  field: UseFormRegisterReturn
  placeholder: string
  autoComplete?: 'new-password' | 'current-password'
}) {
  const [visible, setVisible] = useState(false)
  return (
    <div className='relative'>
      <input
        className='reg-input reg-icon-input'
        id={field.name}
        {...field}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
      />
      <button
        type='button'
        className='reg-eye'
        aria-label={field.name === 'password' ? 'Показать пароль' : 'Показать повторный пароль'}
        aria-pressed={visible}
        onClick={() => setVisible((v) => !v)}
      >
        <img src={eye} alt='' />
      </button>
    </div>
  )
}
