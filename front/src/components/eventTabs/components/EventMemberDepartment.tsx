import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  useFetchEventMemberDepartmentList,
  useFetchEventDepartmentListForMember,
} from '../../../queries/eventDepartment'
import apiClient from '../../../api/api'
import { useQueryClient } from '@tanstack/react-query'
import { EditableTable } from '../../EditableTable'
import { useFetchEventMemberList } from '../../../queries/event'
import { SelectEditInputCell } from '../../dataGridCell/SelectEditInputCell'
import Grid from '@mui/material/Grid'
import { DataGrid, GridEditInputCell, Toolbar, type GridRowModesModel, type GridCellParams, type GridRowSelectionModel } from '@mui/x-data-grid'
import { Button, Select, MenuItem } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import ErrorIcon from '@mui/icons-material/Error'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { red } from '@mui/material/colors'
import { dateColumnType } from '../../dataGridCell/GridEditDateCell'
import type { EventMemberItem, DepartmentItem } from '../../../types/api'

interface DepartmentForMemberItem extends DepartmentItem {
  depart_tip?: string
  depart_name?: string
  depart_dates?: string
  depart_datef?: string
  depart_plans?: Record<string, string>
}

interface MemberRow extends EventMemberItem {
  allDaysWithDept?: boolean
  fio?: string
}

interface DepartmentDateRow {
  id: number
  isNew?: boolean
  membd_date?: string
  membd_dep?: number
  department?: string
  depart_plan?: string
  existedDept?: boolean
  [key: string]: unknown
}

const defaultItem = {
  member_fio: '',
  membd_memb: '',
}

const emptyRowSelection: GridRowSelectionModel = {
  type: 'include',
  ids: new Set(),
}

function selectedMemberId({ type, ids }: GridRowSelectionModel) {
  const rowId = type === 'include' ? ids.values().next().value : undefined
  return rowId === undefined ? null : Number(rowId)
}

