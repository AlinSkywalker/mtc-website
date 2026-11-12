import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Container from '@mui/material/Container'
import { useFetchEvent } from '../queries/event'
import { useLocation, useParams, Route, Routes, Link } from 'react-router-dom'
import { CircularProgress, Typography } from '@mui/material'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Box from '@mui/material/Box'
import { format, parseISO } from 'date-fns'
import { useGetUserEventPermisson } from '../hooks/useGetUserPermisson'
import { useIsAdmin } from '../hooks/useIsAdmin'
import { useGetEventTabs } from '../hooks/useGetEventTabs'
import type { EventItem } from '../types/api'

interface EventTab {
  name: string
  path: string
  label: string
  component: React.ReactNode
  adminOnly: boolean
}

export const EventInfoPage = () => {
  const params = useParams<{ id: string }>()
  const { id: currentId } = params

  const location = useLocation()

  const { isLoading, data } = useFetchEvent(Number(currentId))
  const { isCurrentMemberST } = useGetUserEventPermisson(Number(currentId))
  const isAdmin = useIsAdmin()
  const readOnly = !isAdmin && !isCurrentMemberST

  const basePath = `/crm/event/${currentId}`

  const { eventTabs, roEventTabs } = useGetEventTabs(data as EventItem | undefined)
  const tabs: EventTab[] = readOnly ? roEventTabs : eventTabs
  const currentTab = tabs.findIndex(
    (tab) =>
      `${basePath}${tab.path}` === location.pathname ||
      (tab.path !== '/' && location.pathname.startsWith(`${basePath}${tab.path}`)),
  )

  if (isLoading) {
    return (
      <Container
        maxWidth={false}
        sx={{ height: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
      >
        <CircularProgress />
      </Container>
    )
  }

  const eventData = data as EventItem | undefined

  return (
    <Container
      maxWidth={false}
      sx={{ minHeight: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
    >
      <Card sx={{}}>
        <Grid
          container
          flexDirection='row'
          sx={{ margin: '8px 0' }}
          alignItems={'center'}
        >
          <Grid size={12}>
            <Typography variant='h5' sx={{ paddingLeft: 2 }}>
              {eventData?.event_name}
            </Typography>
          </Grid>
          <Grid size={12}>
            <Typography
              variant='h6'
              sx={{ paddingLeft: 2 }}
            >{`${format(eventData?.event_start ? parseISO(String(eventData.event_start)) : new Date(), 'dd.MM.yyyy')} - ${format(eventData?.event_finish ? parseISO(String(eventData.event_finish)) : new Date(), 'dd.MM.yyyy')}`}</Typography>
          </Grid>
        </Grid>
      </Card>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={currentTab !== -1 ? currentTab : false}
          variant='scrollable'
          scrollButtons='auto'
          allowScrollButtonsMobile
        >
          {tabs.map((tab, index) => (
            <Tab key={index} label={tab.label} component={Link} to={`${basePath}${tab.path}`} />
          ))}
        </Tabs>
      </Box>
      <Routes>
        {eventTabs.map((tab, index) => (
          <Route key={index} path={`${tab.path}/*`} element={tab.component} />
        ))}
      </Routes>
    </Container>
  )
}
