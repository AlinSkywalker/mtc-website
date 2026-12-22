import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback, useState } from 'react'
import { useFetchEventBaseList, useFetchBaseForEvent } from '../../queries/eventBase'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { SelectEditInputCell } from '../dataGridCell/SelectEditInputCell'
import type { EventBaseItem } from '../../types/api'
import type { GridRowModesModel, GridCellParams, GridColDef } from '@mui/x-data-grid'

interface EventBaseRow extends EventBaseItem {
  isNew?: boolean
  error?: boolean
  errors?: Array<{ path: string; message: string }>
  background_color?: string
  [key: string]: unknown
}

interface DefaultItem {
  base_name: string
  [key: string]: unknown
}

const defaultItem: DefaultItem = {
  base_name: '',
}

const validationSchema = Yup.object({
  base_name: Yup.string().required('Поле обязательно для заполнения'),
})

interface EventBaseTableProps {
  eventId: number | undefined | null
  readOnly?: boolean
}

export const EventBaseTable: React.FC<EventBaseTableProps> = ({ eventId, readOnly = false }) => {
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEventBaseList(eventId)

  const [rows, setRows] = useEditableRows<EventBaseRow>(data as EventBaseRow[] | undefined)
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (row: EventBaseRow) => {
    const { id, isNew, ...postedData } = row
    return apiClient.put(`/api/eventList/${eventId}/eventBase`, { ...postedData, event_m: eventId })
  }

  const handleDeleteItem = (id: string | number) => () => {
    apiClient
      .delete(`/api/eventList/${eventId}/eventBase/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['event', eventId, 'eventBase'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (row: EventBaseRow) => {
      const { id, isNew, ...postedData } = row
      return apiClient.post(`/api/eventList/${eventId}/eventBase/${id}`, postedData)
    },
    [eventId],
  )

  const renderSelectEditCell = (params: GridCellParams<EventBaseRow, unknown>) => {
    const hookParams = {
      eventId,
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='baseDictionary'
        nameField='base_m'
        hook={useFetchBaseForEvent}
        hookParams={hookParams}
        value={params.value}
      />
    )
  }

  const columns: GridColDef<EventBaseRow, unknown>[] = [
    {
      field: 'base_name',
      headerName: 'База',
      width: 200,
      renderEditCell: renderSelectEditCell,
      editable: true,
    },
    { field: 'base_m', headerName: 'base_m', width: 0, editable: true },
  ]

  const fieldToFocus = 'base_name'
  const columnVisibilityModel = {
    base_m: false,
  }

  const processRowUpdate = async (newRow: EventBaseRow, oldRow: EventBaseRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['event', eventId, 'eventBase'] })
  }
  const isRowEditable = (_row: EventBaseRow) => {
    return true
  }
  if (!eventId) return null
  return (
    <EditableTable<EventBaseRow>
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
      height={String(221)}
      className='eventBaseTable'
      isRowEditable={isRowEditable}
      readOnly={readOnly}
    />
  )
}
