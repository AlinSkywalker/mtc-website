import { CommunicationJournal } from '../../components/communication/CommunicationJournal'
import React from 'react'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Box from '@mui/material/Box'
import { EventDepartmentTable } from './tables/EventDepartmentTable'
import { EventDepartmentPlansTab } from './EventDepartmentPlansTab'
import { EventAllDepartmentMembersTable } from './tables/EventAllDepartmentMembersTable'
import { EventAllDepartmentMembersTableMobile } from './tables/EventAllDepartmentMembersTableMobile'
import { EventMemberDepartment } from './components/EventMemberDepartment'
import { useLocation, Route, Routes, Link, Navigate } from 'react-router-dom'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { useIsMobile } from '../../hooks/useIsMobile'
import { EventMemberDepartmentMobile } from './components/EventMemberDepartmentMobile'
import type { EventItem } from '../../types/api'

interface TabItem {
  name: string
  path: string
  label: string
  component: React.ReactElement
}

export const EventDepartmentTab: React.FC<{ event: EventItem<Date> }> = ({ event }) => {
  const location = useLocation()
  const isAdmin = useIsAdmin()
  const closed = event.status === 'closed'
  const isMobile = useIsMobile()
  if (!event) return null
  const basePath = `/crm/event/${event.id}/department`

  const tabs: TabItem[] = [
    {
      name: 'list',
      path: `/`,
      label: 'Список',
      component: (
        <EventDepartmentTable
          eventId={event.id}
          eventStart={event.event_start}
          eventFinish={event.event_finish}
          readOnly={!isAdmin}
        />
      ),
    },
    {
      name: 'depMembers',
      path: `/depMembers`,
      label: 'Состав',
      component: isMobile ? (
        <EventMemberDepartmentMobile eventId={event.id} />
      ) : (
        <EventMemberDepartment eventId={event.id} />
      ),
    },
    {
      name: 'depMembersView',
      path: `/depMembersView`,
      label: 'Просмотр состава',
      component: isMobile ? (
        <EventAllDepartmentMembersTableMobile
          eventId={event.id}
          eventStart={event.event_start}
          eventFinish={event.event_finish}
        />
      ) : (
        <EventAllDepartmentMembersTable
          eventId={event.id}
          eventStart={event.event_start}
          eventFinish={event.event_finish}
        />
      ),
    },
    {
      name: 'plans',
      path: `/plans`,
      label: 'Планы',
      component: (
        <EventDepartmentPlansTab
          eventId={event.id}
          eventDistrict={event.raion_id_list}
          eventStart={event.event_start}
          eventFinish={event.event_finish}
          readOnly={closed && !isAdmin}
        />
      ),
    },
    {
      name: 'journal',
      path: '/journal',
      label: 'Журнал связи',
      component: <CommunicationJournal key={event.id} event={event} />,
    },
  ]
  if (!isAdmin) tabs.splice(1, 1)
  const currentTab = tabs.findIndex((tab) => `${basePath}${tab.path}` === location.pathname)
  return (
    <>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={currentTab !== -1 ? currentTab : false}
          variant='scrollable'
          scrollButtons='auto'
        >
          {tabs.map((tab) => (
            <Tab key={tab.name} label={tab.label} component={Link} to={`${basePath}${tab.path}`} />
          ))}
        </Tabs>
      </Box>
      <Routes>
        {closed && !isAdmin && (
          <Route
            path='/depMembers'
            element={<Navigate replace to={`${basePath}/depMembersView`} />}
          />
        )}
        {tabs.map((tab) => (
          <Route key={tab.name} path={tab.path} element={tab.component} />
        ))}
      </Routes>
    </>
  )
}
