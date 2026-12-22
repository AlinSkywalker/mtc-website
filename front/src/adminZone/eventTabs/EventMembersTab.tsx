import type { GridRenderEditCellParams, GridCellParams, GridRowModesModel } from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback, useState } from 'react'
import { useFetchEventMemberList } from '../../queries/event'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable, type EditableColumn } from '../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { useFetchMemberList } from '../../queries/member'
import { SelectEditInputCell } from '../dataGridCell/SelectEditInputCell'
import { checkboxColumnType } from '../dataGridCell/GridEditCheckboxCell'
import { Link } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { GridEditInputCell } from '@mui/x-data-grid'
import ErrorIcon from '@mui/icons-material/Error'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { red } from '@mui/material/colors'
import { fileColumnType } from '../dataGridCell/GridEditFileCell'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import type { EventMemberItem } from '../../types/api'

interface EventMemberRow extends EventMemberItem {
  alerts?: string[]
  [key: string]: unknown
}

const defaultItem = {
  eventmemb_memb: '',
  eventmemb_nstrah: 0,
  eventmemb_nmed: 0,
  eventmemb_dates: '',
  eventmemb_datef: '',
  fio: '',
  eventmemb_gen: '',
  eventmemb_nom: '',
  ventmemb_pred: '',
  eventmemb_opl: '',
  eventmemb_role: 'Участник',
  alerts: [] as string[],
}

const validationSchema = Yup.object({
  fio: Yup.string().required('Поле обязательно для заполнения'),
})

