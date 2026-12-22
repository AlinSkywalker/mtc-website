import type { GridRenderEditCellParams } from '@mui/x-data-grid'
import { useEditableRows } from '../../useEditableRows'
import { isPlanEditable } from '../../../utils/isPlanEditable'
import React, { useState, useCallback } from 'react'
import {
  useDeleteDepartmentPlan,
  useFetchEventDepartmentPlanList,
  useFetchEventDepartmentMemberList,
} from '../../../queries/eventDepartment'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { EditableTable, type EditableColumn } from '../../EditableTable'
import { dateColumnType } from '../../dataGridCell/GridEditDateCell'
import { useFetchLaboratoryForEvent } from '../../../queries/dictionary'
import { SelectEditInputCell } from '../../dataGridCell/SelectEditInputCell'
import { EditCascadeSelectMenu } from '../../dataGridCell/EditCascadeSelectMenu'
import { Button } from '@mui/material'
import {
  PlanResultDialog,
  planResultState,
} from '../../../components/eventTabs/dialogs/PlanResultDialog'
import { eventDepartmentPlanValidationSchema } from '../../../validations/eventDepartmentPlanValidation'
import {
  plansTableHiddenColumns,
  plansTableColumnVisibilityModel,
} from './eventDepartmentPlansTableSettings'
import { multilineColumnType } from '../../dataGridCell/GridEditMultilineCell'
import { DEPARTMENT_PLAN_TYPES } from '../../../constants'
import { DepartPlanItem } from '../../../types/api'
import { GridRowModesModel, GridRowId } from '@mui/x-data-grid'

interface EventDepartmentPlansTableProps {
  eventId: number | undefined | null
  departmentId: number | undefined | null
  eventDistrict?: number[]
  departmentStartDate?: string
  departmentEndDate?: string
  canManage: boolean
}

interface ExtendedDepartPlanItem extends DepartPlanItem<GridRowId> {
  isNew?: boolean
}

