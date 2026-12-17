import React, { useState } from 'react'
import { useIsAdmin } from '../../../hooks/useIsAdmin'
import { useAuth } from '../../../hooks/useAuth'
import { useFetchEventList } from '../../../queries/event'
import { Grid, Typography, ToggleButtonGroup, ToggleButton } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { EventItem } from '../../../types/api'
import { format, parseISO } from 'date-fns'
import { MobileTableItem } from '../../MobileTableItem'

export const MobileEventListTable: React.FC = () => {
  const [show, setShow] = useState<string>('future')
  const { data } = useFetchEventList(show)

  const navigate = useNavigate()
  const isAdmin = useIsAdmin()
  const { userInfo } = useAuth()

  const handleItemClickName = (id: number) => {
    const canManage = isAdmin || data?.find((event) => event.id === id)?.event_st === userInfo.memberId
    navigate(canManage ? `/crm/event/${id}/` : `/event/${id}`)
  }

  const handleChangeShow = (event: React.MouseEvent<HTMLElement>, newValue: string) => {
    if (newValue) {
      setShow(newValue)
    }
  }

  const rightPanel = (
    <>
      <ToggleButtonGroup
        value={show}
        exclusive
        onChange={handleChangeShow}
        aria-label='events filter'
        sx={{ width: '100%' }}
      >
        <ToggleButton value='future' aria-label='future events' sx={{ width: '50%' }}>
          Будущие
        </ToggleButton>
        <ToggleButton value='past' aria-label='past events' sx={{ width: '50%' }}>
          Прошедшие
        </ToggleButton>
      </ToggleButtonGroup>
    </>
  )

  const renderEventItem = (eventItem: EventItem) => {
    const eventStart = format(parseISO(eventItem.event_start || ''), 'dd.MM.yyyy')
    const eventFinish = format(parseISO(eventItem.event_finish || ''), 'dd.MM.yyyy')
    const cardSx = eventItem.background_color ? { backgroundColor: eventItem.background_color } : {}
    return (
      <MobileTableItem
        handleItemClick={handleItemClickName}
        id={eventItem.id}
        key={eventItem.id}
        sx={cardSx}
      >
        <Typography variant='h5'>{eventItem.event_name}</Typography>
        <Typography>
          {eventStart} - {eventFinish}
        </Typography>
        <Typography sx={{ whiteSpace: 'pre-wrap' }}>{eventItem.event_desc}</Typography>
      </MobileTableItem>
    )
  }

  return (
    <Grid>
      {rightPanel}
      {data?.map(renderEventItem)}
    </Grid>
  )
}
