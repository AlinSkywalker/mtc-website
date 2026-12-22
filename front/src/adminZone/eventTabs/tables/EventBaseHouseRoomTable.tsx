import type { GridRenderEditCellParams } from '@mui/x-data-grid'
import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import React, { useState, useCallback } from 'react'
import {
  useFetchEventBaseHouseRoomList,
  useFetchBaseHouseRoomForEvent,
  useFetchBaseHouseForEvent,
} from '../../../queries/eventBase'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable, type EditableColumn } from '../../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../../dataGridCell/GridEditDateCell'
import { SelectEditInputCell } from '../../dataGridCell/SelectEditInputCell'
import { EventBaseHouseRoomItem } from '../../../types/api'
import { GridRowModesModel, GridRowId, GridRowSelectionModel } from '@mui/x-data-grid'

interface EventBaseHouseRoomTableProps {
  eventId: number | undefined | null
  onRowSelectionModelChange?: (selectionModel: GridRowSelectionModel) => void
}

interface ExtendedBaseHouseRoomItem extends Omit<EventBaseHouseRoomItem, 'id'> {
  id: GridRowId
  basehouse_id?: number
  base_name?: string
  isNew?: boolean
  [key: string]: unknown
}

const validationSchema = Yup.object({
  basenom_name: Yup.string().required('Поле обязательно для заполнения'),
  date_st: Yup.string().required('Поле обязательно для заполнения'),
  date_f: Yup.string().required('Поле обязательно для заполнения'),
})

export const EventBaseHouseRoomTable: React.FC<EventBaseHouseRoomTableProps> = ({
  eventId,
  onRowSelectionModelChange,
}) => {
  const queryClient = useQueryClient()
  const { data } = useFetchEventBaseHouseRoomList(eventId)

  const [rows, setRows] = useEditableRows<ExtendedBaseHouseRoomItem>(
    data as unknown as ExtendedBaseHouseRoomItem[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (item: ExtendedBaseHouseRoomItem) => {
    const { id, isNew, ...postedData } = item
    return apiClient.put(`/api/eventList/${eventId}/baseHouseRoom`, postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/eventList/${eventId}/baseHouseRoom/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['event', eventId, 'baseHouseRoom'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (item: ExtendedBaseHouseRoomItem) => {
      const { id, isNew, ...postedData } = item
      return apiClient.post(`/api/eventList/${eventId}/baseHouseRoom/${id}`, postedData)
    },
    [eventId],
  )

  const renderSelectHouseEditCell = (
    params: GridRenderEditCellParams<ExtendedBaseHouseRoomItem, unknown>,
  ) => {
    const hookParams = {
      eventId,
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='baseHouseDictionary'
        nameField='basehouse_id'
        hook={useFetchBaseHouseForEvent}
        hookParams={hookParams}
        secondarySource='base_name'
      />
    )
  }

  const renderSelectEditCell = (
    params: GridRenderEditCellParams<ExtendedBaseHouseRoomItem, unknown>,
  ) => {
    const hookParams = {
      eventId,
      houseId: params.row.basehouse_id,
    }
    const pickMap = {
      basenom_mest: 'basenom_mest',
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='baseHouseRoomDictionary'
        nameField='basefd'
        hook={useFetchBaseHouseRoomForEvent}
        hookParams={hookParams}
        secondarySource='basefd_name'
        secondarySourceArray={['base_name', 'basefd_name']}
        pickMap={pickMap}
      />
    )
  }

  const columns: EditableColumn<ExtendedBaseHouseRoomItem>[] = [
    {
      field: 'basefd_name',
      headerName: 'Дом',
      width: 250,
      editable: true,
      renderEditCell: renderSelectHouseEditCell,
      valueGetter: (value: unknown, row: ExtendedBaseHouseRoomItem) => {
        return value ? `${value}, ${row.base_name}` : ''
      },
    },
    {
      field: 'basenom_name',
      headerName: 'Номер',
      width: 200,
      renderEditCell: renderSelectEditCell,
      editable: true,
    },
    {
      ...dateColumnType,
      field: 'basenom_mest',
      headerName: 'Мест',
      width: 80,
      editable: true,
    },
    { ...dateColumnType, field: 'date_st', headerName: 'Начало', width: 120, editable: true },
    {
      ...dateColumnType,
      field: 'date_f',
      headerName: 'Конец',
      width: 120,
      editable: true,
      minDate: 'date_st',
    },
    { field: 'basefd', headerName: 'basefd', width: 0, editable: true },
    { field: 'basehouse_id', headerName: 'basehouse_id', width: 0, editable: true },
  ]

  const columnVisibilityModel = {
    basefd: false,
    basehouse_id: false,
  }

  const processRowUpdate = async (
    newRow: ExtendedBaseHouseRoomItem,
    oldRow: ExtendedBaseHouseRoomItem,
  ) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['event', eventId, 'baseHouseRoom'] })
  }

  if (!eventId) return null
  return (
    <EditableTable<ExtendedBaseHouseRoomItem>
      rows={rows}
      setRows={setRows}
      rowModesModel={rowModesModel}
      setRowModesModel={setRowModesModel}
      columns={columns}
      processRowUpdate={processRowUpdate}
      columnVisibilityModel={columnVisibilityModel}
      defaultItem={{ basenom_name: '', date_st: '', date_f: '' }}
      handleDeleteItem={handleDeleteItem}
      onRowSelectionModelChange={onRowSelectionModelChange}
    />
  )
}
