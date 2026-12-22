import type { GridColDef, GridRenderEditCellParams } from '@mui/x-data-grid'
import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import React, { useState, useCallback } from 'react'
import {
  useFetchEventBaseHouseRoomMemberList,
  useFetchMemberForEventRoom,
} from '../../../queries/eventBase'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../../EditableTable'
import * as Yup from 'yup'
import { SelectEditInputCell } from '../../dataGridCell/SelectEditInputCell'
import { EventMemberInRoomItem } from '../../../types/api'
import { GridRowModesModel, GridRowId } from '@mui/x-data-grid'

interface EventBaseHouseRoomMemberTableProps {
  eventId: number | undefined | null
  selectedBaseRoom: number | undefined | null
}

interface ExtendedMemberInRoomItem extends Omit<EventMemberInRoomItem, 'id'> {
  id: GridRowId
  isNew?: boolean
  [key: string]: unknown
}

const validationSchema = Yup.object({
  fio: Yup.string().required('Поле обязательно для заполнения'),
})

export const EventBaseHouseRoomMemberTable: React.FC<EventBaseHouseRoomMemberTableProps> = ({
  eventId,
  selectedBaseRoom,
}) => {
  const queryClient = useQueryClient()
  const { data } = useFetchEventBaseHouseRoomMemberList(eventId, selectedBaseRoom)

  const [rows, setRows] = useEditableRows<ExtendedMemberInRoomItem>(
    data as unknown as ExtendedMemberInRoomItem[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (item: ExtendedMemberInRoomItem) => {
    const { id, isNew, ...postedData } = item
    return apiClient.put(`/api/eventList/${eventId}/baseHouseRoom/${selectedBaseRoom}/member`, {
      ...postedData,
      base_per: selectedBaseRoom,
    })
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/eventList/${eventId}/baseHouseRoom/${selectedBaseRoom}/member/${id}`)
      .then(() =>
        queryClient.invalidateQueries({
          queryKey: ['event', eventId, 'baseHouseRoomMember', selectedBaseRoom],
        }),
      )
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (item: ExtendedMemberInRoomItem) => {
      const { id, isNew, ...postedData } = item
      return apiClient.post(
        `/api/eventList/${eventId}/baseHouseRoom/${selectedBaseRoom}/member/${id}`,
        postedData,
      )
    },
    [eventId, selectedBaseRoom],
  )

  const renderSelectEditCell = (
    params: GridRenderEditCellParams<ExtendedMemberInRoomItem, unknown>,
  ) => {
    const hookParams = {
      eventId,
      selectedBaseRoom,
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='members'
        nameField='event_per'
        hook={useFetchMemberForEventRoom}
        hookParams={hookParams}
      />
    )
  }

  const columns: GridColDef<ExtendedMemberInRoomItem, unknown>[] = [
    {
      field: 'fio',
      headerName: 'Участник',
      width: 200,
      renderEditCell: renderSelectEditCell,
      editable: true,
    },
    { field: 'per_desk', headerName: 'Примечание', width: 150, editable: true },
    { field: 'event_per', headerName: 'event_per', width: 0, editable: true },
  ]

  const columnVisibilityModel = {
    event_per: false,
  }

  const processRowUpdate = async (
    newRow: ExtendedMemberInRoomItem,
    oldRow: ExtendedMemberInRoomItem,
  ) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({
      queryKey: ['event', eventId, 'baseHouseRoomMember', selectedBaseRoom],
    })
  }

  if (!eventId) return null
  return (
    <EditableTable<ExtendedMemberInRoomItem>
      rows={rows}
      setRows={setRows}
      rowModesModel={rowModesModel}
      setRowModesModel={setRowModesModel}
      columns={columns}
      processRowUpdate={processRowUpdate}
      columnVisibilityModel={columnVisibilityModel}
      defaultItem={{ fio: '', per_desk: '' }}
      handleDeleteItem={handleDeleteItem}
      addButtonDisabled={!selectedBaseRoom}
    />
  )
}
