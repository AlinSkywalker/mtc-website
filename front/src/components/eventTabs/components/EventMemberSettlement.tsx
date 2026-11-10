import { Fragment, useState } from 'react'
import { useFetchEventFullBase } from '../../../queries/eventBase'
import { useFetchEventDepartmentList } from '../../../queries/eventDepartment'
import Grid from '@mui/material/Grid'
import { getDatesInRange } from '../../../utils/getDatesInRange'
import '../tables/EventAllDepartmentPlansTableStyle.css'
import IconButton from '@mui/material/IconButton'
import ScheduleIcon from '@mui/icons-material/Schedule'
import Tooltip from '@mui/material/Tooltip'
import { formatISO, parseISO } from 'date-fns'
import { Typography } from '@mui/material'
import type { EventFullBaseItem, DepartmentItem } from '../../../types/api'

export const EventMemberSettlement = ({
  eventId,
}: {
  eventId: number | undefined | null
  selectedMember: number | undefined | null
}) => {
  const [isShowPast, setIsShowPast] = useState(true)
  const { data: eventBaseData } = useFetchEventFullBase(eventId)
  const { data: departmentData } = useFetchEventDepartmentList(eventId ?? 0)

  const eventBase = eventBaseData as EventFullBaseItem | undefined
  const eventStart = eventBase?.event_start as string | undefined
  const eventFinish = eventBase?.event_finish as string | undefined
  const dates = getDatesInRange(
    eventStart ? parseISO(eventStart) : new Date(),
    eventFinish ? parseISO(eventFinish) : new Date(),
  )

  const handleShowPast = () => {
    setIsShowPast((prev) => !prev)
  }

  const renderCell = (department: DepartmentItem, date: string) => {
    const data = eventBaseData as Record<string, Record<number, string[]>> | undefined
    const depMembers = data?.[date]?.[department.id] || []

    return (
      <Grid key={department.id} className={'depPlanCell depPlanCell-inner depMembersCell'}>
        <Grid sx={{ textAlign: 'center' }}>
          {depMembers.map((item, index) => (
            <Fragment key={index}>
              <Typography variant='caption' className='depMember'>
                {item}
              </Typography>
            </Fragment>
          ))}
        </Grid>
      </Grid>
    )
  }

  if (!eventBaseData || !departmentData) return null

  return (
    <Grid container sx={{ width: '100%', overflow: 'scroll', height: 'calc(100vh - 150px)' }}>
      <Grid>
        <Grid
          sx={{ width: '100%', position: 'sticky', top: 0 }}
          container
          flexDirection={'row'}
          className='depPlanRow'
          flexWrap='nowrap'
        >
          <Grid className={'depPlanCell depPlanDateCell depPlanTitleCell'}>
            <Tooltip title='Показать прошедшие даты'>
              <IconButton aria-label='delete' color='primary' onClick={handleShowPast}>
                <ScheduleIcon />
              </IconButton>
            </Tooltip>
          </Grid>
          {(departmentData as DepartmentItem[]).map((department) => {
            return (
              <Grid
                key={department.id}
                className={'depPlanCell depPlanTitleCell depMembersCell'}
              >{`${department.depart_tip} ${department.depart_name}`}</Grid>
            )
          })}
        </Grid>
        {dates.map((item) => {
          const parts = item.date.match(/(\d+)/g)
          if (!parts || parts.length < 3) return null
          const itemDate = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10))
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
              <Grid className={'depPlanCell depPlanDateCell depMembersCell'}>
                {item.date.substring(0, 5)}
              </Grid>
              {(departmentData as DepartmentItem[]).map((department) =>
                renderCell(department, formatISO(itemDate, { representation: 'date' })),
              )}
            </Grid>
          )
        })}
      </Grid>
    </Grid>
  )
}
