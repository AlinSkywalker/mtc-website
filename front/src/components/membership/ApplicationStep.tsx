import { handleAsync } from '../../utils/asyncAction'
import { useForm } from 'react-hook-form'
import { isAxiosError } from 'axios'
import apiClient from '../../api/api'
import { Button } from '../ui/button'
import { card, Step } from './MembershipStep'

export function ApplicationStep() {
  const {
    handleSubmit,
    setError,
    formState: { isSubmitting, isSubmitSuccessful, errors },
  } = useForm()
  const submit = handleSubmit(async () => {
    if (isSubmitting || isSubmitSuccessful) return
    try {
      await apiClient.put('/api/membershipApplication/')
    } catch (error) {
      const message =
        isAxiosError<{ success?: boolean; message?: unknown }>(error) &&
        error.response?.data?.message
      setError('root.server', {
        message:
          typeof message === 'string'
            ? message
            : 'Не удалось отправить заявку. Попробуйте ещё раз.',
      })
    }
  })
  return (
    <form className={card} onSubmit={handleAsync(submit)}>
      <Step number={1} title='Подать заявку на вступление' />
      {isSubmitSuccessful ? (
        <p role='status'>Заявка успешно отправлена</p>
      ) : (
        <Button
          type='submit'
          disabled={isSubmitting}
          className='h-11 font-semibold text-foreground md:self-start'
        >
          {isSubmitting ? 'Отправляем…' : 'Подать заявку'}
        </Button>
      )}
      {errors.root?.server && (
        <p role='alert' className='text-destructive'>
          {errors.root.server.message}
        </p>
      )}
    </form>
  )
}
