import React, { useEffect } from 'react'
import { Link, useLocation, useMatch } from 'react-router-dom'
import { Box, ThemeProvider, Toolbar, Typography } from '@mui/material'
import adminTheme from '../api/adminTheme'
import { AppToolbar } from '../adminZone/AppToolbar'
import { AppToolbarDesktopMenuItem } from '../adminZone/AppToolbarDesktopMenuItem'
import { useIsMobile } from '../hooks/useIsMobile'
import { useIsAdmin, useIsBoardMember } from '../hooks/useIsAdmin'
import { useAuth } from '../hooks/useAuth'
import { SiteNav } from '../publicZone/navigation/SiteNav'
import { Hero } from '../publicZone/navigation/SiteHero'
import { PageItem } from '../types/page'

interface MainLayoutProps {
  children?: React.ReactNode
  publicNav?: boolean
  withProfile?: boolean
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  withProfile = true,
  publicNav,
}) => {
  const crm = useMatch('/crm/*')
  const isMobile = useIsMobile()
  const isAdmin = useIsAdmin()
  const isBoardMember = useIsBoardMember()
  const {
    isAuthenticated,
    userInfo: { isClubMember, isHeadCoach },
  } = useAuth()

  const location = useLocation()
  const authPage = /^\/crm\/(login|register|reset-password|profile)\/?$/.test(location.pathname)
  const membershipPage = useMatch('/crm/membership')
  const showCrmToolbar = Boolean(!publicNav && crm && withProfile && !authPage && !membershipPage)

  let pages: PageItem[] = []
  if (showCrmToolbar && isAuthenticated && isAdmin) {
    pages = [
      { name: 'eventList', url: '/crm/event', label: 'Мероприятия' },
      { name: 'memberList', url: '/crm/member', label: 'Тритонны' },
      { name: 'dictionary', url: '/crm/dictionary', label: 'Справочники' },
      { name: 'applications', url: '/crm/applications', label: 'Заявки' },
    ]
  } else if (isAuthenticated) {
    pages = [{ name: 'eventList', url: '/event', label: 'Мероприятия' }]
  } else {
    pages = [{ name: 'main', url: '/#events', label: 'Мероприятия' }]
  }
  if (!showCrmToolbar && isAuthenticated && (isAdmin || isHeadCoach)) {
    pages.push({ name: 'applications', url: '/applications', label: 'Заявки на мероприятия' })
  }
  if (!showCrmToolbar && isAuthenticated && isClubMember) {
    pages.push({ name: 'minutesOfMeeting', url: '/minutesOfMeeting', label: 'Протоколы собраний' })
  }
  if (isAuthenticated && isBoardMember) {
    pages.push({
      name: 'membershipApplication',
      url: showCrmToolbar ? '/crm/membershipApplication' : '/membershipApplication',
      label: 'Заявки на членство',
    })
  }
  if (!showCrmToolbar) {
    pages.push({
      name: 'aboutUs',
      url: '/about',
      label: 'О нас',
      subPages: [
        { name: 'boardMembers', url: '/boardMembers', label: 'Члены правления' },
        { name: 'regionalOffices', url: '/regionalOffices', label: 'Региональные отделения' },
        { name: 'companyCharter', url: '/companyCharter', label: 'Устав' },
      ],
    })
  }

  const eventList = useMatch('/event')
  const home = location.pathname === '/' || Boolean(eventList)
  useEffect(() => {
    if (home && location.hash === '#events') {
      document.getElementById('events')?.scrollIntoView()
    } else if (home) {
      window.scrollTo(0, 0)
    }
  }, [home, location.key, location.hash])

  if (showCrmToolbar) {
    const currentPage = pages.find(
      (page) => location.pathname === page.url || location.pathname.startsWith(`${page.url}/`),
    )
    return (
      <ThemeProvider theme={adminTheme}>
        <Box
          sx={{
            minHeight: '100dvh',
            bgcolor: 'background.default',
            color: 'text.primary',
            typography: 'body1',
          }}
        >
          <AppToolbar pages={pages} withProfile>
            {isMobile
              ? currentPage && (
                  <Typography>
                    <Link to={currentPage.url} className='pageLink'>
                      {currentPage.label}
                    </Link>
                  </Typography>
                )
              : pages.map((page) => (
                  <AppToolbarDesktopMenuItem
                    key={page.name}
                    menuItem={page}
                    isCurrentPage={currentPage?.name === page.name}
                  />
                ))}
          </AppToolbar>
          <Toolbar />
          {children}
        </Box>
      </ThemeProvider>
    )
  }

  return (
    <>
      {home && <Hero />}
      <SiteNav pages={pages} withProfile={withProfile || authPage} authPage={authPage} />
      {children}
    </>
  )
}
