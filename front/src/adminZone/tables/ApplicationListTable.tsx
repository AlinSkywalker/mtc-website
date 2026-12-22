import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback } from 'react'
import { Button, Link } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { DEPARTMENT_TYPE_ARRAY } from '../../constants'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import {
  acceptApplication,
  createApplication,
  deleteApplication,
  invalidateAcceptedApplication,
  updateApplication,
  useFetchApplicationList,
} from '../../queries/application'
import type { ApplicationListItem } from '../../types/api'
import type { GridRowModesModel, GridCellParams, GridColDef } from '@mui/x-data-grid'

interface ApplicationRow extends ApplicationListItem {
  isNew?: boolean
  error?: boolean
  errors?: Array<{ path: string; message: string }>
  background_color?: string
  [key: string]: unknown
}

const defaultItem = { date_start: '', date_finish: '', department_type: '' }

const validationSchema = Yup.object({
  event: Yup.number().integer().positive().required('Выберите мероприятие'),
  member: Yup.number().integer().positive().required('Выберите участника'),
  date_start: Yup.string().required('Укажите дату заезда'),
  date_finish: Yup.string().required('Укажите дату отъезда'),
  department_type: Yup.string()
    .oneOf([...DEPARTMENT_TYPE_ARRAY])
    .required('Выберите тип отделения'),
})

export const ApplicationListTable = () => {
  const { isLoading, data } = useFetchApplicationList()
  const isAdmin = useIsAdmin()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handleClickName = (id: number) => () => {
    void navigate(`/crm/member/${id}`)
  }

  const handleClickEvent = (id: number) => () => {
    void navigate(`/crm/event/${id}`)
  }
  const [rows, setRows] = useEditableRows<ApplicationRow>(data)
  const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({})

  const handleSaveNewItem = (row: ApplicationRow) => {
    const { event, member, date_start, date_finish, department_type } = row
    return createApplication({ eventId: event, member, date_start, date_finish, department_type })
  }

  const handleDeleteItem = (id: string | number) => () => {
    deleteApplication(Number(id))
      .then(() => queryClient.invalidateQueries({ queryKey: ['applicationList'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((row: ApplicationRow) => {
    const { id, date_start, date_finish, department_type } = row
    return updateApplication(id, { date_start, date_finish, department_type })
  }, [])

  const renderEventLink = (params: GridCellParams<ApplicationRow, unknown>) => {
    const link = (params.value as string) ?? ''

    return (
      <Link onClick={handleClickEvent(params.row.event)} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }

  const renderMemberLink = (params: GridCellParams<ApplicationRow, unknown>) => {
    const link = (params.value as string) ?? ''

    return (
      <Link onClick={handleClickName(params.row.member)} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }
  const handleAcceptApplication = (id: number, eventId: number) => () => {
    acceptApplication(id)
      .then(() => invalidateAcceptedApplication(queryClient, eventId))
      .catch(notifyRequestError)
  }

  const renderAcceptButtonCell = (params: GridCellParams<ApplicationRow, unknown>) => {
    if (!params.row.accepted && !isAdmin && params.row.event_status === 'closed')
      return 'Мероприятие закрыто'
    if (!params.row.accepted) {
      return (
        <Button
          size='small'
          variant='contained'
          onClick={handleAcceptApplication(params.row.id, params.row.event)}
        >
          Принять
        </Button>
      )
    }
  }

  const columns: GridColDef<ApplicationRow, unknown>[] = [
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
  const fieldToFocus = 'date_start'
  const columnVisibilityModel = {}

  const processRowUpdate = async (newRow: ApplicationRow, oldRow: ApplicationRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['applicationList'] })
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
      isRowEditable={(row) => !row.accepted}
      isCellEditable={({ row }) => !row.accepted}
      handleDeleteItem={handleDeleteItem}
    />
  )
}
