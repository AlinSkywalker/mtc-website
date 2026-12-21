import React from 'react'
import { Card, CircularProgress, Container, Grid, Typography } from '@mui/material'
import { dateLabel } from '../../../components/publicEvent/shared'
import { useNavigate } from 'react-router-dom'
import type { EventItem } from '../../../types/api'

interface MobileMemberEventTabProps {
  isLoading: boolean
  data: EventItem<Date>[] | undefined
}

export const MobileMemberEventTab: React.FC<MobileMemberEventTabProps> = ({ isLoading, data }) => {
  const navigate = useNavigate()

  const handleItemClickName =
    (id: number): (() => void) =>
    () => {
      void navigate(`/crm/event/${id}/`)
    }

  if (isLoading)
    return (
      <Container
        maxWidth={false}
        sx={{ height: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
      >
        <CircularProgress />
      </Container>
    )

  const renderItem = (eventItem: EventItem<Date>): React.ReactNode => {
    const eventStart = dateLabel(eventItem.event_start)
    const eventFinish = dateLabel(eventItem.event_finish)
    return (
      <Card
        onClick={handleItemClickName(eventItem.id)}
        sx={{ margin: 2, padding: 2 }}
        key={eventItem.id}
      >
        <Typography variant='h5'>{eventItem.event_name}</Typography>
        <Typography>
          {eventStart} - {eventFinish}
        </Typography>
        <Typography>{eventItem.event_desc}</Typography>
      </Card>
    )
  }

  return <Grid>{data?.map(renderItem)}</Grid>
}
