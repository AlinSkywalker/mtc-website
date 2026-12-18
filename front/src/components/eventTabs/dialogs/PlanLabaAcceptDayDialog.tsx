import CloseIcon from '@mui/icons-material/Close'
import { Button, Checkbox, FormControl, Grid, MenuItem, Select, type SelectChangeEvent, Typography } from '@mui/material'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import { useQueryClient } from '@tanstack/react-query'
import React, { useEffect, useState, type ChangeEvent } from 'react'
import apiClient from '../../../api/api'
import { useFetchEventDepartmentMemberList } from '../../../queries/eventDepartment'
import { DataGrid, Toolbar, type GridRowSelectionModel } from '@mui/x-data-grid'
import { useFetchLaboratoryRouteDictionaryList } from '../../../queries/dictionary'
import { useFetchEventDepartPlanLabaAscent } from '../../../queries/eventDepartPlanLabaAscent'
import type { LaboratoryRouteItem, EventMemberItem, EventDepartPlanLabaAscentItem } from '../../../types/api'

interface PlanLabaAcceptDayDialogProps {
  eventId: number | undefined | null
  departmentId: number | undefined | null
  open: boolean
  setOpen: (open: boolean) => void
  selectedDate: string | undefined | null
  selectedPlan: { laba?: number | null; type?: string; id?: number } | null
  lecturesLabaId?: number | null
  practiceLabaId?: number | null
}

interface RouteState {
  id: number
  done: boolean
  labatr_name: string
  labatr_sl: string
  ascent_belay: string | number
  ascent_type: string
  member_id: number
}

interface MemberRoutes {
  [routeId: number]: RouteState
}

const emptyRowSelection: GridRowSelectionModel = {
  type: 'include',
  ids: new Set(),
}

