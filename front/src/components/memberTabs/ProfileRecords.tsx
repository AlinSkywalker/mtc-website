import type { ReactNode } from 'react'
import { Status } from '../publicEvent/shared'
const plurals = new Intl.PluralRules('ru')
const labels = {
  exam: {
    title: 'Зачёты',
    one: 'зачёт',
    few: 'зачёта',
    other: 'зачётов',
    empty: 'Зачётов пока нет',
  },
  training: { title: 'Тренировки', empty: 'Тренировок пока нет' },
  events: { title: 'Мероприятия', empty: 'Мероприятий пока нет' },
  rank: {
    title: 'Разряды и категории',
    one: 'запись',
    few: 'записи',
    other: 'записей',
    empty: 'Разрядов и категорий пока нет',
  },
}
export function Records({
  kind,
  query,
  children,
}: {
  kind: keyof typeof labels
  query: { data?: unknown[]; isLoading: boolean; isError: boolean }
  children: ReactNode
}) {
  const text = labels[kind]
  const count = query.data?.length || 0
  const nouns = kind === 'exam' ? labels.exam : labels.rank
  const form = plurals.select(count)
  return (
    <section className='club pt-1 text-sm [overflow-wrap:anywhere] md:pt-2' aria-label={text.title}>
      <div className='mb-4 flex items-center justify-between gap-3'>
        <h2 className='text-[21px] leading-7 font-semibold md:text-[22px]'>{text.title}</h2>
        {!query.isLoading && !query.isError && (
          <span className='shrink-0 rounded-[5px] border bg-white px-[9px] py-1 text-[13px] leading-[18px] font-semibold text-muted-foreground'>
            {`${count} ${form === 'one' ? nouns.one : form === 'few' ? nouns.few : nouns.other}`}
          </span>
        )}
      </div>
      {count ? (
        <ul className='grid gap-3 md:grid-cols-2 md:gap-3.5'>{children}</ul>
      ) : (
        <Status loading={query.isLoading} error={query.isError} empty={text.empty} />
      )}
    </section>
  )
}
