import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import React, { useState, useCallback } from 'react'
import { useFetchEventList } from '../../../queries/event'
import { useFetchMemberList } from '../../../queries/member'
import { Link, ToggleButtonGroup, ToggleButton } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../../EditableTable'
import * as Yup from 'yup'
import { SelectEditInputCell } from '../../dataGridCell/SelectEditInputCell'
import { dateColumnType } from '../../dataGridCell/GridEditDateCell'
import { MultiValueSelecWithGroupingtEditInputCell } from '../../dataGridCell/MultiValueSelecWithGroupingtEditInputCell'
import { useIsAdmin } from '../../../hooks/useIsAdmin'
import { multilineColumnType } from '../../dataGridCell/GridEditMultilineCell'
import { EventItem } from '../../../types/api'
import {
  GridRowModesModel,
  GridRowId,
  GridCellParams,
  GridColDef,
  GridRenderCellParams,
} from '@mui/x-data-grid'

interface EventListTableProps {
  rightPanel?: React.ReactNode
}

interface ExtendedEventItem extends Omit<EventItem, 'id'> {
  id: GridRowId
  isNew?: boolean
  [key: string]: unknown
}

const defaultItem = {
  event_name: '',
  event_base: '',
  event_start: '',
  event_finish: '',
  event_st: '',
  event_ob: '',
  event_doctor: '',
  event_desc: '',
  event_full_desc: '',
  ob_fio: '',
  st_fio: '',
  organizer_fio: '',
  base_name: '',
  price: null,
  price_sport: null,
  price_tourist: null,
}

const validationSchema = Yup.object({
  event_name: Yup.string().required('Поле обязательно для заполнения'),
  event_start: Yup.string().required('Поле обязательно для заполнения'),
  event_finish: Yup.string().required('Поле обязательно для заполнения'),
  ob_fio: Yup.string()
    .required('Поле обязательно для заполнения')
    .notOneOf([Yup.ref('st_fio'), null], 'ОБ не может быть СТ'),
  st_fio: Yup.string()
    .required('Поле обязательно для заполнения')
    .notOneOf([Yup.ref('ob_fio'), null], 'ОБ не может быть СТ'),
})

