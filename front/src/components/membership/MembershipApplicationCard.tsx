import { useMutation, useQueryClient } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import { Link } from 'react-router-dom'
import apiClient from '../../api/api'
import { useAuth } from '../../hooks/useAuth'
import { useIsAdmin, useIsMainAdmin } from '../../hooks/useIsAdmin'
import type { MembershipApplicationItem } from '../../types/api'
import { green, red, orange, action } from './membershipApplicationStyles'
import { Results } from './MembershipVoteResults'

export function ApplicationCard({ item }: { item: MembershipApplicationItem }) {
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