export const EventDepartmentPlansTable: React.FC<EventDepartmentPlansTableProps> = ({
  eventId,
  departmentId,
  eventDistrict,
  departmentStartDate,
  departmentEndDate,
  canManage,
}) => {
  const queryClient = useQueryClient()
  const { enqueueSnackbar } = useSnackbar()
  const deletion = useDeleteDepartmentPlan()

  const [selectedPlan, setSelectedPlan] = useState<DepartPlanItem>()
  const { isLoading, data } = useFetchEventDepartmentPlanList(eventId, departmentId)

  const [rows, setRows] = useEditableRows<ExtendedDepartPlanItem>(data)
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  const handleSaveNewItem = (item: ExtendedDepartPlanItem) => {
    const { id, isNew, ...postedData } = item
    return apiClient.put(`/api/eventList/${eventId}/department/${departmentId}/plan/`, postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    if (!eventId || !departmentId || !canManage) return
    deletion.mutate(
      { eventId, departmentId, planId: id },
      { onError: (error) => enqueueSnackbar(error.message, { variant: 'error' }) },
    )
  }

  const handleSaveEditedItem = useCallback(
    (item: ExtendedDepartPlanItem) => {
      const { id, isNew, ...postedData } = item
      return apiClient.post(
        `/api/eventList/${eventId}/department/${departmentId}/plan/${id}`,
        postedData,
      )
    },
    [eventId, departmentId],
  )

  const renderRouteSelectEditCell = (
    params: GridRenderEditCellParams<ExtendedDepartPlanItem, unknown>,
  ) => {
    return (
      <EditCascadeSelectMenu
        {...params}
        finishDictionary='routeDictionary'
        nameField='route'
        displayField='rout_name'
        fixedDistrict={eventDistrict}
      />
    )
  }

  const renderLabaSelectEditCell = (
    params: GridRenderEditCellParams<ExtendedDepartPlanItem, unknown>,
  ) => {
    const hookParams = {
      eventId: eventId ?? 0,
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='laboratoryDictionary'
        nameField='laba'
        hook={useFetchLaboratoryForEvent}
        hookParams={hookParams}
      />
    )
  }

  const renderAscentHeadSelectEditCell = (
    params: GridRenderEditCellParams<ExtendedDepartPlanItem, unknown>,
  ) => {
    const hookParams = {
      eventId,
      departmentId: departmentId,
      selectedDate: params.row.start ?? null,
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='departMembers'
        nameField='ascent_head'
        hook={useFetchEventDepartmentMemberList}
        hookParams={hookParams}
      />
    )
  }

  const columns: EditableColumn<ExtendedDepartPlanItem>[] = [
    {
      ...dateColumnType,
      field: 'start',
      headerName: 'Дата',
      width: 120,
      editable: true,
      minDate: 'departmentStartDate',
      maxDate: 'departmentEndDate',
    },
    {
      field: 'type',
      headerName: 'Тип',
      width: 120,
      editable: true,
      type: 'singleSelect',
      valueOptions: [...DEPARTMENT_PLAN_TYPES],
    },
    {
      field: 'rout_name',
      headerName: 'Маршрут',
      width: 200,
      renderEditCell: renderRouteSelectEditCell,
      editable: true,
      valueGetter: (value: unknown, row: ExtendedDepartPlanItem) => {
        if (value)
          return `${(row as DepartPlanItem).mount_name}, ${value} (${(row as DepartPlanItem).rout_comp})`
        else return value
      },
    },
    {
      field: 'ascent_head_fio',
      headerName: 'Руковод',
      width: 200,
      renderEditCell: renderAscentHeadSelectEditCell,
      editable: true,
    },
    {
      field: 'laba_name',
      headerName: 'Лаборатория',
      width: 200,
      renderEditCell: renderLabaSelectEditCell,
      editable: true,
    },
    {
      field: 'place',
      headerName: 'Место',
      width: 120,
      editable: true,
      type: 'string',
    },
    {
      ...multilineColumnType,
      field: 'comment',
      headerName: 'Комментарий',
      width: 350,
      editable: true,
    },
    {
      field: 'accept_day',
      headerName: '',
      width: 125,
      renderCell: ({ row }) => {
        if (typeof row.id !== 'number') return null
        const plan: DepartPlanItem = { ...row, id: row.id }
        const state = planResultState(plan)
        if (!canManage || state === 'hidden') return null
        return (
          <Button
            size='small'
            variant='contained'
            disabled={state === 'disabled'}
            onClick={() => setSelectedPlan(plan)}
          >
            Результат
          </Button>
        )
      },
    },
    {
      field: 'accepted',
      headerName: 'Зачтено',
      width: 125,
    },
    ...plansTableHiddenColumns,
  ]

  const columnVisibilityModel = plansTableColumnVisibilityModel

  const processRowUpdate = async (
    newRow: ExtendedDepartPlanItem,
    oldRow: ExtendedDepartPlanItem,
  ) => {
    eventDepartmentPlanValidationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    await queryClient.invalidateQueries({
      queryKey: ['event', eventId, 'department', departmentId, 'plan'],
    })
  }

  if (!eventId || !departmentId) return null
  return (
    <>
      <EditableTable<ExtendedDepartPlanItem>
        rows={rows}
        isRowEditable={(row) => canManage && isPlanEditable(row)}
        isCellEditable={({ row }) => canManage && isPlanEditable(row)}
        readOnly={!canManage}
        setRows={setRows}
        rowModesModel={rowModesModel}
        setRowModesModel={setRowModesModel}
        columns={columns}
        processRowUpdate={processRowUpdate}
        columnVisibilityModel={columnVisibilityModel}
        defaultItem={{
          route: '',
          start: '',
          ob_agreement: 0,
          type: '',
          laba: '',
          departmentStartDate,
          departmentEndDate,
          progp: '',
          prog_tem: '',
          place: '',
        }}
        isLoading={isLoading}
        handleDeleteItem={canManage ? handleDeleteItem : undefined}
        isRowDeletable={(row) => !deletion.isPending && isPlanEditable(row)}
        hideUnavailableRowActions
        height='calc(100vh - 150px)'
        addButtonDisabled={!departmentId}
      />
      {canManage && selectedPlan && (
        <PlanResultDialog
          eventId={eventId}
          departmentId={departmentId}
          plan={selectedPlan}
          onClose={() => setSelectedPlan(undefined)}
        />
      )}
    </>
  )
}
