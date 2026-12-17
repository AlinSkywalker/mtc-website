import React, { useEffect } from 'react'
import { Link, useLocation, useMatch } from 'react-router-dom'
import { Toolbar, Typography } from '@mui/material'
import { AppToolbar } from './AppToolbar'
import { AppToolbarDesktopMenuItem } from './AppToolbarDesktopMenuItem'
import { useIsMobile } from '../hooks/useIsMobile'
import { useIsAdmin, useIsBoardMember } from '../hooks/useIsAdmin'
import { useAuth } from '../hooks/useAuth'
import { SiteNav, Hero } from './SiteNav'
import { PageItem } from '../types/page'

interface MainLayoutProps {
  children?: React.ReactNode
  withProfile?: boolean
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children, withProfile = true }) => {
  const publicEvent = useMatch('/event/:id/*')
  const crm = useMatch('/crm/*')
  const isMobile = useIsMobile()
  const isAdmin = useIsAdmin()
  const isBoardMember = useIsBoardMember()
  const {
    isAuthenticated,
    userInfo: { isClubMember },
  } = useAuth()

  let pages: PageItem[] = []
  if (isAuthenticated && isAdmin) {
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
  if (isClubMember) {
    pages.push({ name: 'minutesOfMeeting', url: '/minutesOfMeeting', label: 'Протоколы собраний' })
  }
  if (isBoardMember) {
    pages.push({
      name: 'membershipApplication',
      url: '/crm/membershipApplication',
      label: 'Заявки на членство',
    })
  }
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

  const location = useLocation()
  const authPage = /^\/crm\/(login|register|reset-password|profile)\/?$/.test(location.pathname)
  const home = location.pathname === '/'
  useEffect(() => {
    if (home && location.hash === '#events') {
      document.getElementById('events')?.scrollIntoView()
    } else if (home) {
      window.scrollTo(0, 0)
    }
  }, [home, location.key, location.hash])
  if (publicEvent) return <>{children}</>

  if (crm && withProfile && !authPage) {
    const currentPage = pages.find(
      (page) => location.pathname === page.url || location.pathname.startsWith(`${page.url}/`),
    )
    return (
      <>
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
      </>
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
