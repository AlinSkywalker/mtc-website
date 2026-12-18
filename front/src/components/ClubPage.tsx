import type { ReactNode } from 'react'
import { isAxiosError } from 'axios'
import { Status } from './publicEvent/shared'

export function ClubPage({
  title,
  subtitle,
  query,
  empty,
  children,
  documents = false,
}: {
  title: string
  subtitle: string
  empty: string
  children: ReactNode
  documents?: boolean
  query: { data?: unknown[]; isLoading: boolean; isError: boolean; error: unknown }
}) {
  const forbidden = isAxiosError(query.error) && query.error.response?.status === 403
  return (
    <main className='club min-h-[calc(100svh-57px)] bg-background md:min-h-[calc(100svh-65px)]'>
      <div className='mx-auto flex max-w-[1168px] flex-col gap-[22px] px-4 pt-7 pb-10 md:gap-7 md:px-6 md:pt-12 md:pb-14'>
        <header className='flex flex-col gap-2 md:gap-2.5'>
          <h1 className='max-w-[12em] font-display md:max-w-none text-[min(6.16vw,24px)] leading-8 font-bold uppercase md:text-[40px] md:leading-[48px]'>
            {title}
          </h1>
          <p className='text-[15px] leading-[21px] text-muted-foreground md:text-[17px] md:leading-6'>
            {subtitle}
          </p>
        </header>
        {forbidden ? (
          <p role='alert'>Нет доступа к этому разделу.</p>
        ) : query.data?.length ? (
          <ul
            className={`grid gap-3 [overflow-wrap:anywhere] md:gap-4 ${documents ? '' : 'md:grid-cols-2'}`}
          >
            {children}
          </ul>
        ) : (
          <Status loading={query.isLoading} error={query.isError} empty={empty} />
        )}
      </div>
    </main>
  )
}

const link = 'w-fit text-sm font-medium text-[#a43f16] hover:underline'
export function Contacts({ phone, email }: { phone: string | null; email: string | null }) {
  return (
    <dl className='grid grid-cols-[56px_minmax(0,1fr)] items-baseline gap-x-2.5 gap-y-1.5 text-[13px] leading-5 text-muted-foreground'>
      <dt>Телефон</dt>
      <dd>
        {phone ? (
          <a className={link} href={'tel:' + phone.replace(/[^+0-9]/g, '')}>
            {phone}
          </a>
        ) : (
          '—'
        )}
      </dd>
      <dt>Email</dt>
      <dd>
        {email ? (
          <a className={link} href={'mailto:' + email.trim()}>
            {email}
          </a>
        ) : (
          '—'
        )}
      </dd>
    </dl>
  )
}
