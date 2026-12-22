import { useId, useState, type FormEvent, type ReactNode } from 'react'
import Dialog from '@mui/material/Dialog'
import { isAxiosError } from 'axios'
import { useAuth } from '../../hooks/useAuth'
import '../forms/ProfileForm.css'

export function textValue(values: FormData, name: string) {
  const value = values.get(name)
  return typeof value === 'string' ? value : ''
}

export function useCanManageEvent(event: { isHeadCoach?: boolean }) {
  const { isAuthenticated, userInfo } = useAuth()
  return isAuthenticated && (userInfo.role === 'ADMIN_ROLE' || event.isHeadCoach === true)
}

export function EventEditor({
  title,
  editing,
  submitLabel,
  submitPendingLabel = 'Сохраняем…',
  submitDisabled,
  mobileSheet,
  onClose,
  onSave,
  children,
}: {
  title: string
  editing: boolean
  submitLabel?: string
  submitPendingLabel?: string
  submitDisabled?: boolean
  mobileSheet?: boolean
  onClose: () => void
  onSave: (values: FormData) => Promise<void>
  children: ReactNode
}) {
  const titleId = useId()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || submitDisabled) return
    const values = new FormData(event.currentTarget)
    setSaving(true)
    setError('')
    try {
      await onSave(values)
      onClose()
    } catch (error) {
      if (isAxiosError<{ success?: boolean; message?: unknown }>(error)) {
        const status = error.response?.status
        const closed = status === 409 && error.response?.data?.message === 'Мероприятие закрыто'
        setError(
          closed
            ? 'Мероприятие закрыто.'
            : status === 403
              ? 'У вас нет прав на изменение этого мероприятия.'
              : status === 409
                ? 'Участник с такими датами уже добавлен.'
                : 'Не удалось сохранить изменения. Попробуйте ещё раз.',
        )
      } else {
        setError(error instanceof Error ? error.message : 'Не удалось сохранить изменения.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      maxWidth={false}
      className={mobileSheet ? 'profile-editor profile-editor-sheet' : 'profile-editor'}
      aria-labelledby={titleId}
      onClose={saving ? undefined : onClose}
    >
      <form className='registration profile-editor-form' onSubmit={(event) => void save(event)}>
        <header>
          <h2 id={titleId}>{title}</h2>
          <button type='button' aria-label='Закрыть' disabled={saving} onClick={onClose}>
            ×
          </button>
        </header>
        <div className='profile-editor-body'>
          <fieldset disabled={saving} className='m-0 flex min-w-0 flex-col gap-5 border-0 p-0'>
            {children}
          </fieldset>
          {error && (
            <div role='alert' className='rounded-md bg-[#fff0e6] p-3 text-[#a33e16]'>
              {error}
            </div>
          )}
        </div>
        <footer>
          <button type='button' disabled={saving} onClick={onClose}>
            Отмена
          </button>
          <button type='submit' disabled={saving || submitDisabled}>
            {saving ? submitPendingLabel : (submitLabel ?? (editing ? 'Сохранить' : 'Добавить'))}
          </button>
        </footer>
      </form>
    </Dialog>
  )
}
