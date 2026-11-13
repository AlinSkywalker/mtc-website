import React, { useState, useCallback, useRef } from 'react'
import {
  useFetchEventDepartmentPlanList,
  useFetchEventDepartmentMemberList,
} from '../../../queries/eventDepartment'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../../EditableTable'
import { dateColumnType } from '../../dataGridCell/GridEditDateCell'
import { useFetchLaboratoryByName, useFetchLaboratoryForEvent } from '../../../queries/dictionary'
import { SelectEditInputCell } from '../../dataGridCell/SelectEditInputCell'
import { EditCascadeSelectMenu } from '../../dataGridCell/EditCascadeSelectMenu'
import { Button } from '@mui/material'
import { PlanAscentAcceptDayDialog } from '../dialogs/PlanAscentAcceptDayDialog'
import { eventDepartmentPlanValidationSchema } from '../../../validations/eventDepartmentPlanValidation'
import {
  plansTableHiddenColumns,
  plansTableColumnVisibilityModel,
} from './eventDepartmentPlansTableSettings'
import { PlanLabaAcceptDayDialog } from '../dialogs/PlanLabaAcceptDayDialog'
import { multilineColumnType } from '../../dataGridCell/GridEditMultilineCell'
import { DEPARTMENT_PLAN_TYPES } from '../../../constants'
import { DepartPlanItem } from '../../../types/api'
import { GridRowModesModel, GridRowId, GridColDef } from '@mui/x-data-grid'

interface EventDepartmentPlansTableProps {
  eventId: number | undefined | null
  departmentId: number | undefined | null
  eventDistrict?: number[]
  departmentStartDate?: string
  departmentEndDate?: string
}

interface ExtendedDepartPlanItem extends Omit<DepartPlanItem, 'id'> {
  id: GridRowId
  isNew?: boolean
  [key: string]: unknown
}

