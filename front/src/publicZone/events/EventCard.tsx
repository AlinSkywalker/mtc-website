import { useEffect, useRef } from 'react'
import { Card } from '@mui/material'
import { Link, useParams } from 'react-router-dom'
import { EventProtocolTab } from '../../components/eventTabs/EventProtocolTab'
import { Files } from './Files'
import { EventHeader } from './EventHeader'
import { Description } from './Description'
import { GuestDescription } from './GuestDescription'
import { Departments } from './Departments'
import { GuestDepartments } from './GuestDepartments'
import { Members } from './Members'
import { Equipment } from './Equipment'
import { segment, segmented, type CardData } from '../../components/publicEvent/shared'
import { NotFoundPage } from '../../pages/NotFoundPage'
import { LoginPrompt } from './LoginPrompt'
import { useCanManageEvent } from '../../components/publicEvent/EventEditor'
import { Distribution } from './distribution/Distribution'
import { DistributionCount } from './distribution/DistributionCount'
import { useIsAdmin } from '../../hooks/useIsAdmin'

const tabs = [
  ['', 'Описание'],
  ['members', 'Участники'],
  ['department', 'Отделения'],
  ['equipment', 'Снаряжение'],
  ['files', 'Файлы'],
  ['protocol', 'Протокол'],
] as const

const departmentTabs = [
  ['', 'Список'],
  ['depMembersView', 'Состав'],
  ['plans', 'Планы'],
] as const

export function EventCard({ guest, event, levels }: CardData & { levels?: string[] }) {
  const canManage = useCanManageEvent(guest ? {} : event) && !guest
  const isAdmin = useIsAdmin()
  const canDistribute = canManage && (isAdmin || event.status !== 'closed')
  const visibleDepartmentTabs = canManage
    ? [...departmentTabs, ['distribution', 'Распределение'] as const]
    : departmentTabs
  const activeLinkRef = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [event.id])
  const path = (useParams()['*'] || '').replace(/\/+$/, '')
  const [tab, subtab = '', ...rest] = path.split('/')
  useEffect(() => {
    const link = activeLinkRef.current
    const bar = link?.parentElement
    if (link && bar && bar.scrollWidth > bar.clientWidth) {
      const offset = link.getBoundingClientRect().left - bar.getBoundingClientRect().left
      if (offset < 0 || offset + link.clientWidth > bar.clientWidth)
        bar.scrollLeft += offset - (bar.clientWidth - link.clientWidth) / 2
    }
  }, [tab])
  const base = `/event/${event.id}`
  if (
    rest.length ||
    !tabs.some(([key]) => key === tab) ||
    (tab === 'department' ? !visibleDepartmentTabs.some(([key]) => key === subtab) : subtab !== '')
  )
    return <NotFoundPage />
  const legacy = !guest && tab === 'protocol'
  const distribution = tab === 'department' && subtab === 'distribution'
  function content() {
    if (tab === 'equipment') return <Equipment id={event.id} guest={guest} />
    if (guest) {
      if (tab === '') return <GuestDescription event={event} />
      if (tab === 'department' && !subtab) return <GuestDepartments event={event} />
      return <LoginPrompt>Войдите, чтобы посмотреть этот раздел мероприятия.</LoginPrompt>
    }
    switch (tab) {
      case '':
        return <Description event={event} />
      case 'members':
        return <Members key={event.id} event={event} />
      case 'department':
        return distribution ? (
          canDistribute ? (
            <Distribution eventId={event.id} />
          ) : (
            <Departments key={event.id} event={event} view='depMembersView' />
          )
        ) : (
          <Departments key={event.id} event={event} view={subtab} />
        )
      case 'files':
        return <Files id={event.id} />
      case 'protocol':
        return <EventProtocolTab eventName={event.event_name} />
    }
  }
  return (
    <main className='min-h-screen bg-background pb-28 md:pb-16'>
      <EventHeader guest={guest} event={event} levels={levels} inlineApplication={distribution} />
      <nav aria-label='Мероприятие' className='club mx-auto max-w-6xl px-4 pt-4 md:px-6'>
        <div className='flex gap-1 overflow-x-auto border-b [scrollbar-width:none]'>
          {tabs.map(([key, name]) => (
            <Link
              key={key}
              to={key ? `${base}/${key}` : base}
              ref={key === tab ? activeLinkRef : null}
              aria-current={key === tab ? 'page' : undefined}
              className='shrink-0 px-3 text-sm font-semibold text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground'
            >
              <span
                className={`block border-b py-3 ${key === tab ? 'border-primary' : 'border-transparent'}`}
              >
                {name}
              </span>
            </Link>
          ))}
        </div>
      </nav>
      <div className={legacy ? 'px-4 pt-6 md:px-6' : 'mx-auto max-w-6xl px-4 pt-6 md:px-6'}>
        {tab === 'department' && (
          <nav aria-label='Отделения' className={`club ${segmented} flex-wrap`}>
            {visibleDepartmentTabs.map(([key, name]) => (
              <Link
                key={key}
                aria-current={key === subtab ? 'page' : undefined}
                className={`${segment} text-center`}
                to={`${base}/department/${key}`}
              >
                {name}
                {key === 'distribution' && canDistribute && (
                  <DistributionCount eventId={event.id} />
                )}
              </Link>
            ))}
          </nav>
        )}
        {legacy ? (
          <Card key={path} sx={{ p: 2, overflowX: 'auto' }}>
            {content()}
          </Card>
        ) : (
          <div key={path} className='club wrap-anywhere'>
            {content()}
          </div>
        )}
      </div>
    </main>
  )
}
