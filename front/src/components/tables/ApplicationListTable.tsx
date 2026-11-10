import React, { useCallback } from 'react'
import { Button, Link } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { DEPARTMENT_TYPE_ARRAY } from '../../constants'
import { useFetchApplicationList } from '../../queries/application'
import type { EventApplicationItem } from '../../types/api'
import type { GridRowModesModel, GridCellParams, GridColDef } from '@mui/x-data-grid'

interface ApplicationRow extends EventApplicationItem {
  isNew?: boolean
  error?: boolean
  errors?: Array<{ path: string; message: string }>
  background_color?: string
  [key: string]: unknown
}

interface DefaultItem {
  fio: string
  gender: string
  memb_city: string
  name_city: string
  tel_1: string
  tel_2: string
  memb_email: string
  size_cloth: string
  size_shoe: string
  date_birth: string
  memb: number
  [key: string]: unknown
}

const defaultItem: DefaultItem = {
  fio: '',
  gender: '',
  memb_city: '',
  name_city: '',
  tel_1: '',
  tel_2: '',
  memb_email: '',
  size_cloth: '?',
  size_shoe: '?',
  date_birth: '',
  memb: 0,
}

const validationSchema = Yup.object({
  fio: Yup.string().required('Поле обязательно для заполнения'),
  gender: Yup.string().required('Поле обязательно для заполнения'),
})

export const ApplicationListTable = () => {
  const { isLoading, data } = useFetchApplicationList()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handleClickName = (id: number) => () => {
    navigate(`/crm/member/${id}`)
  }

  const handleClickEvent = (id: number) => () => {
    navigate(`/crm/event/${id}`)
  }
  const [rows, setRows] = React.useState<ApplicationRow[]>(data as unknown as ApplicationRow[])
  const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({})

  React.useEffect(() => {
    setRows(data as unknown as ApplicationRow[])
  }, [data])

  const handleSaveNewItem = (row: ApplicationRow) => {
    const { id, isNew, ...postedData } = row
    return apiClient.put('/api/applicationList', postedData)
  }

  const handleDeleteItem = (id: number) => () => {
    apiClient.delete(`/api/applicationList/${id}`).then(() => {
      queryClient.invalidateQueries({ queryKey: ['applicationList'] })
    })
  }

  const handleSaveEditedItem = useCallback((row: ApplicationRow) => {
    const { id, isNew, ...postedData } = row
    return apiClient.post(`/api/applicationList/${id}`, postedData)
  }, [])

  const renderEventLink = (params: GridCellParams) => {
    const link = (params.value as string) ?? ''

    return (
      <Link onClick={handleClickEvent(params.row.event as number)} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }

  const renderMemberLink = (params: GridCellParams) => {
    const link = (params.value as string) ?? ''

    return (
      <Link onClick={handleClickName(params.row.member as number)} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }
  const handleAcceptApplication = (id: number) => () => {
    apiClient.post(`/api/applicationList/${id}/accept`).then(() => {
      queryClient.invalidateQueries({
        queryKey: ['applicationList'],
      })
    })
  }

  const renderAcceptButtonCell = (params: GridCellParams) => {
    const buttonElement = React.useRef<HTMLButtonElement>(null)

    if (!params.row.accepted) {
      return (
        <Button
          size='small'
          variant='contained'
          onClick={handleAcceptApplication(params.row.id as number)}
          ref={buttonElement}
        >
          Принять
        </Button>
      )
    }
  }

  const columns: GridColDef[] = [
    {
      field: 'event_name',
      headerName: 'Мероприятие',
      width: 250,
      renderCell: renderEventLink,
      editable: true,
    },
    {
      field: 'fio',
      headerName: 'ФИО',
      width: 250,
      renderCell: renderMemberLink,
      editable: true,
    },
    {
      ...dateColumnType,
      field: 'date_start',
      headerName: 'Дата заезда',
      width: 150,
      editable: true,
    },
    {
      ...dateColumnType,
      field: 'date_finish',
      headerName: 'Дата отъезда',
      width: 150,
      editable: true,
    },
    {
      field: 'department_type',
      headerName: 'Тип отделения',
      width: 100,
      editable: true,
      type: 'singleSelect',
      valueOptions: [...DEPARTMENT_TYPE_ARRAY],
    },
    {
      field: 'accept_day',
      headerName: '',
      width: 125,
      renderCell: renderAcceptButtonCell,
    },
  ]
  const fieldToFocus = 'fio'
  const columnVisibilityModel = {}

  const processRowUpdate = async (newRow: ApplicationRow, oldRow: ApplicationRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    queryClient.invalidateQueries({ queryKey: ['memberList'] })
  }

  return (
    <EditableTable<ApplicationRow>
      rows={rows}
      setRows={setRows}
      rowModesModel={rowModesModel}
      setRowModesModel={setRowModesModel}
      columns={columns}
      processRowUpdate={processRowUpdate}
      fieldToFocus={fieldToFocus}
      columnVisibilityModel={columnVisibilityModel}
      defaultItem={defaultItem}
      isLoading={isLoading}
      handleDeleteItem={handleDeleteItem as any}
    />
  )
}
