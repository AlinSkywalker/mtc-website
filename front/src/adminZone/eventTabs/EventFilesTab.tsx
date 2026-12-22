import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback, useState } from 'react'
import { useFetchEventFileList } from '../../queries/event'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable, type EditableColumn } from '../EditableTable'
import * as Yup from 'yup'
import { fileColumnType } from '../dataGridCell/GridEditFileCell'
import { useParams } from 'react-router-dom'
import { useGetUserEventPermisson } from '../../hooks/useGetUserPermisson'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import type { EventFileItem } from '../../types/api'
import type { GridRowModesModel } from '@mui/x-data-grid'

interface FileRow extends EventFileItem {
  file?: FileList
  [key: string]: unknown
}

const defaultItem = {
  event_file: '',
  file_desc: '',
}

const validationSchema = Yup.object({
  // event_file: Yup.string().required('Поле обязательно для заполнения'),
})

export const EventFilesTab: React.FC = () => {
  const { id: eventId } = useParams<{ id: string }>()
  const numericEventId = eventId ? Number(eventId) : undefined
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEventFileList(numericEventId || 0)

  const [rows, setRows] = useEditableRows<FileRow>(data as FileRow[] | undefined)
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const { isCurrentMemberST } = useGetUserEventPermisson(numericEventId ?? 0)
  const isAdmin = useIsAdmin()
  const readOnly = !isAdmin && !isCurrentMemberST

  const handleSaveNewItem = (data: FileRow) => {
    const formData = new FormData()
    formData.append('event_file', data.file?.[0] as unknown as string)
    formData.append('file_desc', data.file_desc ?? '')
    return apiClient.put(`/api/eventList/${numericEventId}/files`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  const handleDeleteItem = (id: unknown) => () => {
    apiClient
      .delete(`/api/eventList/${numericEventId}/files/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'files'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (data: FileRow) => {
      const { id, isNew, ...postedData } = data
      return apiClient.post(`/api/eventList/${numericEventId}/files/${id}`, postedData)
    },
    [numericEventId],
  )

  const columns: EditableColumn<FileRow>[] = [
    {
      ...fileColumnType,
      field: 'file_name',
      headerName: 'Файл',
      width: 250,
      editable: true,
      downloadApiPath: `/api/eventList/${numericEventId}/files`,
      fileCol: 'file',
    },
    {
      field: 'file',
      headerName: 'Файл',
      width: 0,
      editable: true,
    },
    {
      field: 'file_desc',
      headerName: 'Описание',
      width: 300,
      editable: true,
    },
  ]
  const fieldToFocus = 'file_name'
  const columnVisibilityModel = {
    file: false,
  }

  const processRowUpdate = async (newRow: FileRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'files'] })
  }

  const isRowEditable = (row: FileRow) => {
    if (row?.isNew) return true
    return false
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
      isRowEditable={isRowEditable}
      isCellEditable={(params) => params.field !== 'file_name' || Boolean(params.row.isNew)}
      readOnly={readOnly}
    />
  )
}
