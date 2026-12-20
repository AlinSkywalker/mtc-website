import { CircleAlert, LoaderCircle } from 'lucide-react'
import { Button } from '../ui/button'
import { panel } from './shared'

export function Status({
  loading,
  error,
  empty,
  retry,
  subject = 'данные',
}: {
  loading?: boolean
  error?: boolean
  empty?: string
  retry?: () => void
  subject?: string
}) {
  if (!loading && !error)
    return (
      <p role='status' className={`${panel} p-5 text-sm text-muted-foreground`}>
        {empty || 'Данных пока нет'}
      </p>
    )
  return (
    <div
      role={loading ? 'status' : 'alert'}
      className={`${panel} flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:p-6 sm:text-left`}
    >
      <div className='grid size-12 shrink-0 place-items-center rounded-xl bg-[#fff0e3] text-[#a33e16]'>
        {loading ? (
          <LoaderCircle aria-hidden className='size-6 motion-safe:animate-spin' />
        ) : (
          <CircleAlert aria-hidden className='size-6' />
        )}
      </div>
      <p className='flex-1 font-display text-base leading-snug font-bold sm:text-lg'>
        {loading ? `Загружаем ${subject}…` : `Не удалось загрузить ${subject}`}
      </p>
      {!loading && retry && (
        <Button
          onClick={() => retry()}
          className='h-11 w-full bg-[#a33e16] px-5 font-semibold hover:bg-[#873312] sm:w-auto'
        >
          Попробовать ещё раз
        </Button>
      )}
    </div>
  )
}
