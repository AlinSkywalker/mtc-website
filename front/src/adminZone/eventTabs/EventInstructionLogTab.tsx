import type { GridColDef, GridRowModesModel } from '@mui/x-data-grid'
import { handleAsync } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback, useState } from 'react'
import { useFetchEventInstructionLog } from '../../queries/event'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { useParams } from 'react-router-dom'
import { Button } from '@mui/material'
import type { EventInstructionLogItem } from '../../types/api'

interface InstructionLogRow extends EventInstructionLogItem {
  [key: string]: unknown
}

const defaultItem = {}

const validationSchema = Yup.object({
  ob_fio: Yup.string().required('Поле обязательно для заполнения'),
  st_fio: Yup.string().required('Поле обязательно для заполнения'),
})

export const EventInstructionLogTab: React.FC = () => {
  const { id: eventId } = useParams<{ id: string }>()
  const numericEventId = eventId ? Number(eventId) : undefined
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEventInstructionLog(numericEventId ?? 0)

  const [rows, setRows] = useEditableRows<InstructionLogRow>(
    data as InstructionLogRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: InstructionLogRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put(`/api/eventList/${numericEventId}/evenInstructionLog`, postedData)
  }

  const handleSaveEditedItem = useCallback(
    (data: InstructionLogRow) => {
      const { id, isNew, ...postedData } = data
      return apiClient.post(
        `/api/eventList/${numericEventId}/eventInstructionLog/${id}`,
        postedData,
      )
    },
    [numericEventId],
  )

  const columns: GridColDef<InstructionLogRow, unknown>[] = [
    {
      ...dateColumnType,
      field: 'date',
      headerName: 'Дата',
      width: 120,
      editable: false,
    },
    {
      field: 'instruction',
      headerName: 'Запись',
      width: 900,
      editable: true,
    },
  ]
  const fieldToFocus = 'date'
  const columnVisibilityModel = {
    st: false,
    ob: false,
  }

  const processRowUpdate = async (newRow: InstructionLogRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({
      queryKey: ['event', numericEventId, 'eventInstructionLog'],
    })
  }

  const handleGenerateLog = async () => {
    await apiClient.put(`/api/eventList/${numericEventId}/generateEventInstructionLog/`)
    await queryClient.invalidateQueries({
      queryKey: ['event', numericEventId, 'eventInstructionLog'],
    })
  }
  const generateLogButton = (
    <Button onClick={handleAsync(handleGenerateLog)}>Сформировать книгу распоряжений</Button>
  )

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
      additionalButton={generateLogButton}
    />
  )
}
