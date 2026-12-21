import { isPlanEditable } from '../../../utils/isPlanEditable'
import { isDepartmentActiveOn } from '../../../utils/isDepartmentActiveOn'
import React, { useState } from 'react'
import {
  useFetchEventAllDepartmentPlanList,
  useFetchEventDepartmentList,
} from '../../../queries/eventDepartment'
import { useIsAdmin } from '../../../hooks/useIsAdmin'
import { useAuth } from '../../../hooks/useAuth'
import { useGetUserEventPermisson } from '../../../hooks/useGetUserPermisson'
import Grid from '@mui/material/Grid'
import { getDatesInRange } from '../../../utils/getDatesInRange'
import './EventAllDepartmentPlansTableStyle.css'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ScheduleIcon from '@mui/icons-material/Schedule'
import Tooltip from '@mui/material/Tooltip'
import { formatISO } from 'date-fns'
import { EventDepartmentPlanDialog } from '../../../components/eventTabs/dialogs/EventDepartmentPlanDialog'
import { DeletePlanButton } from '../../../components/eventTabs/components/DeletePlanButton'
import { PlanActionButton } from '../../../components/eventTabs/components/PlanActionButton'
import { DepartPlanItem, DepartmentItem } from '../../../types/api'

interface EventAllDepartmentPlansTableProps {
  eventId: number | undefined | null
  eventStart: Date
  eventFinish: Date
  eventDistrict?: number
  readOnly: boolean
}

export const EventAllDepartmentPlansTable: React.FC<EventAllDepartmentPlansTableProps> = ({
  eventId,
  eventStart,
  eventFinish,
  eventDistrict,
  readOnly,
}) => {
  const { data } = useFetchEventAllDepartmentPlanList(eventId)
  const { data: departmentData } = useFetchEventDepartmentList(eventId ?? 0)
  const dates = getDatesInRange(new Date(eventStart), new Date(eventFinish))
  const isPastEvent = new Date(eventFinish) < new Date()
  const [isShowPast, setIsShowPast] = useState(isPastEvent)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<DepartPlanItem | null>(null)
  const isAdmin = useIsAdmin()
  const { isCurrentMemberST } = useGetUserEventPermisson(eventId ?? 0)
  const {
    userInfo: { memberId },
  } = useAuth()

  const handleShowPast = () => {
    setIsShowPast((prev) => !prev)
  }

  const handleOpenDialog =
    (departmentId: number, date: string, plan: DepartPlanItem | null = null) =>
      () => {
        setSelectedDepartmentId(departmentId)
        setSelectedDate(date)
        setSelectedPlan(plan)
        setDialogOpen(true)
      }

  const renderCell = (department: DepartmentItem, date: string) => {
    const plans = data?.filter(
      (plan) => plan.department === department.id && plan.start === date,
    )
    const canManage =
      !readOnly && (isAdmin || isCurrentMemberST || (memberId > 0 && memberId === department.depart_inst))

    const renderPlanPlace = (plan: DepartPlanItem) => {
      if (plan?.type === 'Занятие' || plan?.type === 'Отдых' || plan?.type === 'Подход/отход') {
        return plan.laba_name
      } else if (plan?.type === 'Восхождение') {
        return `${plan.rout_name}(${plan.rout_comp}) - ${plan.mount_name}`
      }
      return ''
    }

    return (
      <Grid key={department.id} className={'depPlanCell depPlanCell-inner'}>
        {plans && plans.length > 0 ? (
          plans.map((plan, index) => (
            <Grid
              key={index}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: index < plans.length - 1 ? 0.5 : 0,
              }}
            >
              <Grid
                sx={{
                  fontWeight: 'bold',
                  textAlign: 'center',
                  flex: 1,
                }}
              >
                {plan.type}
                <Grid sx={{ textAlign: 'center', fontWeight: 'normal' }}>
                  {renderPlanPlace(plan)}
                </Grid>
              </Grid>
              {eventId && canManage && isPlanEditable(plan) && (
                <div className='ml-2 flex shrink-0 items-center gap-1'>
                  <PlanActionButton
                    aria-label='Редактировать план'
                    title='Редактировать план'
                    onClick={handleOpenDialog(department.id, date, plan)}
                  >
                    <EditOutlinedIcon />
                  </PlanActionButton>
                  <DeletePlanButton eventId={eventId} departmentId={department.id} plan={plan} />
                </div>
              )}
            </Grid>
          ))
        ) : !readOnly && isAdmin && isDepartmentActiveOn(department, date) ? (
          <Button
            variant='outlined'
            size='small'
            onClick={handleOpenDialog(department.id, date)}
            className='addDepPlanButton'
          >
            Добавить
          </Button>
        ) : null}
      </Grid>
    )
  }

  if (!data || !departmentData) return null

  return (
    <Grid container sx={{ width: '100%', overflow: 'scroll', height: 'calc(100vh - 150px)' }}>
      <Grid
        sx={{ width: '100%', position: 'sticky', top: 0, zIndex: 1 }}
        container
        flexDirection={'row'}
        className='depPlanRow'
        flexWrap='nowrap'
      >
        <Grid className={'depPlanCell depPlanDateCell depPlanTitleCell'}>
          {new Date(eventStart) < new Date() && (
            <Tooltip title={isShowPast ? 'Скрыть прошедшие даты' : 'Показать прошедшие даты'}>
              <IconButton aria-label='delete' color='primary' onClick={handleShowPast}>
                <ScheduleIcon />
              </IconButton>
            </Tooltip>
          )}
        </Grid>
        {departmentData.map((department) => {
          return (
            <Grid
              key={department.id}
              className={'depPlanCell depPlanTitleCell'}
            >{`${department.depart_tip} ${department.depart_name}`}</Grid>
          )
        })}
      </Grid>
      {dates.map((item) => {
        const parts = item.date.match(/(\d+)/g)
        const day = parseInt(parts?.[0] ?? '0', 10)
        const month = parseInt(parts?.[1] ?? '0', 10) - 1
        const year = parseInt(parts?.[2] ?? '0', 10)
        const itemDate = new Date(year, month, day)
        const currentDate = new Date()
        currentDate.setHours(0, 0, 0, 0)
        const isPastDate = currentDate > itemDate
        let rowClassName = isPastDate ? 'depPlanRow depPlanRowPast' : 'depPlanRow'

        if (!isShowPast && isPastDate) return null

        return (
          <Grid
            key={item.id}
            sx={{ width: '100%' }}
            container
            flexDirection={'row'}
            className={rowClassName}
            flexWrap='nowrap'
          >
            <Grid className={'depPlanCell depPlanDateCell'}>{item.date.substring(0, 5)}</Grid>
            {departmentData.map((department) =>
              renderCell(department, formatISO(itemDate, { representation: 'date' })),
            )}
          </Grid>
        )
      })}
      <EventDepartmentPlanDialog
        eventId={eventId}
        departmentId={selectedDepartmentId}
        date={selectedDate ?? ''}
        plan={selectedPlan}
        fixedDistrict={eventDistrict ? [eventDistrict] : undefined}
        open={!readOnly && dialogOpen}
        setOpen={setDialogOpen}
      />
    </Grid>
  )
}