export const EventMemberDepartment = ({ eventId }: { eventId: number | undefined | null }) => {
  const queryClient = useQueryClient()

  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>(emptyRowSelection)
  const [selectedDepartment, setSelectedDepartment] = useState<string>('')
  const [rows, setRows] = useState<DepartmentDateRow[]>([])
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({})
  const selectedMember = selectedMemberId(rowSelectionModel)

  const handleRowSelectionModelChange = (newRowSelectionModel: GridRowSelectionModel) => {
    setRowSelectionModel(newRowSelectionModel)
    if (selectedMemberId(newRowSelectionModel) === selectedMember) return
    setRows([])
    setRowModesModel({})
    setSelectedDepartment('')
  }

  const { data: membersData } = useFetchEventMemberList(eventId ?? 0)
  const someMembersHasNoDepartment = useMemo(() => {
    return membersData?.some((item) => !item.allDaysWithDept)
  }, [membersData])

  const [membersRows, setMembersRows] = useState<MemberRow[]>([])

  useEffect(() => {
    if (membersData) {
      setMembersRows(membersData as MemberRow[])
    }
  }, [membersData])

  const { isLoading, data } = useFetchEventMemberDepartmentList({
    eventId,
    memberId: selectedMember,
  })

  useEffect(() => {
    if (data) {
      setRows(data as DepartmentDateRow[])
    }
  }, [data])

  const { data: departmentForMemberData } = useFetchEventDepartmentListForMember({
    eventId,
    memberId: selectedMember,
  })

  const handleSaveEditedItem = useCallback(
    (newRow: DepartmentDateRow, oldRow: DepartmentDateRow) => {
      const { id, isNew, ...postedData } = newRow
      return apiClient.post(
        `/api/eventList/${eventId}/member/${selectedMember}/departmentForDate`,
        postedData,
      )
    },
    [eventId, selectedMember],
  )

  const selectCallback = useCallback(
    (id: number | string, row: Record<string, unknown>, apiRef: any, newValue: { item: DepartmentForMemberItem } | null) => {
      if (newValue) {
        const selectedDeptAndDayPlan = newValue.item.depart_plans?.[String((row as { membd_date?: string }).membd_date)]
        apiRef.setEditCellValue({
          id,
          field: 'depart_plan',
          value: selectedDeptAndDayPlan || '',
        })
      }
    },
    [],
  )

  const renderDepartmentSelectEditCell = (params: GridCellParams) => {
    const hookParams = {
      eventId,
      memberId: selectedMember,
      selectedDate: String(params.row.membd_date),
    }
    return (
      <SelectEditInputCell
        id={params.id}
        value={String(params.value || '')}
        field={params.field}
        hasFocus={false}
        dictionaryName='department'
        nameField='membd_dep'
        hook={useFetchEventDepartmentListForMember as any}
        hookParams={hookParams}
        secondarySource='date'
        selectCallback={selectCallback as any}
        row={params.row}
      />
    )
  }

  const columns = [
    {
      ...dateColumnType,
      headerName: 'Дата',
      width: 150,
      field: 'membd_date',
    },
    {
      field: 'department',
      headerName: 'Отделение',
      width: 300,
      renderEditCell: renderDepartmentSelectEditCell,
      editable: true,
    },
    {
      field: 'depart_plan',
      headerName: 'Планы отделения',
      width: 250,
      editable: true,
      renderEditCell: (props: GridCellParams) => {
        return (
          <GridEditInputCell
            id={props.id}
            field={props.field}
            value={props.value}
            row={props.row}
            hasFocus={props.hasFocus}
            cellMode={props.cellMode}
            api={props.api}
            tabIndex={props.tabIndex}
            rowNode={props.rowNode as any}
            colDef={props.colDef}
            formattedValue={props.formattedValue}
            isEditable={props.isEditable}
          />
        )
      },
    },
    { field: 'membd_dep', headerName: 'membd_dep', width: 0, editable: true },
    { field: 'existedDept', headerName: 'existedDept', width: 0, editable: true },
  ]

  const fieldToFocus = 'membd_date'
  const columnVisibilityModel = {
    membd_dep: false,
    existedDept: false,
  }

  const renderMemberFioCell = (params: { row: { allDaysWithDept?: boolean; fio?: string } }) => {
    if (!params.row.allDaysWithDept) {
      return (
        <>
          {params.row.fio}
          <Tooltip title='У участника не указано отделение на некоторые дни'>
            <IconButton sx={{ marginLeft: 1, color: red[500] }}>
              <ErrorIcon />
            </IconButton>
          </Tooltip>
        </>
      )
    } else {
      return params.row.fio
    }
  }

  const membersColumns = [
    {
      field: 'fio',
      headerName: 'ФИО участника',
      width: 400,
      renderCell: renderMemberFioCell,
    },
  ]

  const processRowUpdate = async (newRow: DepartmentDateRow, oldRow: DepartmentDateRow) => {
    await handleSaveEditedItem(newRow, oldRow)
    queryClient.invalidateQueries({
      queryKey: ['event', eventId, 'member', selectedMember, 'departmentByDate'],
    })
  }

  const handleClickAddDepartment = useCallback(async () => {
    const postedData = {
      departmentId: selectedDepartment,
    }

    await apiClient.post(
      `/api/eventList/${eventId}/member/${selectedMember}/departmentForAllDates`,
      postedData,
    )
    queryClient.invalidateQueries({
      queryKey: ['event', eventId, 'member', selectedMember, 'departmentByDate'],
    })
  }, [eventId, selectedMember, selectedDepartment])

  const handleChangeDepartmentSelect = (event: { target: { value: string } }) => {
    setSelectedDepartment(event.target.value)
  }

  const toolbar = (
    <Toolbar>
      <Grid sx={{ flexGrow: 1 }}>
        <Select
          sx={{ width: 300 }}
          onChange={handleChangeDepartmentSelect}
          value={selectedDepartment}
        >
          {(departmentForMemberData as DepartmentForMemberItem[] | undefined)?.map((item, index) => (
            <MenuItem
              key={index}
              value={item.id}
            >{`${item.depart_tip} ${item.depart_name} (${item.depart_dates} - ${item.depart_datef})`}</MenuItem>
          ))}
        </Select>
        <Button
          color='primary'
          startIcon={selectedDepartment ? <AddIcon /> : <></>}
          onClick={handleClickAddDepartment}
          disabled={!selectedMember}
        >
          {selectedDepartment ? 'Добавить в отделение на все даты' : 'Сбросить отделения'}
        </Button>
      </Grid>
    </Toolbar>
  )

  if (!eventId) return null

  return (
    <Grid container>
      <Grid size={5} sx={{ height: `calc(100vh - 150px)` }}>
        <DataGrid
          rows={membersRows}
          columns={membersColumns}
          columnHeaderHeight={36}
          rowHeight={42}
          onRowSelectionModelChange={handleRowSelectionModelChange}
          rowSelectionModel={rowSelectionModel}
          disableMultipleRowSelection
          disableRowSelectionExcludeModel
          showToolbar
          slots={{ toolbar: Toolbar }}
          slotProps={{
            toolbar: {
              children: someMembersHasNoDepartment ? (
                <Grid sx={{ flexGrow: 1 }}>
                  <Tooltip title='У некоторых участников не указано отделение на некоторые дни'>
                    <IconButton sx={{ color: red[500] }}>
                      <ErrorIcon />
                    </IconButton>
                  </Tooltip>
                </Grid>
              ) : null,
            },
          }}
        />
      </Grid>
      <Grid size={7}>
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
          toolbar={toolbar}
          isCellEditable={(params) => params.field !== 'membd_date'}
        />
      </Grid>
    </Grid>
  )
}
