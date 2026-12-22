import type { ComponentProps } from 'react'
import '../../components/forms/AuthForm.css'

type Props = Pick<
  ComponentProps<'input'>,
  'name' | 'checked' | 'disabled' | 'onChange' | 'onBlur' | 'ref'
>

export function ActivitySharingCheckbox(props: Props) {
  return (
    <label className='flex cursor-pointer items-center gap-2.5 text-muted-foreground'>
      <input {...props} type='checkbox' className='reg-check' />
      <span>
        Я согласен, что другие зарегистрированные пользователи смогут видеть в моей карточке
        восхождения, зачёты, тренировки, разряды, категории и мероприятия.
      </span>
    </label>
  )
}
