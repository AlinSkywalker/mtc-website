import { MainLayout } from '../../components/MainLayout'
import Card from '@mui/material/Card'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import Container from '@mui/material/Container'
import { useFetchEvent } from '../../queries/event'
import { useLocation, useParams, Navigate, Route, Routes, Link } from 'react-router-dom'
import { Button, CircularProgress, Typography } from '@mui/material'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Box from '@mui/material/Box'
import { format } from 'date-fns'
import { useGetUserEventPermisson } from '../../hooks/useGetUserPermisson'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { useGetEventTabs } from '../../hooks/useGetEventTabs'
import { useAuth } from '../../hooks/useAuth'
import { NotFoundPage } from '../../publicZone/pages/NotFoundPage'
import { EventStatusControl } from '../../components/eventTabs/components/EventStatusControl'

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

  if (isError || (!isLoading && !data?.id))
    return (
      <MainLayout publicNav>
        <NotFoundPage />
      </MainLayout>
    )
  if (isLoading || userInfo.id === -1) {
    return (
      <MainLayout>
        <Container maxWidth={false} sx={{ height: '100vh', backgroundColor: 'background.default' }}>
          <CircularProgress />
        </Container>
      </MainLayout>
    )
  }
  if (!data) return null

  if (!isAdmin && !isCurrentMemberST) {
    return (
      <Navigate replace to={{ ...location, pathname: location.pathname.replace(/^\/crm/, '') }} />
    )
  }

  const eventData = data

  return (
    <MainLayout>
      <Container
        maxWidth={false}
        sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}
      >
        <Card>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              px: 2,
              py: 1,
            }}
          >
            <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              <Typography variant='h5'>{eventData.event_name}</Typography>
              <Typography variant='h6'>
                {eventData.event_start && eventData.event_finish
                  ? `${format(eventData.event_start, 'dd.MM.yyyy')} - ${format(eventData.event_finish, 'dd.MM.yyyy')}`
                  : ''}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
              <EventStatusControl key={eventData.id} event={eventData} />
              <Button
                component={Link}
                to={`/event/${eventData.id}`}
                variant='outlined'
                startIcon={<VisibilityOutlined />}
              >
                Посмотреть мероприятие
              </Button>
            </Box>
          </Box>
        </Card>

        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={currentTab !== -1 ? currentTab : false}
            variant='scrollable'
            scrollButtons='auto'
            allowScrollButtonsMobile
          >
            {tabs.map((tab) => (
              <Tab
                key={tab.name}
                label={tab.label}
                component={Link}
                to={`${basePath}${tab.path}`}
              />
            ))}
          </Tabs>
        </Box>
        <Routes>
          {tabs.map((tab) => (
            <Route key={tab.name} path={`${tab.path}/*`} element={tab.component} />
          ))}
        </Routes>
      </Container>
    </MainLayout>
  )
}
