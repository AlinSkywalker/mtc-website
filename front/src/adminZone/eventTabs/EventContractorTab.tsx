import { notifyRequestError } from '../../utils/asyncAction'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback, useState } from 'react'
import { useFetchEventContractorList, useFetchContractorForEvent } from '../../queries/event'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable, type EditableColumn } from '../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { SelectEditInputCell } from '../dataGridCell/SelectEditInputCell'
import { useParams } from 'react-router-dom'
import type { GridCellParams, GridRowModesModel } from '@mui/x-data-grid'
import type { EventContractorServiceItem } from '../../types/api'

const defaultItem = {}

const validationSchema = Yup.object({
  cont_fio: Yup.string().required('Поле обязательно для заполнения'),
  tarif: Yup.string().required('Поле обязательно для заполнения'),
  count: Yup.string().required('Поле обязательно для заполнения'),
  transfer: Yup.string().required('Поле обязательно для заполнения'),
  residence: Yup.string().required('Поле обязательно для заполнения'),
  service_type: Yup.string().required('Поле обязательно для заполнения'),
})

interface ContractorRow extends EventContractorServiceItem {
  [key: string]: unknown
}

export const EventContractorTab: React.FC = () => {
  const { id: eventId } = useParams<{ id: string }>()
  const numericEventId = eventId ? Number(eventId) : undefined
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEventContractorList(numericEventId)

  const [rows, setRows] = useEditableRows<ContractorRow>(data as ContractorRow[] | undefined)
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: ContractorRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put(`/api/eventList/${numericEventId}/contractor`, postedData)
  }

  const handleDeleteItem = (id: unknown) => () => {
    apiClient
      .delete(`/api/eventList/${numericEventId}/contractor/${id}`)
      .then(() =>
        queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'contractor'] }),
      )
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (data: ContractorRow) => {
      const { id, isNew, ...postedData } = data
      return apiClient.post(`/api/eventList/${numericEventId}/contractor/${id}`, postedData)
    },
    [numericEventId],
  )

  const renderSelectEditCell = (params: GridCellParams<ContractorRow, unknown>) => {
    const hookParams = {
      eventId: numericEventId,
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='contractorDictionary'
        nameField='contractor'
        hook={useFetchContractorForEvent}
        secondarySource='cont_desc'
        hookParams={hookParams}
      />
    )
  }

  const columns: EditableColumn<ContractorRow>[] = [
    {
      field: 'cont_fio',
      headerName: 'ФИО контрагента',
      width: 250,
      renderEditCell: renderSelectEditCell,
      editable: true,
    },
    {
      ...dateColumnType,
      field: 'date_start',
      headerName: 'Начало',
      width: 120,
      editable: true,
    },
    {
      ...dateColumnType,
      field: 'date_end',
      headerName: 'Окончание',
      width: 120,
      editable: true,
      minDate: 'date_start',
    },
    { field: 'contractor', headerName: 'contractor', width: 0, editable: true },
    {
      field: 'service_type',
      headerName: 'Вид услуги',
      width: 100,
      editable: true,
    },
    {
      field: 'tarif',
      headerName: 'Тариф',
      width: 100,
      editable: true,
    },
    {
      field: 'count',
      headerName: 'Раз',
      width: 100,
      editable: true,
      type: 'number',
    },
    {
      field: 'transfer',
      headerName: 'Трансфер',
      width: 100,
      editable: true,
      type: 'number',
    },
    {
      field: 'residence',
      headerName: 'Проживание',
      width: 100,
      editable: true,
      type: 'number',
    },
  ]
  const fieldToFocus = 'cont_fio'
  const columnVisibilityModel = {
    contractor: false,
  }

  const processRowUpdate = async (newRow: ContractorRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['event', numericEventId, 'contractor'] })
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
      isCellEditable={(params) => params.field !== 'cont_fio' || Boolean(params.row.isNew)}
    />
  )
}
