import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Container from '@mui/material/Container'
import { useFetchEvent } from '../queries/event'
import { useLocation, useParams, Navigate, Route, Routes, Link } from 'react-router-dom'
import { CircularProgress, Typography } from '@mui/material'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Box from '@mui/material/Box'
import { format } from 'date-fns'
import { useGetUserEventPermisson } from '../hooks/useGetUserPermisson'
import { useIsAdmin } from '../hooks/useIsAdmin'
import { useGetEventTabs } from '../hooks/useGetEventTabs'
import { useAuth } from '../hooks/useAuth'
import { NotFoundPage } from './NotFoundPage'

export const EventInfoPage = () => {
  const params = useParams<{ id: string }>()
  const { id: currentId } = params

  const location = useLocation()

  const { isLoading, data, isError } = useFetchEvent(Number(currentId))
  const { isCurrentMemberST } = useGetUserEventPermisson(Number(currentId))
  const isAdmin = useIsAdmin()
  const { userInfo } = useAuth()

  const basePath = `/crm/event/${currentId}`

  const tabs = useGetEventTabs(data)
  const currentTab = tabs.findIndex(
    (tab) =>
      `${basePath}${tab.path}` === location.pathname ||
      (tab.path !== '/' && location.pathname.startsWith(`${basePath}${tab.path}`)),
  )

  if (isError || (!isLoading && !data?.id)) return <NotFoundPage />
  if (isLoading || userInfo.id === -1) {
    return (
      <Container
        maxWidth={false}
        sx={{ height: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
      >
        <CircularProgress />
      </Container>
    )
  }
  if (!data) return null

  if (!isAdmin && !isCurrentMemberST) {
    return <Navigate replace to={{ ...location, pathname: location.pathname.replace(/^\/crm/, '') }} />
  }

  const eventData = data

  return (
    <Container
      maxWidth={false}
      sx={{ minHeight: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
    >
      <Card>
        <Grid
          container
          flexDirection='row'
          sx={{ margin: '8px 0' }}
          alignItems={'center'}
        >
          <Grid size={12}>
            <Typography variant='h5' sx={{ paddingLeft: 2 }}>
              {eventData.event_name}
            </Typography>
          </Grid>
          <Grid size={12}>
            <Typography
              variant='h6'
              sx={{ paddingLeft: 2 }}
            >
              {eventData.event_start && eventData.event_finish
                ? `${format(eventData.event_start, 'dd.MM.yyyy')} - ${format(eventData.event_finish, 'dd.MM.yyyy')}`
                : ''}
            </Typography>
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
        {tabs.map((tab, index) => (
          <Route key={index} path={`${tab.path}/*`} element={tab.component} />
        ))}
      </Routes>
    </Container>
  )
}
