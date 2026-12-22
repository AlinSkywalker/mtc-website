import type { GridRenderEditCellParams } from '@mui/x-data-grid'
import { notifyRequestError } from '../../../utils/asyncAction'
import { useEditableRows } from '../../useEditableRows'
import React, { useState, useCallback } from 'react'
import { useFetchEventDepartmentList } from '../../../queries/eventDepartment'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable, type EditableColumn } from '../../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../../dataGridCell/GridEditDateCell'
import { useFetchMemberList } from '../../../queries/member'
import { SelectEditInputCell } from '../../dataGridCell/SelectEditInputCell'
import { DEPARTMENT_TYPE_ARRAY } from '../../../constants'
import { useIsMobile } from '../../../hooks/useIsMobile'
import { MobileEventDepartmentTab } from '../mobileTables/MobileEventDepartmentTab'
import { DepartmentItem } from '../../../types/api'
import { GridRowModesModel, GridRowId } from '@mui/x-data-grid'

interface EventDepartmentTableProps {
  eventId: number | undefined | null
  eventStart?: Date
  eventFinish?: Date
  readOnly?: boolean
}

interface ExtendedDepartmentItem extends Omit<DepartmentItem, 'id'> {
  id: GridRowId
  isNew?: boolean
  [key: string]: unknown
}

const validationSchema = Yup.object({
  depart_tip: Yup.string().required('Поле обязательно для заполнения'),
  depart_name: Yup.string().required('Поле обязательно для заполнения'),
  depart_dates: Yup.string()
    .required('Поле обязательно для заполнения')
    .test({
      name: '1',
      exclusive: false,
      params: {},
      message: 'Дата начала не может быть больше даты окончания',
      test: (value, context) => {
        const date = (context.parent as { depart_datef?: unknown }).depart_datef
        return typeof date !== 'string' || new Date(value) <= new Date(date)
      },
    }),
  depart_datef: Yup.string()
    .required('Поле обязательно для заполнения')
    .test({
      name: '2',
      exclusive: false,
      params: {},
      message: 'Дата окончания не может быть меньше даты начала',
      test: (value, context) => {
        const date = (context.parent as { depart_dates?: unknown }).depart_dates
        return typeof date !== 'string' || new Date(value) >= new Date(date)
      },
    }),
})

export const EventDepartmentTable: React.FC<EventDepartmentTableProps> = ({
  eventId,
  eventStart,
  eventFinish,
  readOnly = false,
}) => {
  const isMobile = useIsMobile()
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEventDepartmentList(eventId ?? 0)

  const [rows, setRows] = useEditableRows<ExtendedDepartmentItem>(data)
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (item: ExtendedDepartmentItem) => {
    const { id, isNew, ...postedData } = item
    return apiClient.put(`/api/eventList/${eventId}/department`, postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/eventList/${eventId}/department/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ['event', eventId, 'department'] }))
      .catch(notifyRequestError)
  }

  const handleSaveEditedItem = useCallback(
    (item: ExtendedDepartmentItem) => {
      const { id, isNew, ...postedData } = item
      return apiClient.post(`/api/eventList/${eventId}/department/${id}`, postedData)
    },
    [eventId],
  )

  const renderInstructorSelectEditCell = (
    params: GridRenderEditCellParams<ExtendedDepartmentItem, unknown>,
  ) => {
    const hookParams = ['НП', 'УТ'].includes(
      typeof params.row.depart_tip === 'string' ? params.row.depart_tip : '',
    )
      ? {
          possibleRole: 'instructor',
        }
      : {}

    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='members'
        nameField='depart_inst'
        hook={useFetchMemberList}
        hookParams={hookParams}
        secondarySource='alpinstr'
      />
    )
  }

  const columns: EditableColumn<ExtendedDepartmentItem>[] = [
    {
      field: 'depart_tip',
      headerName: 'Тип',
      width: 100,
      editable: true,
      type: 'singleSelect',
      valueOptions: [...DEPARTMENT_TYPE_ARRAY, 'ХЗ'],
    },
    { field: 'depart_name', headerName: 'Позывной', width: 150, editable: true },
    {
      ...dateColumnType,
      field: 'depart_dates',
      headerName: 'Старт',
      width: 120,
      editable: true,
      minDate: 'event_start',
    },
    {
      ...dateColumnType,
      field: 'depart_datef',
      headerName: 'Финиш',
      width: 120,
      editable: true,
      minDate: 'depart_dates',
    },
    {
      field: 'inst_fio',
      headerName: 'Инструктор/Тренер',
      width: 300,
      renderEditCell: renderInstructorSelectEditCell,
      editable: true,
    },
    { field: 'depart_inst', headerName: 'depart_inst', width: 0, editable: true },
  ]

  const columnVisibilityModel = {
    depart_inst: false,
  }

  const processRowUpdate = async (
    newRow: ExtendedDepartmentItem,
    oldRow: ExtendedDepartmentItem,
  ) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    if (
      oldRow?.depart_dates !== newRow.depart_dates ||
      oldRow?.depart_datef !== newRow.depart_datef
    ) {
      const updatedRow = {
        ...newRow,
        isDatesChanged: true,
        depart_dates_old: oldRow?.depart_dates,
        depart_datef_old: oldRow?.depart_datef,
      }
      await handleSave(updatedRow)
      await queryClient.invalidateQueries({ queryKey: ['event', eventId, 'department'] })
      return
    }
    await handleSave(newRow)
    await queryClient.invalidateQueries({ queryKey: ['event', eventId, 'department'] })
  }

  if (!eventId) return null
  if (isMobile)
    return (
      <MobileEventDepartmentTab
        isLoading={isLoading}
        data={data}
        readOnly={readOnly}
        eventId={eventId}
      />
    )

  return (
    <EditableTable<ExtendedDepartmentItem>
      rows={rows}
      setRows={setRows}
      rowModesModel={rowModesModel}
      setRowModesModel={setRowModesModel}
      columns={columns}
      processRowUpdate={processRowUpdate}
      columnVisibilityModel={columnVisibilityModel}
      defaultItem={{
        depart_tip: '',
        depart_name: '',
        depart_dates: '',
        depart_datef: '',
        depart_inst: '',
        inst_fio: '',
        event_start: eventStart ?? '',
        event_finish: eventFinish ?? '',
      }}
      isLoading={isLoading}
      handleDeleteItem={handleDeleteItem}
      height='calc(100vh - 150px)'
      readOnly={readOnly}
    />
  )
}
