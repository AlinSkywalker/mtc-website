import type { GridColDef, GridCellParams, GridRowModesModel } from '@mui/x-data-grid'
import { useEditableRows } from '../useEditableRows'
import React, { useCallback, useState } from 'react'
import { invalidateEventManagementStaff, useFetchEventManagementStaff } from '../../queries/event'
import apiClient from '../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../EditableTable'
import * as Yup from 'yup'
import { dateColumnType } from '../dataGridCell/GridEditDateCell'
import { SelectEditInputCell } from '../dataGridCell/SelectEditInputCell'
import { useParams } from 'react-router-dom'
import { useFetchMemberList } from '../../queries/member'
import { Toolbar } from '@mui/x-data-grid'
import { Button, Grid } from '@mui/material'
import { SetAllDayManagementStaffDialog } from './dialogs/SetAllDayManagementStaffDialog'
import type { EventManagementStaffItem } from '../../types/api'

interface ManagementStaffRow extends EventManagementStaffItem {
  st_fio?: string
  ob_fio?: string
  doctor_fio?: string
  [key: string]: unknown
}

const defaultItem = {}

const validationSchema = Yup.object({
  ob_fio: Yup.string().required('Поле обязательно для заполнения'),
  st_fio: Yup.string().required('Поле обязательно для заполнения'),
})

export const EventManagementStuffTab: React.FC = () => {
  const { id: eventId } = useParams<{ id: string }>()
  const numericEventId = eventId ? Number(eventId) : undefined
  const queryClient = useQueryClient()
  const { isLoading, data } = useFetchEventManagementStaff(numericEventId ?? 0)
  const [open, setOpen] = useState(false)

  const [rows, setRows] = useEditableRows<ManagementStaffRow>(
    data as ManagementStaffRow[] | undefined,
  )
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (data: ManagementStaffRow) => {
    const { id, isNew, ...postedData } = data
    return apiClient.put(`/api/eventList/${numericEventId}/eventManagementStuff`, postedData)
  }

  const handleSaveEditedItem = useCallback(
    (data: ManagementStaffRow) => {
      const { id, isNew, ...postedData } = data
      return apiClient.post(
        `/api/eventList/${numericEventId}/eventManagementStuff/${data.date}`,
        postedData,
      )
    },
    [numericEventId],
  )

  const renderSTSelectEditCell = (params: GridCellParams<ManagementStaffRow, unknown>) => {
    const hookParams = { possibleRole: 'st' }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='members'
        nameField='st'
        hook={useFetchMemberList}
        hookParams={hookParams}
      />
    )
  }
  const renderOBSelectEditCell = (params: GridCellParams<ManagementStaffRow, unknown>) => {
    const hookParams = { possibleRole: 'ob' }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='members'
        nameField='ob'
        hook={useFetchMemberList}
        hookParams={hookParams}
      />
    )
  }
  const renderDoctorSelectEditCell = (params: GridCellParams<ManagementStaffRow, unknown>) => {
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='members'
        nameField='ob'
        hook={useFetchMemberList}
      />
    )
  }

  const columns: GridColDef<ManagementStaffRow, unknown>[] = [
    {
      ...dateColumnType,
      field: 'date',
      headerName: 'Дата',
      width: 120,
      editable: false,
    },
    {
      field: 'st_fio',
      headerName: 'Старший тренер',
      width: 300,
      renderEditCell: renderSTSelectEditCell,
      editable: true,
    },
    {
      field: 'ob_fio',
      headerName: 'ОБ',
      width: 300,
      renderEditCell: renderOBSelectEditCell,
      editable: true,
    },
    {
      field: 'doctor_fio',
      headerName: 'Врач',
      width: 300,
      renderEditCell: renderDoctorSelectEditCell,
      editable: true,
    },
    { field: 'st', headerName: 'st', width: 0, editable: true },
    { field: 'ob', headerName: 'ob', width: 0, editable: true },
    { field: 'doctor', headerName: 'doctor', width: 0, editable: true },
  ]
  const fieldToFocus = 'date'
  const columnVisibilityModel = {
    st: false,
    ob: false,
    doctor: false,
  }

  const processRowUpdate = async (newRow: ManagementStaffRow) => {
    validationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    void invalidateEventManagementStaff(queryClient, numericEventId)
  }

  const toolbar = (
    <Toolbar>
      <Grid sx={{ flexGrow: 1 }}>
        <Button color='primary' onClick={() => setOpen(true)}>
          Назначить на все даты
        </Button>
      </Grid>
    </Toolbar>
  )

  if (!numericEventId) return null

  return (
    <>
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
        addButtonDisabled
        toolbar={toolbar}
      />
      <SetAllDayManagementStaffDialog open={open} setOpen={setOpen} eventId={numericEventId} />
    </>
  )
}