export const EventListTable: React.FC<EventListTableProps> = () => {
  const [show, setShow] = useState('future')
  const readOnly = !useIsAdmin()
  const { isLoading, data } = useFetchEventList(show)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handleClickName = (id: number) => () => {
    const canManage = !readOnly || data?.find((event) => event.id === id)?.isHeadCoach
    void navigate(canManage ? `/crm/event/${id}/` : `/event/${id}`)
  }

  const [rows, setRows] = useEditableRows<ExtendedEventItem>(data)
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (item: ExtendedEventItem) => {
    const { id, isNew, ...postedData } = item
    return apiClient.put('/api/eventList', postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/eventList/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['eventList'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback((item: ExtendedEventItem) => {
    const { id, isNew, ...postedData } = item
    return apiClient.post(`/api/eventList/${id}`, postedData)
  }, [])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderRaionSelectEditCell = (params: any) => {
    return (
      <MultiValueSelecWithGroupingtEditInputCell
        {...params}
        dictionaryName='districtDictionary'
        nameListField='raion_name_list'
        idListField='raion_id_list'
        displayNameField='raion_name'
        groupByField='region_name'
        labelField='rai_name'
      />
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderSTSelectEditCell = (params: any) => {
    const hookParams = { possibleRole: 'st' }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='members'
        nameField='event_st'
        hook={useFetchMemberList as any}
        hookParams={hookParams}
      />
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderOBSelectEditCell = (params: any) => {
    const hookParams = { possibleRole: 'ob' }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='members'
        nameField='event_ob'
        hook={useFetchMemberList as any}
        hookParams={hookParams}
      />
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderOrganizerSelectEditCell = (params: any) => {
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='members'
        nameField='event_organizer'
        hook={useFetchMemberList as any}
      />
    )
  }

  const renderLink = ({ row, value }: GridRenderCellParams) => {
    const link = value ?? ''
    const r = row as ExtendedEventItem

    return (
      <Link onClick={handleClickName(Number(r.id))} sx={{ cursor: 'pointer' }}>
        {link}
      </Link>
    )
  }

  const columns = [
    {
      field: 'event_name',
      headerName: 'Название',
      width: 150,
      renderCell: renderLink,
      editable: !readOnly,
    },
    {
      ...multilineColumnType,
      field: 'event_desc',
      headerName: 'Анонс',
      width: 350,
      editable: !readOnly,
    },
    {
      ...multilineColumnType,
      field: 'event_full_desc',
      headerName: 'Описание',
      width: 350,
      editable: !readOnly,
    },
    {
      ...dateColumnType,
      field: 'event_start',
      headerName: 'Дата начала',
      width: 150,
      editable: !readOnly,
    },
    {
      ...dateColumnType,
      field: 'event_finish',
      headerName: 'Дата окончания',
      width: 150,
      editable: !readOnly,
      minDate: 'event_start',
    },
    {
      field: 'raion_name',
      headerName: 'Район проведения',
      width: 250,
      renderEditCell: renderRaionSelectEditCell,
      editable: !readOnly,
    },
    {
      field: 'st_fio',
      headerName: 'Старший тренер',
      width: 150,
      renderEditCell: renderSTSelectEditCell,
      editable: !readOnly,
    },
    {
      field: 'ob_fio',
      headerName: 'ОБ',
      width: 150,
      renderEditCell: renderOBSelectEditCell,
      editable: !readOnly,
    },
    {
      field: 'organizer_fio',
      headerName: 'Организатор',
      width: 150,
      renderEditCell: renderOrganizerSelectEditCell,
      editable: !readOnly,
    },
    {
      field: 'price',
      headerName: 'Путевка на учебную смену',
      width: 150,
      editable: !readOnly,
      type: 'number',
    },
    {
      field: 'price_sport',
      headerName: 'Путевка на спортивную смену',
      width: 150,
      editable: !readOnly,
      type: 'number',
    },
    {
      field: 'price_tourist',
      headerName: 'Предоплата учебная смена',
      width: 150,
      editable: !readOnly,
      type: 'number',
    },
    {
      field: 'sport_prepayment',
      headerName: 'Предоплата спортивная смена',
      width: 150,
      editable: !readOnly,
      type: 'number',
    },
    { field: 'event_raion', headerName: 'event_raion', width: 0, editable: !readOnly },
    { field: 'event_st', headerName: 'event_st', width: 0, editable: !readOnly },
    { field: 'event_ob', headerName: 'event_ob', width: 0, editable: !readOnly },
    { field: 'event_organizer', headerName: 'event_organizer', width: 0, editable: !readOnly },
    { field: 'raion_id_list', headerName: 'raion_id_list', width: 0, editable: !readOnly },
    { field: 'raion_name_list', headerName: 'raion_name_list', width: 0, editable: !readOnly },
  ]

  const columnVisibilityModel = {
    event_raion: false,
    event_st: false,
    event_ob: false,
    event_organizer: false,
    raion_id_list: false,
    raion_name_list: false,
  }

  const processRowUpdate = async (newRow: ExtendedEventItem, oldRow: ExtendedEventItem) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    if (
      oldRow?.event_start !== newRow.event_start ||
      oldRow?.event_finish !== newRow.event_finish
    ) {
      const updatedRow = { ...newRow, isDatesChanged: true }
      await handleSave(updatedRow)
      await queryClient.invalidateQueries({ queryKey: ['eventList'] })
      return
    }
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['eventList'] })
  }

  const handleChangeShow = (event: React.MouseEvent<HTMLElement>, newValue: string | null) => {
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
        aria-label='text alignment'
      >
        <ToggleButton value='future' aria-label='left aligned'>
          Будущие
        </ToggleButton>
        <ToggleButton value='past' aria-label='centered'>
          Прошедшие
        </ToggleButton>
      </ToggleButtonGroup>
    </>
  )

  return (
    <EditableTable<ExtendedEventItem>
      rows={rows}
      setRows={setRows}
      rowModesModel={rowModesModel}
      setRowModesModel={setRowModesModel}
      columns={columns as GridColDef[]}
      processRowUpdate={processRowUpdate}
      columnVisibilityModel={columnVisibilityModel}
      defaultItem={defaultItem}
      isLoading={isLoading}
      handleDeleteItem={handleDeleteItem}
      isCellEditable={(params: GridCellParams) =>
        (params.field !== 'st_fio' && params.field !== 'ob_fio') ||
        (params.row.isNew && (params.field === 'st_fio' || params.field === 'ob_fio'))
      }
      readOnly={readOnly}
      rightPanel={rightPanel}
    />
  )
}
