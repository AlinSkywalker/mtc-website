import { handleAsync } from '../../utils/asyncAction'
import { useState } from 'react'
import { Button, Grid, Link, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { useFetchMembershipApplicationList } from '../../queries/membershipApplication'
import { MobileTableItem } from '../MobileTableItem'
import { format, parseISO } from 'date-fns'
import { useIsMainAdmin } from '../../hooks/useIsAdmin'
import { useAuth } from '../../hooks/useAuth'
import type { MembershipApplicationItem } from '../../types/api'

export const MobileMembershipApplicationListTable = () => {
  const { data } = useFetchMembershipApplicationList()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const {
    userInfo: { memberId },
  } = useAuth()

  const handleClickName = (id: string) => () => {
    void navigate(`/crm/member/${id}`)
  }

  const [isVoting, setIsVoting] = useState(false)
  const isMainAdmin = useIsMainAdmin()

  const submitApplicationAction = async (id: number, action: string) => {
    setIsVoting(true)
    try {
      await apiClient.post(`/api/membershipApplication/${id}/${action}`)
      await queryClient.invalidateQueries({ queryKey: ['membershipApplication'] })
    } finally {
      setIsVoting(false)
    }
  }

  const handleVote = (id: number, vote: 'yes' | 'no') => () =>
    submitApplicationAction(id, `vote/${vote}`)

  const handleConfirmPayment = (id: number) => () => submitApplicationAction(id, 'confirmPayment')

  const renderItem = (item: MembershipApplicationItem) => {
    const applicationDate = format(parseISO(item.created_date || ''), 'dd.MM.yyyy')
    const isVoteEnabled = !item.voting_results?.[memberId]

    return (
      <MobileTableItem id={item.id} key={item.id}>
        <Link onClick={handleClickName(String(item.member_id))}>
          <Typography variant='h5'>{item.fio}</Typography>
        </Link>

        <Typography>
          <b>Дата:</b> {applicationDate}
        </Typography>
        <Typography>
          <b>Статус:</b> {item.status}
        </Typography>
        <Grid
          container
          alignItems={'center'}
          sx={{ height: '100%', width: '100%' }}
          justifyContent='center'
        >
          <Button
            size='small'
            variant='contained'
            onClick={handleAsync(handleVote(item.id, 'yes'))}
            sx={{ mr: 2 }}
            disabled={isVoting || !isVoteEnabled}
          >
            ЗА
          </Button>
          <Button
            size='small'
            variant='contained'
            onClick={handleAsync(handleVote(item.id, 'no'))}
            disabled={isVoting || !isVoteEnabled}
            sx={{ mr: 2 }}
          >
            ПРОТИВ
          </Button>
          {isMainAdmin && (
            <Button
              size='small'
              variant='contained'
              onClick={handleAsync(handleConfirmPayment(item.id))}
              disabled={isVoting || item.payment_confirmed === 1}
            >
              Оплатил
            </Button>
          )}
        </Grid>
      </MobileTableItem>
    )
  }

  return <Grid>{data?.map(renderItem)}</Grid>
}
