import { useFetchEventProtocol } from '../../queries/event'
import Grid from '@mui/material/Grid'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useParams } from 'react-router-dom'
import type { EventProtocolItem } from '../../types/api'
import { panel } from '../publicEvent/shared'
import { Status } from '../publicEvent/Status'
import { EventProtocolToolbar } from './EventProtocolToolbar'

const columns = [
  { field: 'number', headerName: '№', width: 80, publicWidth: 56 },
  { field: 'fio', headerName: 'ФИО', width: 350, publicWidth: 250 },
  { field: 'alprazr', headerName: 'сп. разряд', width: 100, publicWidth: 112 },
  { field: 'role', headerName: 'в качестве кого', width: 200, publicWidth: 155 },
  { field: 'sub_name', headerName: 'Субъект РФ', width: 350, publicWidth: 185 },
  { field: 'mount_name', headerName: 'Вершина', width: 350, publicWidth: 175 },
  { field: 'rout_name', headerName: 'Маршрут, согласно КМГВ', width: 350, publicWidth: 275 },
  { field: 'rout_comp', headerName: 'кат сл.', width: 100, publicWidth: 90 },
  { field: 'rout_tip', headerName: 'характер м-та', width: 100, publicWidth: 140 },
  { field: 'group_type', headerName: 'состав группы', width: 100, publicWidth: 145 },
  { field: 'start', headerName: 'дата', width: 100, publicWidth: 120 },
] satisfies (GridColDef<EventProtocolItem> & { publicWidth: number })[]

const publicColumns = columns.map(({ publicWidth, ...column }) => ({
  ...column,
  width: publicWidth,
  cellClassName: column.field === 'fio' ? 'event-protocol-name' : undefined,
}))

const publicGridStyles = {
  border: 0,
  fontFamily: 'inherit',
  color: 'inherit',
  fontSize: '0.875rem',
  '--DataGrid-rowBorderColor': 'var(--color-border)',
  '& .MuiDataGrid-container--top [role="row"]': {
    backgroundColor: 'var(--color-accent)',
    color: 'var(--color-muted-foreground)',
  },
  '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600 },
  '& .event-protocol-name': { fontWeight: 600 },
  '& .MuiDataGrid-row:hover': {
    backgroundColor: 'color-mix(in srgb, var(--color-accent) 50%, white)',
  },
  '& .MuiDataGrid-toolbar': { px: 1.5, minHeight: 44 },
  '& .MuiDataGrid-footerContainer': { borderColor: 'var(--color-border)' },
  '& .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus-within': {
    outlineColor: 'var(--color-primary)',
  },
}

export function EventProtocolTab({
  eventName,
  publicView,
}: {
  eventName?: string
  publicView?: boolean
}) {
  const { id: eventId } = useParams<{ id: string }>()
  const numericEventId = eventId ? Number(eventId) : undefined
  const { isLoading, isError, data, refetch } = useFetchEventProtocol(numericEventId ?? 0)

  const rows = (data as EventProtocolItem[] | undefined) ?? []
  const csvOptions = { utf8WithBom: true, fileName: `Протокол ${eventName ?? ''}`, delimiter: ';' }
  if (!numericEventId) return null
  if (publicView && !rows.length) {
    return (
      <Status
        loading={isLoading}
        error={isError}
        retry={() => void refetch()}
        subject='протокол'
        empty='В протоколе пока нет записей'
      />
    )
  }

  return (
    <Grid
      size={12}
      className={publicView ? panel : undefined}
      sx={
        publicView
          ? { width: '100%', minWidth: 0, height: 'clamp(22rem, 65svh, 42rem)' }
          : { height: 'calc(100vh - 150px)' }
      }
    >
      <DataGrid
        aria-label='Протокол мероприятия'
        rows={rows}
        columns={publicView ? publicColumns : columns}
        loading={isLoading}
        columnHeaderHeight={publicView ? 44 : 36}
        rowHeight={publicView ? 44 : 42}
        sx={publicView ? publicGridStyles : undefined}
        slots={{
          toolbar: EventProtocolToolbar,
        }}
        slotProps={{ toolbar: { csvOptions } }}
        showToolbar
      />
    </Grid>
  )
}
