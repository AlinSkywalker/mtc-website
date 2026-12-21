import React, { useContext, useMemo, useState } from 'react'
import Grid from '@mui/material/Grid'
import { useFetchEventDepartmentList } from '../../queries/eventDepartment'
import { EventDepartmentPlansTable } from './tables/EventDepartmentPlansTable'
import { EventAllDepartmentPlansTable } from './tables/EventAllDepartmentPlansTable'
import { EventAllDepartmentPlansTableMobile } from './tables/EventAllDepartmentPlansTableMobile'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { format, parseISO } from 'date-fns'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { useGetUserEventPermisson } from '../../hooks/useGetUserPermisson'
import { AuthContext } from '../AuthContext'
import { useIsMobile } from '../../hooks/useIsMobile'
import type { DepartmentItem } from '../../types/api'

export const EventDepartmentPlansTab: React.FC<{
  eventId: number | undefined
  eventDistrict?: number[]
  eventStart: string
  eventFinish: string
  readOnly: boolean
}> = ({ eventId, eventDistrict, eventStart, eventFinish, readOnly }) => {
  const numericEventId = eventId ? Number(eventId) : undefined
  const isAdmin = useIsAdmin()
  const isMobile = useIsMobile()
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all')

  const { data } = useFetchEventDepartmentList(numericEventId ?? 0)
  const { isCurrentMemberST } = useGetUserEventPermisson(numericEventId ?? 0)
  const authContext = useContext(AuthContext)
  const currentUserId = authContext?.userInfo?.memberId ?? 0

  const selectedDepartmentStartDate = useMemo(() => {
    return (data as DepartmentItem[] | undefined)?.find((item) => String(item.id) === selectedDepartment)?.depart_dates
  }, [selectedDepartment, data])
  const selectedDepartmentEndDate = useMemo(() => {
    return (data as DepartmentItem[] | undefined)?.find((item) => String(item.id) === selectedDepartment)?.depart_datef
  }, [selectedDepartment, data])
  const handleSelectDepartment = (event: React.MouseEvent<HTMLElement>, newValue: string | null) => {
    if (newValue) {
      setSelectedDepartment(newValue)
    }
  }
  const typedData = data as DepartmentItem[] | undefined
  if (!typedData || typedData.length == 0) return
  const visibleDepartments = typedData.filter(
    (item) => isCurrentMemberST || item.depart_inst === currentUserId || isAdmin,
  )

  const isToggleDisplayed = visibleDepartments.length !== 0

  return (
    <Grid container spacing={1}>
      {isToggleDisplayed && (
        <ToggleButtonGroup
          value={selectedDepartment}
          exclusive
          onChange={handleSelectDepartment}
          aria-label='text alignment'
          sx={{
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            '& .MuiToggleButton-root': {
              whiteSpace: 'nowrap',
              flexShrink: 0,
            },
          }}
        >
          <ToggleButton value={'all'} aria-label='left aligned' key={0}>
            {`ВСЕ ОТДЕЛЕНИЯ`}
          </ToggleButton>
          {visibleDepartments.map((item) => (
            <ToggleButton value={item.id} aria-label='left aligned' key={item.id}>
              {`${item.depart_tip} ${item.depart_name} (${format(parseISO(item.depart_dates || ''), 'dd.MM')} - ${format(parseISO(item.depart_datef || ''), 'dd.MM')})`}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
      {selectedDepartment && selectedDepartment !== 'all' && (
        <Grid size={12}>
          <EventDepartmentPlansTable
            eventId={numericEventId}
            departmentId={Number(selectedDepartment)}
            eventDistrict={eventDistrict}
            departmentStartDate={selectedDepartmentStartDate}
            departmentEndDate={selectedDepartmentEndDate}
            canManage={!readOnly && visibleDepartments.some((item) => item.id === Number(selectedDepartment))}
          />
        </Grid>
      )}
      {selectedDepartment && selectedDepartment === 'all' && (
        <Grid size={12}>
          {isMobile ? (
            <EventAllDepartmentPlansTableMobile
              eventId={numericEventId}
              eventStart={eventStart}
              eventFinish={eventFinish}
              eventDistrict={eventDistrict?.[0] ?? undefined}
              readOnly={readOnly}
            />
          ) : (
            <EventAllDepartmentPlansTable
              eventId={numericEventId}
              eventStart={eventStart}
              eventFinish={eventFinish}
              eventDistrict={eventDistrict?.[0] ?? undefined}
              readOnly={readOnly}
            />
          )}
        </Grid>
      )}
    </Grid>
  )
}
