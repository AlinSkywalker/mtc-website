import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import apiClient from '../api/api'
import { Status } from '../components/publicEvent/shared'
import { useAuth } from '../hooks/useAuth'
import { useIsAdmin, useIsMainAdmin } from '../hooks/useIsAdmin'
import { useFetchMembershipApplicationList } from '../queries/membershipApplication'
import type { MembershipApplicationItem } from '../types/api'
import { pluralizeWord } from '../utils/pluralizeWord'

const badge = 'rounded-[5px] px-2 py-[3px] text-xs leading-[18px] font-semibold'
const orange = badge + ' bg-[#fff0e3] text-[#a33e16]'
const green = badge + ' bg-[#e6f4eb] text-[#166447]'
const red = badge + ' bg-red-50 text-red-800'
const action =
  'inline-flex h-[44px] shrink-0 items-center justify-center rounded-md px-[13px] text-[13px] leading-[20px] font-semibold enabled:hover:brightness-95 disabled:cursor-default disabled:opacity-60'

function Results({ votes = [] }: Pick<MembershipApplicationItem, 'votes'>) {
  const yes = votes.filter((v) => v.vote === 'yes').length
  const no = votes.length - yes
  return (
    <details className='group border-t border-[#e4eaef] pt-2.5'>
      <summary className='flex min-h-11 cursor-pointer list-none items-center justify-between gap-1 py-2.5 text-sm font-semibold text-[#a33e16] [&::-webkit-details-marker]:hidden'>
        <span className='group-open:hidden'>Результаты голосования</span>
        <span className='hidden group-open:inline'>Скрыть результаты голосования</span>
        <ChevronDown aria-hidden size={18} className='shrink-0 group-open:rotate-180' />
      </summary>
      <div className='mt-0.5 grid gap-2 rounded-md border border-[#e4eaef] bg-[#f7f9fb] p-3 text-sm'>
        <div className='flex items-center gap-2 font-semibold'>
          <span className='flex-1'>Голоса</span>
          {yes > 0 && <span className={green}>{yes} за</span>}
          {no > 0 && <span className={red}>{no} против</span>}
        </div>
        {votes.length ? (
          <ul>
            {votes.map(({ memberId, fio, vote }) => (
              <li key={memberId} className='flex items-center justify-between gap-2.5 py-[5px]'>
                {fio}
                <span className={vote === 'yes' ? green : red}>
                  {vote === 'yes' ? 'Да' : 'Нет'}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className='text-muted-foreground'>Голосов пока нет</p>
        )}
      </div>
    </details>
  )
}

function ApplicationCard({ item }: { item: MembershipApplicationItem }) {
  const {
    userInfo: { memberId },
  } = useAuth()
  const admin = useIsAdmin()
  const mainAdmin = useIsMainAdmin()
  const client = useQueryClient()
  const mutation = useMutation({
    mutationFn: (operation: 'vote/yes' | 'vote/no' | 'confirmPayment') =>
      apiClient.post(`/api/membershipApplication/${item.id}/${operation}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ['membershipApplication'] }),
  })
  const voted = memberId ? item.voting_results?.[memberId] : undefined
  const date = item.created_date && parseISO(item.created_date)
  return (
    <li className='flex min-w-0 flex-col gap-2.5 rounded-lg border border-[#d1d9df] bg-white p-[14px] [overflow-wrap:anywhere] md:p-[18px]'>
      <div className='flex items-center justify-between'>
        <span className='text-[13px] leading-[18px] text-muted-foreground'>
          {date && !isNaN(date.getTime()) ? format(date, 'dd.MM.yyyy') : '—'}
        </span>
        <span
          className={item.status === 'Принято' ? green : item.status === 'Отклонено' ? red : orange}
        >
          {item.status}
        </span>
      </div>
      <h2 className='text-[17px] leading-[23px] font-semibold text-[#a33e16]'>
        {admin && item.member_id ? (
          <Link className='hover:underline' to={`/crm/member/${item.member_id}`}>
            {item.fio}
          </Link>
        ) : (
          item.fio
        )}
      </h2>
      <div className='flex gap-1.5'>
        {(['yes', 'no'] as const).map((vote) => (
          <button
            key={vote}
            disabled={!memberId || !!voted || mutation.isPending}
            aria-pressed={voted === vote}
            onClick={() => mutation.mutate(vote === 'yes' ? 'vote/yes' : 'vote/no')}
            className={`${action} grow basis-0 ${vote === 'yes' ? 'bg-[#eaf0f5]' : 'border border-[#d1d9df] bg-white'} aria-pressed:ring-2 aria-pressed:ring-inset aria-pressed:ring-[#a33e16]`}
          >
            {vote === 'yes' ? 'За' : 'Против'}
          </button>
        ))}
      </div>
      {mainAdmin && item.payment_confirmed !== 1 && (
        <button
          disabled={mutation.isPending}
          className={action + ' w-full bg-[#a33e16] text-white'}
          onClick={() => mutation.mutate('confirmPayment')}
        >
          Подтвердить оплату
        </button>
      )}
      {mutation.isError && (
        <p role='alert' className='text-sm text-red-800'>
          Не удалось сохранить изменения. Попробуйте ещё раз.
        </p>
      )}
      <Results votes={item.votes} />
    </li>
  )
}

export function PublicMembershipApplications() {
  const { data = [], isLoading, isError } = useFetchMembershipApplicationList()
  const [showAccepted, setShowAccepted] = useState(false)
  const accepted = data.filter((item) => item.status === 'Принято').length
  const visible = data.filter(
    (item) => item.status === 'Новая' || (showAccepted && item.status === 'Принято'),
  )
  const fresh = data.filter((item) => item.status === 'Новая').length
  return (
    <main className='club min-h-[calc(100svh-57px)] bg-background md:min-h-[calc(100svh-65px)]'>
      <div className='mx-auto grid max-w-[1168px] gap-4 px-4 pt-7 pb-9 md:gap-6 md:px-6 md:pt-12 md:pb-[50px]'>
        <header className='grid gap-2.5 md:gap-3'>
          <h1 className='font-display text-[min(6.42vw,25px)] leading-8 font-bold uppercase md:text-[38px] md:leading-[46px]'>
            Заявки <span className='block md:inline'>на вступление</span> в клуб
          </h1>
          {!isLoading && !isError && (
            <div className='flex flex-wrap items-center gap-2'>
              <span className={badge + ' bg-[#eaf0f5] text-muted-foreground'}>
                {data.length} {pluralizeWord(data.length, ['заявка', 'заявки', 'заявок'])}
              </span>
              <span className={orange}>
                {fresh} {pluralizeWord(fresh, ['новая', 'новые', 'новых'])}
              </span>
              {accepted > 0 && (
                <button
                  type='button'
                  className={action + ' border border-[#d1d9df] bg-white text-[#a33e16] md:ml-auto'}
                  onClick={() => setShowAccepted((current) => !current)}
                >
                  {showAccepted ? 'Скрыть принятые' : 'Показать принятые'} ({accepted})
                </button>
              )}
            </div>
          )}
        </header>
        {isError || !visible.length ? (
          <Status loading={isLoading} error={isError} empty='Новых заявок пока нет' />
        ) : (
          <ul className='grid items-start gap-3 md:grid-cols-2 md:gap-4'>
            {visible.map((item) => (
              <ApplicationCard key={item.id} item={item} />
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