export const EventDepartmentPlansTable: React.FC<EventDepartmentPlansTableProps> = ({
  eventId,
  departmentId,
  eventDistrict,
  departmentStartDate,
  departmentEndDate,
}) => {
  const queryClient = useQueryClient()

  const [open, setOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string | undefined>()
  const [selectedPlan, setSelectedPlan] = useState<DepartPlanItem>({} as DepartPlanItem)

  const { isLoading, data } = useFetchEventDepartmentPlanList(eventId, departmentId)
  const { data: lecturesLabaData } = useFetchLaboratoryByName('Лекторий')
  const { data: practiceLabaData } = useFetchLaboratoryByName('Практорий')
  const lecturesLabaId = (lecturesLabaData as { id?: number } | undefined)?.id
  const practiceLabaId = (practiceLabaData as { id?: number } | undefined)?.id

  const [rows, setRows] = useState<ExtendedDepartPlanItem[]>((data ?? []) as unknown as ExtendedDepartPlanItem[])
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})

  React.useEffect(() => {
    setRows((data ?? []) as unknown as ExtendedDepartPlanItem[])
  }, [data])

  const handleSaveNewItem = (item: ExtendedDepartPlanItem) => {
    const { id, isNew, ...postedData } = item
    return apiClient.put(`/api/eventList/${eventId}/department/${departmentId}/plan/`, postedData)
  }

  const handleDeleteItem = (id: GridRowId) => () => {
    apiClient
      .delete(`/api/eventList/${eventId}/department/${departmentId}/plan/${id}`)
      .then(() => {
        queryClient.invalidateQueries({
          queryKey: ['event', eventId, 'department', departmentId, 'plan'],
        })
      })
  }

  const handleSaveEditedItem = useCallback(
    (item: ExtendedDepartPlanItem) => {
      const { id, isNew, ...postedData } = item
      return apiClient.post(
        `/api/eventList/${eventId}/department/${departmentId}/plan/${id}`,
        postedData,
      )
    },
    [],
  )

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderRouteSelectEditCell = (params: any) => {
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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderLabaSelectEditCell = (params: any) => {
    const hookParams = {
      eventId,
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='laboratoryDictionary'
        nameField='laba'
        hook={useFetchLaboratoryForEvent as any}
        hookParams={hookParams}
      />
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderAscentHeadSelectEditCell = (params: any) => {
    const hookParams = {
      eventId,
      departmentId: departmentId,
      selectedDate: (params.row as ExtendedDepartPlanItem).start ?? null,
    }
    return (
      <SelectEditInputCell
        {...params}
        dictionaryName='departMembers'
        nameField='ascent_head'
        hook={useFetchEventDepartmentMemberList as any}
        hookParams={hookParams}
      />
    )
  }

  const handleClickOpen = (clickDate: string, clickPlan: DepartPlanItem) => () => {
    setOpen(true)
    setSelectedDate(clickDate)
    setSelectedPlan(clickPlan)
  }

  const columns = [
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
      valueOptions: DEPARTMENT_PLAN_TYPES,
    },
    {
      field: 'rout_name',
      headerName: 'Маршрут',
      width: 200,
      renderEditCell: renderRouteSelectEditCell,
      editable: true,
      valueGetter: (value: unknown, row: ExtendedDepartPlanItem) => {
        if (value) return `${(row as DepartPlanItem).mount_name}, ${value} (${(row as DepartPlanItem).rout_comp})`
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
      renderCell: (params: { row: unknown;[key: string]: unknown }) => {
        const buttonElement = useRef<HTMLButtonElement>(null)
        const r = params.row as ExtendedDepartPlanItem
        const isAscent = (r.type as string) === 'Восхождение'
        const isLaba = ['Занятие', 'Лекция', 'Практика'].includes(r.type as string)
        if (!(isAscent || isLaba)) {
          return <></>
        }
        if (!r.start) {
          return <></>
        }
        const itemDate = new Date(r.start as string)
        const isFutureDate = new Date() < itemDate
        const isPrevAcceptedRouteEqualsRoute =
          r.route === r.prev_accepted_route || !r.prev_accepted_route
        if (isAscent) {
          return (
            <Button
              size='small'
              variant='contained'
              onClick={handleClickOpen(r.start as string, r as DepartPlanItem)}
              ref={buttonElement}
              disabled={
                (!!r.accepted && isPrevAcceptedRouteEqualsRoute) ||
                isFutureDate ||
                !r.route
              }
            >
              Результат
            </Button>
          )
        }
        if (isLaba) {
          return (
            <Button
              size='small'
              variant='contained'
              onClick={handleClickOpen(r.start as string, r as DepartPlanItem)}
              ref={buttonElement}
              disabled={
                isFutureDate ||
                (r.type === 'Занятие' && !r.laba) ||
                !!r.accepted
              }
            >
              Результат
            </Button>
          )
        }
        return <></>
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

  const processRowUpdate = async (newRow: ExtendedDepartPlanItem, oldRow: ExtendedDepartPlanItem) => {
    eventDepartmentPlanValidationSchema.validateSync(newRow, { abortEarly: false })
    const handleSave = newRow.isNew ? handleSaveNewItem : handleSaveEditedItem
    await handleSave(newRow)
    queryClient.invalidateQueries({
      queryKey: ['event', eventId, 'department', departmentId, 'plan'],
    })
  }

  if (!eventId || !departmentId) return null
  return (
    <>
      <EditableTable<ExtendedDepartPlanItem>
        rows={rows}
        setRows={setRows}
        rowModesModel={rowModesModel}
        setRowModesModel={setRowModesModel}
        columns={columns as GridColDef[]}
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
        handleDeleteItem={handleDeleteItem}
        height='calc(100vh - 150px)'
        addButtonDisabled={!departmentId}
      />
      {selectedDate && selectedPlan.type === 'Восхождение' && (
        <PlanAscentAcceptDayDialog
          departmentId={departmentId}
          eventId={eventId}
          selectedDate={selectedDate}
          selectedPlan={selectedPlan}
          open={open}
          setOpen={setOpen}
          setSelectedDate={(date: string | null | undefined) => setSelectedDate(date ?? undefined)}
        />
      )}
      {selectedDate && ['Занятие', 'Лекция', 'Практика'].includes(selectedPlan.type ?? '') && (
        <PlanLabaAcceptDayDialog
          departmentId={departmentId}
          eventId={eventId}
          selectedDate={selectedDate}
          selectedPlan={selectedPlan}
          open={open}
          setOpen={setOpen}
          setSelectedDate={(date: string | null | undefined) => setSelectedDate(date ?? undefined)}
          lecturesLabaId={lecturesLabaId}
          practiceLabaId={practiceLabaId}
        />
      )}
    </>
  )
}
