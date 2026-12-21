import React, { useState } from 'react'
import { useFetchEvent } from '../../queries/event'
import { Button, Card, Grid } from '@mui/material'
import { useParams } from 'react-router-dom'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { EventInfoRO } from '../EventInfoRO'
import { EventInfoForm } from '../forms/EventInfoForm'
import { EventApplicationDialog } from '../../components/eventTabs/dialogs/EventApplicationDialog'
import type { EventItem } from '../../types/api'

export const EventDescriptionTab: React.FC<{ eventId: number | string | undefined }> = ({
  eventId,
}) => {
  const readOnly = !useIsAdmin()
  const params = useParams()
  const { id: currentId } = params
  const numericCurrentId = currentId ? Number(currentId) : undefined
  const { isLoading, data } = useFetchEvent(numericCurrentId ?? 0)
  const [isApplicationDialogOpen, setIsApplicationDialogOpen] = useState(false)

  if (!eventId) return null

  const eventData = data as EventItem | undefined

  return (
    <Card sx={{ minWidth: 275 }}>
      <Grid sx={{ padding: 2 }}>
        {eventData?.event_finish && new Date(eventData.event_finish) > new Date() && (
          <Button variant='contained' onClick={() => setIsApplicationDialogOpen(true)}>
            Подать заявку
          </Button>
        )}
      </Grid>
      {readOnly ? (
        <EventInfoRO eventData={eventData as any} isLoading={isLoading} />
      ) : (
        <Grid container spacing={2}>
          <Card sx={{ minWidth: 275 }}>
            <EventInfoForm eventData={eventData} isLoading={isLoading} readOnly={readOnly} />
          </Card>
        </Grid>
      )}
      {isApplicationDialogOpen && eventData && (
        <EventApplicationDialog
          event={eventData}
          onClose={() => setIsApplicationDialogOpen(false)}
        />
      )}
    </Card>
  )
}
