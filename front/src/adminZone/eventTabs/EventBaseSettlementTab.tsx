import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import Grid from '@mui/material/Grid'

import { EventBaseHouseRoomTable } from './tables/EventBaseHouseRoomTable'
import { EventBaseHouseRoomMemberTable } from './tables/EventBaseHouseRoomMemberTable'
import type { GridRowSelectionModel } from '@mui/x-data-grid'

export const EventBaseSettlementTab: React.FC = () => {
  const { id: eventId } = useParams<{ id: string }>()
  const numericEventId = eventId ? Number(eventId) : undefined
  const [selectedBaseRoom, setSelectedBaseRoom] = useState('')

  const onRowSelectionModelChange = (newRowSelectionModel: GridRowSelectionModel) => {
    let newId = ''
    if (Array.isArray(newRowSelectionModel)) {
      for (const item of newRowSelectionModel) {
        newId = String(item)
      }
    }
    setSelectedBaseRoom(newId)
  }

  return (
    <Grid container spacing={1}>
      <Grid size={7}>
        <EventBaseHouseRoomTable
          eventId={numericEventId}
          onRowSelectionModelChange={onRowSelectionModelChange}
        />
      </Grid>
      <Grid size={5}>
        <EventBaseHouseRoomMemberTable
          eventId={numericEventId}
          selectedBaseRoom={selectedBaseRoom as unknown as number}
        />
      </Grid>
    </Grid>
  )
}
