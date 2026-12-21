import React from 'react'
import { useFetchMemberEvent } from '../../queries/member'
import Grid from '@mui/material/Grid'
import { DataGrid } from '@mui/x-data-grid'
import { useNavigate } from 'react-router-dom'
import { Link } from '@mui/material'
import { useIsMobile } from '../../hooks/useIsMobile'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { MobileMemberEventTab } from './mobileTabs/MobileMemberEventTab'
import type { EventItem } from '../../types/api'
import type { GridCellParams, GridColDef } from '@mui/x-data-grid'

interface MemberEventTabProps {
  memberId: number | undefined
}

export const MemberEventTab: React.FC<MemberEventTabProps> = ({ memberId }) => {
  const isMobile = useIsMobile()
  const { isLoading, data } = useFetchMemberEvent(memberId ?? 0)
  const navigate = useNavigate()

  const [rows, setRows] = React.useState<EventItem<Date>[]>(data ?? [])

  React.useEffect(() => {
    setRows(data ?? [])
  }, [data])

  const handleClickName = (id: number) => () => {
    const link = `/crm/event/${id}`
    navigate(link)
  }
  const renderLink = (params: GridCellParams) => {
    const link = (params.value as string) ?? ''
    return (
      <Link onClick={handleClickName(params.row.id as number)} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }
  const columns: GridColDef<EventItem<Date>>[] = [
    {
      field: 'event_name',
      headerName: 'Название',
      width: 150,
      renderCell: renderLink,
    },
    { field: 'event_desc', headerName: 'Описание', width: 350, editable: true },
    {
      ...dateColumnType,
      field: 'event_start',
      headerName: 'Дата начала',
      width: 150,
    },
    {
      ...dateColumnType,
      field: 'event_finish',
      headerName: 'Дата окончания',
      width: 150,
    },
  ]

  if (!memberId) return null
  if (isMobile) return <MobileMemberEventTab isLoading={isLoading} data={data} />

  return (
    <Grid size={12} sx={{ height: 400 }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={isLoading}
        columnHeaderHeight={36}
        rowHeight={42}
      />
    </Grid>
  )
}