export const PlanLabaAcceptDayDialog: React.FC<PlanLabaAcceptDayDialogProps> = ({
  eventId,
  departmentId,
  open,
  setOpen,
  selectedDate,
  selectedPlan,
  lecturesLabaId,
  practiceLabaId,
}) => {
  const queryClient = useQueryClient()

  let labaId = selectedPlan?.laba
  if (selectedPlan?.type === 'Лекция') {
    labaId = lecturesLabaId
  } else if (selectedPlan?.type === 'Практика') {
    labaId = practiceLabaId
  }
  const { data: laboratoryRouteData } = useFetchLaboratoryRouteDictionaryList({
    laboratoryId: labaId,
  })

  const [state, setState] = useState<{ [memberId: number]: MemberRoutes }>({})
  const [selectedMember, setSelectedMember] = useState<string>('')

  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>(emptyRowSelection)

  const { data: selectedDateDepartmentMembers } = useFetchEventDepartmentMemberList({
    eventId,
    departmentId,
    selectedDate,
  })

  const { isLoading: isLabaAscentsLoading, data: selectedDateDepartmentLabaAscents } =
    useFetchEventDepartPlanLabaAscent(eventId, departmentId, selectedPlan?.id ?? 0)

  const [memberRows, setMemberRows] = React.useState<Array<EventMemberItem & { id: number }>>([])

  React.useEffect(() => {
    setMemberRows(
      (selectedDateDepartmentMembers as EventMemberItem[] | undefined)?.map((item) => ({
        ...item,
        id: item.member_id as number,
      })) ?? [],
    )
  }, [selectedDateDepartmentMembers])

  useEffect(() => {
    const labRoutes = laboratoryRouteData as LaboratoryRouteItem[] | undefined
    const members = selectedDateDepartmentMembers as EventMemberItem[] | undefined
    const labAscents = selectedDateDepartmentLabaAscents as EventDepartPlanLabaAscentItem[] | undefined

    if (labRoutes?.length && members?.length) {
      const membersId: { [memberId: number]: MemberRoutes } = {}
      members.forEach((memberItem) => {
        const labaRoutes: MemberRoutes = {}
        labRoutes.forEach((routeItem) => {
          const { id, labatr_name, labatr_sl } = routeItem
          let done = false
          let ascent_belay: string | number = 'Уверенно'
          let ascent_type = 'Онсайт'
          if (!isLabaAscentsLoading) {
            const savedAscent = labAscents?.find(
              (ascentItem) =>
                ascentItem.ascent_member === memberItem.member_id &&
                ascentItem.laba_route === id,
            )
            if (savedAscent) {
              done = true
              ascent_belay = savedAscent.ascent_belay ?? 'Уверенно'
              ascent_type = savedAscent.ascent_type ?? 'Онсайт'
            }
          }
          labaRoutes[id] = {
            id,
            done,
            labatr_name,
            labatr_sl: labatr_sl ?? '',
            ascent_belay,
            ascent_type,
            member_id: memberItem.member_id as number,
          }
        })
        membersId[memberItem.member_id as number] = labaRoutes
      })
      setState(membersId)
    }
  }, [selectedDateDepartmentMembers, laboratoryRouteData, selectedDateDepartmentLabaAscents, isLabaAscentsLoading])

  const handleRowSelectionModelChange = (newRowSelectionModel: GridRowSelectionModel) => {
    setRowSelectionModel(newRowSelectionModel)
    let newMemberId = ''
    newRowSelectionModel.ids.forEach((item) => {
      newMemberId = String(item)
    })
    setSelectedMember(newMemberId)
  }

  const handleAcceptDay = (withAccept: boolean) => () => {
    const data: { id: number; done: boolean; ascent_member?: number; laba_route?: number }[] = []
    Object.entries(state).forEach(([memberId, routeObject]) => {
      Object.values(routeObject)
        .filter((route) => route.done)
        .forEach((route) => {
          data.push({ ...route, ascent_member: memberId, laba_route: route.id })
        })
    })
    if (!data.length) return

    const postData = {
      data,
      ascent_date: selectedDate,
    }
    apiClient
      .put(
        `/api/eventList/${eventId}/department/${departmentId}/plan/${selectedPlan?.id}/labaAscents?withAccept=${withAccept}`,
        postData,
      )
      .then((res) => {
        queryClient.invalidateQueries({
          queryKey: ['event', eventId, 'department', departmentId, 'plan'],
        })
        queryClient.invalidateQueries({
          queryKey: ['event', eventId, 'department', 'allDepartmentPlan'],
        })
        handleClose()
      })
  }

  const handleClose = () => {
    setOpen(false)
  }

  const membersColumns = [
    {
      field: 'member_fio',
      headerName: 'ФИО участника',
      width: 400,
    },
  ]

  const handleCheckRoute = (routeId: number) => (event: ChangeEvent<HTMLInputElement>) => {
    setState((prevState) => {
      const newState = { ...prevState }
      const memberId = Number(selectedMember)
      if (newState[memberId] && newState[memberId][routeId]) {
        newState[memberId] = {
          ...newState[memberId],
          [routeId]: {
            ...newState[memberId][routeId],
            done: event.target.checked,
          },
        }
      }
      return newState
    })
  }

  const handleChangeMark = (routeId: number) => (
    event: SelectChangeEvent,
    child: React.ReactNode,
  ) => {
    setState((prevState) => {
      const newState = { ...prevState }
      const memberId = Number(selectedMember)
      if (newState[memberId] && newState[memberId][routeId]) {
        let newValue: string = 'Уверенно'
        if (typeof child === 'string') {
          newValue = child
        } else if (typeof child === 'object' && child !== null && 'props' in child) {
          newValue = (child as { props: { value: string } }).props.value
        }
        newState[memberId] = {
          ...newState[memberId],
          [routeId]: {
            ...newState[memberId][routeId],
            ascent_belay: newValue,
          },
        }
      }
      return newState
    })
  }

  const renderRouteItem = (routeItem: RouteState) => {
    return (
      <Grid container alignItems={'center'} key={routeItem.id}>
        <Grid size={1}>
          <Checkbox checked={routeItem.done} onChange={handleCheckRoute(routeItem.id)} />
        </Grid>
        <Grid size={5}>
          <Typography>{routeItem.labatr_name}</Typography>
        </Grid>
        <Grid size={2}>
          <Typography>{routeItem.labatr_sl}</Typography>
        </Grid>
        <Grid size={4}>
          <FormControl fullWidth size='small'>
            <Select
              labelId='demo-simple-select-label'
              id='demo-simple-select'
              value={routeItem.ascent_belay}
              onChange={handleChangeMark(routeItem.id) as any}
            >
              <MenuItem value={'Уверенно'}>Уверенно</MenuItem>
              <MenuItem value={'Не уверенно'}>Не уверенно</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    )
  }

  return (
    <Dialog onClose={handleClose} open={open} maxWidth='xl'>
      <DialogTitle>
        Зачесть занятие
        <IconButton
          aria-label='close'
          onClick={handleClose}
          sx={(theme) => ({
            position: 'absolute',
            right: 8,
            top: 8,
            color: theme.palette.grey[500],
          })}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ minWidth: '1000px' }}>
        <Grid container>
          <Grid size={3} sx={{ height: `calc(100vh - 190px)` }}>
            <DataGrid
              editMode='row'
              rows={memberRows}
              columns={membersColumns}
              columnHeaderHeight={36}
              rowHeight={42}
              onRowSelectionModelChange={handleRowSelectionModelChange}
              rowSelectionModel={rowSelectionModel}
              showToolbar
              slots={{
                toolbar: () => {
                  return <Toolbar />
                },
              }}
            />
          </Grid>
          <Grid size={9} sx={{ height: `calc(100vh - 190px)`, overflowY: 'scroll' }}>
            <Grid container alignItems={'center'}>
              <Grid size={1}></Grid>
              <Grid size={5}>
                <Typography>Название трассы</Typography>
              </Grid>
              <Grid size={2}>
                <Typography>Сложность</Typography>
              </Grid>
              <Grid size={4}>
                <Typography>Оценка</Typography>
              </Grid>
            </Grid>
            {!laboratoryRouteData?.length && (
              <Grid container alignItems='center' direction={'column'} sx={{ mb: 4, mt: 4 }}>
                <Typography variant='h6'>В данной лаборатории нет маршрутов</Typography>
              </Grid>
            )}
            {selectedMember &&
              state[Number(selectedMember)] &&
              Object.values(state[Number(selectedMember)])?.map(renderRouteItem)}
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Отмена</Button>
        <Button onClick={handleAcceptDay(false)}>Сохранить</Button>
        <Button onClick={handleAcceptDay(true)} autoFocus variant='contained'>
          Сохранить и зачесть
        </Button>
      </DialogActions>
    </Dialog>
  )
}
