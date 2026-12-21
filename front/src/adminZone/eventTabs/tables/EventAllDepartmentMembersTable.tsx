import React, { Fragment, useState, useMemo } from 'react'
import {
  useFetchEventAllDepartmentMembersList,
  useFetchEventDepartmentList,
} from '../../../queries/eventDepartment'
import Grid from '@mui/material/Grid'
import { getDatesInRange } from '../../../utils/getDatesInRange'
import './EventAllDepartmentPlansTableStyle.css'
import IconButton from '@mui/material/IconButton'
import ScheduleIcon from '@mui/icons-material/Schedule'
import Tooltip from '@mui/material/Tooltip'
import { formatISO } from 'date-fns'
import { Typography } from '@mui/material'
import { DepartmentItem } from '../../../types/api'

interface EventAllDepartmentMembersTableProps {
  eventId: number | undefined | null
  eventStart: Date
  eventFinish: Date
}

export const EventAllDepartmentMembersTable: React.FC<EventAllDepartmentMembersTableProps> = ({
  eventId,
  eventStart,
  eventFinish,
}) => {
  const { data } = useFetchEventAllDepartmentMembersList(eventId)
  const { data: departmentData } = useFetchEventDepartmentList(eventId ?? 0)
  const dates = getDatesInRange(new Date(eventStart), new Date(eventFinish))
  const isPastEvent = new Date(eventFinish) < new Date()
  const [isShowPast, setIsShowPast] = useState(isPastEvent)

  const handleShowPast = () => {
    setIsShowPast((prev) => !prev)
  }

  // Transform DepartmentMemberItem[] into Record<string, Record<number, { id: number; name: string }[]>>
  const membersByDateAndDept = useMemo<
    Record<string, Record<number, { id: number; name: string }[]>>
  >(() => {
    const map: Record<string, Record<number, { id: number; name: string }[]>> = {}
    if (!data || !Array.isArray(data)) return map

    for (const item of data) {
      const date = item.membd_date ?? ''
      const deptId = item.membd_dep ?? 0
      if (!map[date]) map[date] = {}
      if (!map[date][deptId]) map[date][deptId] = []
      map[date][deptId].push({ id: item.id, name: item.fio ?? '' })
    }
    return map
  }, [data])

  const renderCell = (department: DepartmentItem, date: string) => {
    const depMembers = membersByDateAndDept[date]?.[department.id] || []

    return (
      <Grid key={department.id} className={'depPlanCell depPlanCell-inner depMembersCell'}>
        <Grid sx={{ textAlign: 'center' }}>
          {depMembers.map((item) => (
            <Fragment key={item.id}>
              <Typography variant='caption' className='depMember'>
                {item.name}
              </Typography>
            </Fragment>
          ))}
        </Grid>
      </Grid>
    )
  }

  if (!data || !departmentData) return <Typography>Загрузка...</Typography>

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
          {departmentData.map((department: DepartmentItem) => {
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
          const day = parseInt(parts?.[0] ?? '0', 10)
          const month = parseInt(parts?.[1] ?? '0', 10) - 1
          const year = parseInt(parts?.[2] ?? '0', 10)
          const itemDate = new Date(year, month, day)
          const currentDate = new Date()
          currentDate.setHours(0, 0, 0, 0)
          const isPastDate = currentDate > itemDate
          const rowClassName = isPastDate ? 'depPlanRow depPlanRowPast' : 'depPlanRow'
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
              {departmentData.map((department: DepartmentItem) =>
                renderCell(department, formatISO(itemDate, { representation: 'date' })),
              )}
            </Grid>
          )
        })}
      </Grid>
    </Grid>
  )
}
