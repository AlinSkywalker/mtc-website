import { Dialog } from '@mui/material'
import type { ReactNode } from 'react'
import { dateLabel } from '../../components/publicEvent/shared'
import type { Props } from './planResultForm'

export function Frame({
  plan,
  onClose,
  busy = false,
  error = false,
  children,
  actions,
}: Props & {
  busy?: boolean
  error?: boolean
  children: ReactNode
  actions?: ReactNode
}) {
  const title =
    plan.type === 'Восхождение'
      ? 'Результат восхождения'
      : plan.type === 'Лекция'
        ? 'Результат лекции'
        : plan.type === 'Практика'
          ? 'Результат практики'
          : 'Результат занятия'
  return (
    <Dialog
      open
      maxWidth={false}
      className='profile-editor plan-editor'
      onClose={busy ? undefined : onClose}
      aria-labelledby='result-title'
      aria-describedby='result-description'
    >
      <div className='registration profile-editor-form'>
        <header>
          <div>
            <h2 id='result-title'>{title}</h2>
            <p id='result-description'>
              {[
                dateLabel(plan.start),
                plan.mount_name,
                plan.rout_name,
                plan.rout_comp,
                plan.laba_name,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <button type='button' aria-label='Закрыть' disabled={busy} onClick={onClose}>
            ×
          </button>
        </header>
        <div className='profile-editor-body'>{children}</div>
        {error && (
          <div role='alert' className='px-4 pb-3 text-destructive'>
            Не удалось сохранить результат. Попробуйте ещё раз.
          </div>
        )}
        <footer className='flex-wrap'>
          <button type='button' disabled={busy} onClick={onClose}>
            Отмена
          </button>
          {actions}
        </footer>
      </div>
    </Dialog>
  )
}
