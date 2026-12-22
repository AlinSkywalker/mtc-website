import type {
  GridRenderEditCellParams,
  GridRowModesModel,
  GridRowId,
  GridColDef,
} from '@mui/x-data-grid'
import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback } from 'react'
import { useFetchMemberAscentList } from '../../queries/member'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { useFetchEventList } from '../../queries/event'
import { dateColumnType, dateTimeColumnType } from '../dataGridCell/GridEditDateCell'
import { SelectEditInputCell } from '../dataGridCell/SelectEditInputCell'
import { EditCascadeSelectMenu } from '../dataGridCell/EditCascadeSelectMenu'
import { GridEditInputCell } from '@mui/x-data-grid'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { MobileMemberAscentTab } from './mobileTabs/MobileMemberAscentTab'
import { useIsMobile } from '../../hooks/useIsMobile'
import type { MemberAscentItem } from '../../types/api'

interface AscentRow extends MemberAscentItem {
  isNew?: boolean
  mount_name_disp?: string
  [key: string]: unknown
}

interface MemberAscentTabProps {
  memberId: number | undefined
}

const defaultItem: Omit<AscentRow, 'id' | 'asc_memb'> = {
  asc_event: 0,
  asc_route: 0,
  asc_date: '',
  asc_typ: '',
  mount_name_disp: '',
  asc_times: '',
  asc_timesf: '',
}

const validationSchema = Yup.object({
  asc_route: Yup.string().required('Поле обязательно для заполнения'),
  asc_date: Yup.string().required('Поле обязательно для заполнения'),
  asc_typ: Yup.string().required('Поле обязательно для заполнения'),
})

export const MemberAscentTab: React.FC<MemberAscentTabProps> = ({ memberId }) => {
  const readOnly = !useIsAdmin()
  const isMobile = useIsMobile()
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchMemberAscentList(memberId ?? 0)

  const [rows, setRows] = useEditableRows<AscentRow>(data as AscentRow[] | undefined)
  const [_rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: AscentRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put(`/api/memberList/${memberId}/ascent`, postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/memberList/${memberId}/ascent/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['member', memberId, 'ascent'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (data: AscentRow) => {
      const { id, isNew, ...postedData } = data
      return apiClient.post(`/api/memberList/${memberId}/ascent/${id}`, postedData)
    },
    [memberId],
  )

  const renderEventSelectEditCell = (params: GridRenderEditCellParams<AscentRow, unknown>) => {
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='events'
        nameField='asc_event'
        hook={useFetchEventList}
      />
    )
  }

  const renderSelectEditCell = (params: GridRenderEditCellParams<AscentRow, unknown>) => {
    return (
      <EditCascadeSelectMenu
        {...params}
        finishDictionary='routeDictionary'
        nameField='asc_route'
        displayField='rout_name'
      />
    )
  }

  const columns: GridColDef<AscentRow, unknown>[] = [
    {
      field: 'mount_name',
      headerName: 'Вершина',
      width: 250,
      editable: !readOnly,
      renderEditCell: (props: GridRenderEditCellParams<AscentRow, unknown>) => (
        <GridEditInputCell {...props} disabled className={'roTableInput'} />
      ),
    },
    {
      field: 'rout_name',
      headerName: 'Маршрут',
      width: 180,
      renderEditCell: renderSelectEditCell,
      editable: !readOnly,
    },
    {
      field: 'rout_comp',
      headerName: 'К/с',
      width: 80,
      editable: !readOnly,
      renderEditCell: (props: GridRenderEditCellParams<AscentRow, unknown>) => (
        <GridEditInputCell {...props} disabled className={'roTableInput'} />
      ),
    },
    {
      ...dateColumnType,
      field: 'asc_date',
      headerName: 'Дата восх.',
      width: 120,
      editable: !readOnly,
    },

    {
      field: 'asc_typ',
      headerName: 'Роль',
      width: 150,
      editable: !readOnly,
      type: 'singleSelect',
      valueOptions: ['Участник', 'Инструктор', 'Руководитель'],
    },
    {
      field: 'asc_ruk',
      headerName: 'Руководитель',
      width: 200,
      editable: !readOnly,
    },
    {
      field: 'asc_kolu',
      headerName: 'Участников',
      width: 100,
      editable: !readOnly,
      type: 'number',
    },
    {
      ...dateTimeColumnType,
      field: 'asc_times',
      headerName: 'Старт',
      width: 150,
      editable: !readOnly,
    },
    {
      ...dateTimeColumnType,
      field: 'asc_timesf',
      headerName: 'На вершине',
      width: 150,
      editable: !readOnly,
    },
    {
      field: 'event_name',
      headerName: 'Мероприятие',
      width: 150,
      renderEditCell: renderEventSelectEditCell,
      editable: !readOnly,
    },

    { field: 'asc_event', headerName: 'asc_event', width: 0, editable: true },
    { field: 'asc_route', headerName: 'asc_route', width: 0, editable: true },
    { field: 'rout_mount', headerName: 'rout_mount', width: 0, editable: true },
    { field: 'mount_rai', headerName: 'mount_rai', width: 0, editable: true },
    { field: 'rai_name', headerName: 'rai_name', width: 0, editable: true },
    { field: 'rai_reg', headerName: 'rai_reg', width: 0, editable: true },
    { field: 'region_name', headerName: 'region_name', width: 0, editable: true },
  ]
  const fieldToFocus = 'mount_name'
  const columnVisibilityModel = {
    asc_event: false,
    asc_route: false,
    rout_mount: false,
    region_name: false,
    rai_reg: false,
    rai_name: false,
    mount_rai: false,
    // mount_name: false,
    // rout_comp: false,
  }

  const processRowUpdate = async (newRow: AscentRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['member', memberId, 'ascent'] })
  }

  if (!memberId) return null
  if (isMobile) return <MobileMemberAscentTab isLoading={isLoading} data={data} />

  return (
    <EditableTable<AscentRow>
      rows={rows}
      setRows={setRows}
      rowModesModel={_rowModesModel}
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
