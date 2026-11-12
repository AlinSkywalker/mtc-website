import React from 'react'
import { useParams, useLocation, Routes, Route, Link } from 'react-router-dom'
import { Box, Tab, Tabs } from '@mui/material'
import Grid from '@mui/material/Grid'

import { useIsAdmin } from '../../hooks/useIsAdmin'
import { EventBaseSettlementTab } from './EventBaseSettlementTab'
import { EventBaseTable } from '../tables/EventBaseTable'

interface TabItem {
  name: string
  path: string
  label: string
  component: React.ReactElement
}

export const EventBaseTab: React.FC = () => {
  const { id: eventId } = useParams<{ id: string }>()

  const readOnly = !useIsAdmin()

  const location = useLocation()
  const basePath = `/crm/event/${eventId}/base`

  const numericEventId = eventId ? Number(eventId) : undefined

  const tabs: TabItem[] = [
    {
      name: 'baseList',
      path: '/',
      label: 'Базы',
      component: <EventBaseTable eventId={numericEventId} readOnly={readOnly} />,
    },
    {
      name: 'settlement',
      path: '/settlement',
      label: 'Расселение',
      component: (
        <Grid container spacing={1}>
          <EventBaseSettlementTab />
        </Grid>
      ),
    },
  ]
  const currentTab = tabs.findIndex((tab) => `${basePath}${tab.path}` === location.pathname)

  return (
    <>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={currentTab !== -1 ? currentTab : false}
          variant='scrollable'
          scrollButtons='auto'
        >
          {tabs.map((tab, index) => (
            <Tab key={index} label={tab.label} component={Link} to={`${basePath}${tab.path}`} />
          ))}
        </Tabs>
      </Box>
      <Routes>
        {tabs.map((tab, index) => (
          <Route key={index} path={`${tab.path}/*`} element={tab.component} />
        ))}
      </Routes>
    </>
  )
}
