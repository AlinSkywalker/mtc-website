import React, { useEffect, useState } from 'react'
import { useFetchEventStatistics } from '../../queries/event'
import { DataGrid } from '@mui/x-data-grid'
import Grid from '@mui/material/Grid'
import { useParams } from 'react-router-dom'
import type { EventStatisticsItem } from '../../types/api'

export const EventDistrictInfoTab: React.FC = () => {
  const { id: eventId } = useParams<{ id: string }>()
  const numericEventId = eventId ? Number(eventId) : undefined
  const { isLoading, data } = useFetchEventStatistics(numericEventId ?? 0)

  const [rows, setRows] = useState<EventStatisticsItem[]>(data as EventStatisticsItem[] | undefined ?? [])

  useEffect(() => {
    setRows(data as EventStatisticsItem[] | undefined ?? [])
  }, [data])

  const columns = [
    {
      field: 'statistics',
      headerName: 'Статистика',
      width: 250,
    },
    { field: 'result', headerName: 'Значение', width: 350 },
  ]

  if (!numericEventId) return null
  return (
    <Grid size={12} sx={{ height: `calc(100vh - 150px)` }}>
      <DataGrid
        className='departDateTable'
        rows={rows}
        columns={columns}
        loading={isLoading}
        columnHeaderHeight={36}
        rowHeight={42}
      />
    </Grid>
  )
}
