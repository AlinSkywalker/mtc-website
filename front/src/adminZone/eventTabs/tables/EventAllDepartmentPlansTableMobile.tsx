import { isPlanEditable } from '../../../utils/isPlanEditable'
import { isDepartmentActiveOn } from '../../../utils/isDepartmentActiveOn'
import React, { useState, useMemo, useCallback } from 'react'
import {
  useFetchEventAllDepartmentPlanList,
  useFetchEventDepartmentList,
} from '../../../queries/eventDepartment'
import { useIsAdmin } from '../../../hooks/useIsAdmin'
import { useAuth } from '../../../hooks/useAuth'
import { useGetUserEventPermisson } from '../../../hooks/useGetUserPermisson'
import { formatISO, format } from 'date-fns'
import { EventDepartmentPlanDialog } from '../../../components/eventTabs/dialogs/EventDepartmentPlanDialog'
import { DeletePlanButton } from '../../../components/eventTabs/components/DeletePlanButton'
import { PlanActionButton } from '../../../components/eventTabs/components/PlanActionButton'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ScheduleIcon from '@mui/icons-material/Schedule'
import Tooltip from '@mui/material/Tooltip'
import './EventAllDepartmentPlansTableMobile.css'
import { Typography } from '@mui/material'
import { DepartPlanItem, DepartmentItem } from '../../../types/api'

interface EventAllDepartmentPlansTableMobileProps {
  eventId: number | undefined | null
  eventStart: Date
  eventFinish: Date
  eventDistrict?: number
  readOnly: boolean
}

export const EventAllDepartmentPlansTableMobile: React.FC<
  EventAllDepartmentPlansTableMobileProps
> = ({ eventId, eventStart, eventFinish, eventDistrict, readOnly }) => {
  const { data } = useFetchEventAllDepartmentPlanList(eventId)
  const { data: departmentData } = useFetchEventDepartmentList(eventId ?? 0)
  const isPastEvent = new Date(eventFinish) < new Date()
  const [isShowPast, setIsShowPast] = useState(isPastEvent)
  const [collapsedDates, setCollapsedDates] = useState<Set<string>>(() => new Set())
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

  const toggleDate = useCallback((dateStr: string) => {
    setCollapsedDates((prev) => {
      const next = new Set(prev)
      if (next.has(dateStr)) {
        next.delete(dateStr)
      } else {
        next.add(dateStr)
      }
      return next
    })
  }, [])

  const handleOpenDialog =
    (departmentId: number, date: string, plan: DepartPlanItem | null = null) =>
    () => {
      setSelectedDepartmentId(departmentId)
      setSelectedDate(date)
      setSelectedPlan(plan)
      setDialogOpen(true)
    }

  // Build a map: "YYYY-MM-DD" -> { departmentId -> [plans] }
  const plansByDateAndDept = useMemo<Record<string, Record<number, DepartPlanItem[]>>>(() => {
    const map: Record<string, Record<number, DepartPlanItem[]>> = {}
    if (!data) return map
    for (const plan of data) {
      const dateKey = plan.start ?? ''
      if (!map[dateKey]) map[dateKey] = {}
      const deptId = plan.department ?? 0
      if (!map[dateKey][deptId]) map[dateKey][deptId] = []
      map[dateKey][deptId].push(plan)
    }
    return map
  }, [data])

  // Generate array of dates in range
  const datesInRange = useMemo<Date[]>(() => {
    const start = new Date(eventStart)
    const end = new Date(eventFinish)
    const result: Date[] = []
    const current = new Date(start)
    while (current <= end) {
      result.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }
    return result
  }, [eventStart, eventFinish])

  const renderPlanText = (plan: DepartPlanItem) => {
    const typeBold = <strong>{plan.type}</strong>

    if (plan?.type === 'Занятие' || plan?.type === 'Отдых' || plan?.type === 'Подход/отход') {
      return (
        <>
          {typeBold}. {plan.laba_name}
        </>
      )
    } else if (plan?.type === 'Восхождение') {
      return (
        <>
          {typeBold}. {plan.rout_name} ({plan.rout_comp}) - {plan.mount_name}
        </>
      )
    }
    return plan?.type ? typeBold : ''
  }

  if (!data || !departmentData) return null

  return (
    <div className='mobile-plans-container'>
      {new Date(eventStart) < new Date() && (
        <div className='mobile-toolbar'>
          <Tooltip title='Показать прошедшие даты'>
            <Button
              color='primary'
              onClick={handleShowPast}
              startIcon={<ScheduleIcon />}
              variant='contained'
            >
              {isShowPast ? 'Скрыть прошедшие даты' : 'Показать прошедшие даты'}
            </Button>
          </Tooltip>
        </div>
      )}
      {datesInRange
        .filter((date) => {
          if (isShowPast) return true
          const currentDate = new Date()
          currentDate.setHours(0, 0, 0, 0)
          return date >= currentDate
        })
        .map((date) => {
          const dateStr = formatISO(date, { representation: 'date' })
          const dateFormatted = format(date, 'dd.MM.yyyy')
          const plansForDate = plansByDateAndDept[dateStr] || {}

          return (
            <div key={dateStr} className='mobile-date-section'>
              <div className='mobile-date-header-row'>
                <Typography
                  variant='h6'
                  color='primary'
                  fontWeight={600}
                  className='mobile-date-header'
                >
                  {dateFormatted}
                </Typography>
                <IconButton
                  size='small'
                  onClick={() => toggleDate(dateStr)}
                  className='mobile-date-toggle'
                >
                  <ExpandMoreIcon className={collapsedDates.has(dateStr) ? '' : 'expanded'} />
                </IconButton>
              </div>
              {!collapsedDates.has(dateStr) && (
                <>
                  {departmentData.map((department: DepartmentItem) => {
                    const plans = plansForDate[department.id] || []
                    const canManage =
                      !readOnly &&
                      (isAdmin ||
                        isCurrentMemberST ||
                        (memberId > 0 && memberId === department.depart_inst))

                    return (
                      <div key={department.id} className='mobile-department-card'>
                        <div className='mobile-dept-name'>
                          {department.depart_tip} {department.depart_name}
                        </div>

                        {plans.length > 0 ? (
                          <div className='mobile-dept-plans'>
                            {plans.map((plan) => (
                              <div key={plan.id} className='mobile-dept-plan-item'>
                                <span className='mobile-dept-plan-text'>
                                  {renderPlanText(plan)}
                                </span>
                                {!!eventId && canManage && isPlanEditable(plan) && (
                                  <div className='flex shrink-0 items-center gap-1'>
                                    <PlanActionButton
                                      aria-label='Редактировать план'
                                      title='Редактировать план'
                                      onClick={handleOpenDialog(department.id, dateStr, plan)}
                                    >
                                      <EditOutlinedIcon />
                                    </PlanActionButton>
                                    <DeletePlanButton
                                      eventId={eventId}
                                      departmentId={department.id}
                                      plan={plan}
                                    />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : !readOnly && isAdmin && isDepartmentActiveOn(department, dateStr) ? (
                          <Button
                            variant='outlined'
                            size='small'
                            onClick={handleOpenDialog(department.id, dateStr)}
                            className='mobile-add-btn'
                          >
                            + Добавить
                          </Button>
                        ) : null}
                      </div>
                    )
                  })}
                </>
              )}
            </div>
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
    </div>
  )
}