export const EventMembersTab: React.FC<{ eventId: number | string | undefined }> = ({
  eventId,
}) => {
  const isAdmin = useIsAdmin()
  const readOnly = !isAdmin
  const numericEventId = eventId ? Number(eventId) : undefined
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEventMemberList(numericEventId ?? 0)

  const [rows, setRows] = useEditableRows<EventMemberRow>(data)
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const navigate = useNavigate()

  const handleSaveNewItem = (data: EventMemberRow) => {
    const { id, isNew, med_file, strah_file, ...postedData } = data
    const formData = new FormData()
    formData.append('data', JSON.stringify(postedData))

    formData.append('med_file', (data.med_file as FileList | undefined)?.[0] as unknown as string)
    formData.append(
      'strah_file',
      (data.strah_file as FileList | undefined)?.[0] as unknown as string,
    )
    return apiClient.put(`/api/eventList/${numericEventId}/member`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  const handleDeleteItem = (id: unknown) => () => {
    apiClient
      .delete(`/api/eventList/${numericEventId}/member/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'member'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (data: EventMemberRow) => {
      const { id, isNew, ...postedData } = data

      const formData = new FormData()
      formData.append('data', JSON.stringify({ ...postedData, id }))
      formData.append('med_file', (data.med_file as FileList | undefined)?.[0] as unknown as string)
      formData.append(
        'strah_file',
        (data.strah_file as FileList | undefined)?.[0] as unknown as string,
      )

      return apiClient.post(`/api/eventList/${numericEventId}/member/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    },
    [numericEventId],
  )

  const renderSelectEditCell = (params: GridCellParams<EventMemberRow, unknown>) => {
    const pickMap = {
      gender: 'gender',
      tel_1: 'tel_1',
      memb_email: 'memb_email',
      size_cloth: 'size_cloth',
      size_shoe: 'size_shoe',
      name_city: 'name_city',
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='members'
        nameField='eventmemb_memb'
        hook={useFetchMemberList}
        pickMap={pickMap}
        secondarySource='alprazr'
        secondarySourceArray={['alprazr', 'skali', 'ledu']}
      />
    )
  }
  const handleClickName = (id: number) => () => {
    void navigate(`/crm/member/${id}`)
  }
  const renderLink = (params: GridCellParams<EventMemberRow, unknown>) => {
    const link = typeof params.value === 'string' ? params.value : ''
    if (!isAdmin) return link
    return (
      <Link onClick={handleClickName(params.row.eventmemb_memb ?? 0)} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }
  const renderAlerts = (params: GridCellParams<EventMemberRow, unknown>) => {
    const alerts = Array.isArray(params.value)
      ? params.value.filter((value): value is string => typeof value === 'string')
      : []
    if (alerts.length !== 0) {
      const tooltipText = alerts.join(';\r\n')
      return (
        <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tooltipText}</span>}>
          <IconButton sx={{ marginLeft: 1, color: red[500] }}>
            <ErrorIcon />
          </IconButton>
        </Tooltip>
      )
    } else {
      return null
    }
  }

  const columns: EditableColumn<EventMemberRow>[] = [
    {
      field: 'alerts',
      renderCell: renderAlerts,
      width: 80,
      headerName: '',
    },
    {
      field: 'fio',
      headerName: 'ФИО',
      width: 250,
      renderCell: renderLink,
      renderEditCell: renderSelectEditCell,
      editable: !readOnly,
    },
    {
      ...dateColumnType,
      field: 'eventmemb_dates',
      headerName: 'Дата заезда',
      width: 120,
      editable: !readOnly,
    },
    {
      ...dateColumnType,
      field: 'eventmemb_datef',
      headerName: 'Дата выезда',
      width: 120,
      editable: !readOnly,
      minDate: 'eventmemb_dates',
    },
    { field: 'eventmemb_memb', headerName: 'eventmemb_memb', width: 0, editable: !readOnly },
    {
      ...checkboxColumnType,
      field: 'eventmemb_nstrah',
      headerName: 'Страховка',
      width: 100,
      editable: !readOnly,
    },
    {
      ...fileColumnType,
      field: 'strah_file_name',
      headerName: 'Страховка',
      width: 200,
      editable: !readOnly,
      downloadApiPath: `/api/eventList/${eventId}/members/files`,
      filePathField: 'strah_file_path',
      fileNameField: 'strah_file_name',
      fileCol: 'strah_file',
    },
    {
      ...checkboxColumnType,
      field: 'eventmemb_nmed',
      headerName: 'Справка',
      width: 100,
      editable: !readOnly,
    },
    {
      ...fileColumnType,
      field: 'med_file_name',
      headerName: 'Справка',
      width: 200,
      editable: !readOnly,
      downloadApiPath: `/api/eventList/${eventId}/members/files`,
      filePathField: 'med_file_path',
      fileNameField: 'med_file_name',
      fileCol: 'med_file',
    },
    {
      field: 'eventmemb_role',
      headerName: 'Роль',
      width: 100,
      editable: !readOnly,
      type: 'singleSelect',
      valueOptions: ['Участник', 'Инструктор', 'Стажёр', 'Турист', 'Спортсмен'],
    },
    {
      field: 'eventmemb_pred',
      headerName: 'Оплата',
      width: 100,
      editable: !readOnly,
      type: 'number',
    },
    {
      ...checkboxColumnType,
      field: 'eventmemb_gen',
      headerName: 'Проживание по полу',
      width: 100,
      editable: !readOnly,
    },
    {
      field: 'gender',
      headerName: 'Пол',
      width: 80,
      editable: !readOnly,
      renderEditCell: (props: GridRenderEditCellParams<EventMemberRow, unknown>) => (
        <GridEditInputCell {...props} disabled className={'roTableInput'} />
      ),
    },
    {
      field: 'tel_1',
      headerName: 'Телефон',
      width: 150,
      editable: !readOnly,
      renderEditCell: (props: GridRenderEditCellParams<EventMemberRow, unknown>) => (
        <GridEditInputCell {...props} disabled className={'roTableInput'} />
      ),
    },
    {
      field: 'memb_email',
      headerName: 'email',
      width: 150,
      editable: !readOnly,
      renderEditCell: (props: GridRenderEditCellParams<EventMemberRow, unknown>) => (
        <GridEditInputCell {...props} disabled className={'roTableInput'} />
      ),
    },
    {
      field: 'ball',
      headerName: 'Разряд',
      width: 80,
      editable: false,
      renderEditCell: (props: GridRenderEditCellParams<EventMemberRow, unknown>) => (
        <GridEditInputCell {...props} disabled className={'roTableInput'} />
      ),
    },
    {
      field: 'med_file',
      headerName: 'Файл',
      width: 0,
      editable: !readOnly,
    },
    {
      field: 'strah_file',
      headerName: 'Файл',
      width: 0,
      editable: !readOnly,
    },
    {
      field: 'med_file_path',
      headerName: '',
      width: 0,
      editable: !readOnly,
    },
    {
      field: 'strah_file_path',
      headerName: '',
      width: 0,
      editable: !readOnly,
    },
  ]
  const fieldToFocus = 'fio'
  const columnVisibilityModel: Record<string, boolean> = !isAdmin
    ? {
        eventmemb_memb: false,
        med_file: false,
        strah_file: false,
        memb_email: false,
        tel_1: false,
        eventmemb_gen: false,
        eventmemb_pred: false,
        eventmemb_nstrah: false,
        eventmemb_nmed: false,
        med_file_name: false,
        med_file_path: false,
        strah_file_name: false,
        strah_file_path: false,
        alerts: false,
      }
    : {
        eventmemb_memb: false,
        med_file: false,
        strah_file: false,
      }

  const processRowUpdate = async (newRow: EventMemberRow, oldRow?: EventMemberRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    if (
      oldRow?.eventmemb_dates !== newRow.eventmemb_dates ||
      oldRow?.eventmemb_datef !== newRow.eventmemb_datef
    ) {
      newRow = {
        ...newRow,
        isDatesChanged: true,
        eventmemb_dates_old: oldRow?.eventmemb_dates,
        eventmemb_datef_old: oldRow?.eventmemb_datef,
      }
    }
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'member'] })
  }

  if (!numericEventId) return null

  return (
    <EditableTable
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
      handleDeleteItem={handleDeleteItem}
      isCellEditable={(params) => params.field !== 'fio' || Boolean(params.row.isNew)}
      readOnly={readOnly}
    />
  )
}
