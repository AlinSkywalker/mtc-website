import { notifyRequestError } from '../../utils/asyncAction'
import { Button, Grid, Link, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  acceptApplication,
  invalidateAcceptedApplication,
  useFetchApplicationList,
} from '../../queries/application'
import { MobileTableItem } from '../MobileTableItem'
import { format, parseISO } from 'date-fns'
import type { ApplicationListItem } from '../../types/api'
import { useIsAdmin } from '../../hooks/useIsAdmin'

export const MobileApplicationListTable = () => {
  const { data } = useFetchApplicationList()
  const isAdmin = useIsAdmin()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handleClickName = (id: number) => () => {
    void navigate(`/crm/member/${id}`)
  }

  const handleClickEvent = (id: number) => () => {
    void navigate(`/crm/event/${id}`)
  }

  const handleAcceptApplication = (id: number, eventId: number) => () => {
    acceptApplication(id)
      .then(() => invalidateAcceptedApplication(queryClient, eventId))
      .catch(notifyRequestError)
  }

  const renderItem = (item: ApplicationListItem) => {
    const dateStart = format(parseISO(item.date_start || ''), 'dd.MM.yyyy')
    const dateFinish = format(parseISO(item.date_finish || ''), 'dd.MM.yyyy')
    const applicationDate = format(parseISO(item.created_date || ''), 'dd.MM.yyyy')
    const canAccept = !item.accepted && (isAdmin || item.event_status !== 'closed')

    return (
      <MobileTableItem id={item.id} key={item.id}>
        <Link onClick={handleClickEvent(item.event)}>
          <Typography variant='h5'>{item.event_name}</Typography>
        </Link>
        <Link onClick={handleClickName(item.member)}>
          <Typography variant='h6'>{item.fio}</Typography>
        </Link>
        <Typography>
          <b>Дата:</b> {applicationDate}
        </Typography>
        <Typography>
          <b>Дата заезда:</b> {dateStart}
        </Typography>
        <Typography>
          <b>Дата отъезда:</b> {dateFinish}
        </Typography>
        <Typography>
          <b>Тип отделения:</b> {item.department_type}
        </Typography>
        {!item.accepted && !canAccept && <Typography>Мероприятие закрыто</Typography>}
        {canAccept && (
          <Grid
            container
            alignItems={'center'}
            sx={{ height: '100%', width: '100%' }}
            justifyContent='center'
          >
            <Button
              size='small'
              variant='contained'
              onClick={handleAcceptApplication(item.id, item.event)}
              disabled={!!item.accepted}
            >
              Принять
            </Button>
          </Grid>
        )}
      </MobileTableItem>
    )
  }

  return <Grid>{data?.map(renderItem)}</Grid>
}
