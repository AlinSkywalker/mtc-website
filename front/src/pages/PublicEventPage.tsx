import { useEffect, useRef } from 'react'
import { Alert, Button, Card, CircularProgress } from '@mui/material'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useFetchEvent, useFetchMainPageEventList } from '../queries/event'
import { useFetchEventDepartmentList } from '../queries/eventDepartment'
import { EventProtocolTab } from '../components/eventTabs/EventProtocolTab'
import { Files } from '../components/publicEvent/ReadOnlyTabs'
import { EventHeader } from '../components/publicEvent/EventHeader'
import { Description, GuestDescription } from '../components/publicEvent/Description'
import { Departments, GuestDepartments } from '../components/publicEvent/Departments'
import { Members } from '../components/publicEvent/Members'
import { Equipment } from '../components/publicEvent/Equipment'
import { segment, segmented, type CardData } from '../components/publicEvent/shared'
import { NotFoundPage } from './NotFoundPage'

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

function LoginLink() {
  return (
    <Button component={Link} to='/crm/login'>
      Войти в систему
    </Button>
  )
}

function EventCard({ guest, event, levels }: CardData & { levels?: string[] }) {
  const activeLink = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [event.id])
  const path = (useParams()['*'] || '').replace(/\/+$/, '')
  const [tab, subtab = '', ...rest] = path.split('/')
  useEffect(() => {
    const link = activeLink.current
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
    (tab === 'department' ? !departmentTabs.some(([key]) => key === subtab) : subtab !== '')
  )
    return <NotFoundPage />
  const legacy = tab === 'files' || tab === 'protocol'
  function content() {
    if (tab === 'equipment') return <Equipment id={event.id} guest={guest} />
    if (guest) {
      if (tab === '') return <GuestDescription event={event} />
      if (tab === 'department' && !subtab) return <GuestDepartments event={event} />
      return (
        <Alert severity='info' action={<LoginLink />}>
          Для просмотра этого раздела войдите в систему.
        </Alert>
      )
    }
    switch (tab) {
      case '':
        return <Description event={event} />
      case 'members':
        return <Members event={event} />
      case 'department':
        return <Departments event={event} view={subtab} />
      case 'files':
        return <Files id={event.id} />
      case 'protocol':
        return <EventProtocolTab eventName={event.event_name} />
    }
  }
  const locked = guest && tab !== 'equipment' && tab !== '' && !(tab === 'department' && !subtab)
  return (
    <main className='min-h-screen bg-background pb-28 md:pb-16'>
      <EventHeader guest={guest} event={event} levels={levels} />
      <nav aria-label='Мероприятие' className='club mx-auto max-w-6xl px-4 pt-4 md:px-6'>
        <div className='flex gap-1 overflow-x-auto border-b [scrollbar-width:none]'>
          {tabs.map(([key, name]) => (
            <Link
              key={key}
              to={key ? `${base}/${key}` : base}
              ref={key === tab ? activeLink : null}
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
          <nav aria-label='Отделения' className={`club ${segmented}`}>
            {departmentTabs.map(([key, name]) => (
              <Link
                key={key}
                aria-current={key === subtab ? 'page' : undefined}
                className={`${segment} text-center`}
                to={`${base}/department/${key}`}
              >
                {name}
              </Link>
            ))}
          </nav>
        )}
        {legacy ? (
          <Card key={path} sx={{ p: 2, overflowX: 'auto' }}>
            {content()}
          </Card>
        ) : locked ? (
          content()
        ) : (
          <div key={path} className='club wrap-anywhere'>
            {content()}
          </div>
        )}
      </div>
    </main>
  )
}

function GuestEvent({ id }: { id: number }) {
  const { data, isLoading, isError } = useFetchMainPageEventList()
  if (isLoading) return <CircularProgress />
  if (isError) return <Alert severity='error'>Не удалось загрузить мероприятие</Alert>
  const event = data?.find((item) => item.id === id)
  return event ? (
    <EventCard guest event={event} levels={event.depart_types_list} />
  ) : (
    <Alert severity='info'>
      Для гостей доступны только текущие и будущие мероприятия. <LoginLink />
    </Alert>
  )
}

function SignedInEvent({ id }: { id: number }) {
  const { data, isLoading, isError } = useFetchEvent(id)
  const departments = useFetchEventDepartmentList(id)
  if (isLoading) return <CircularProgress />
  if (isError || !data) return <Alert severity='error'>Не удалось загрузить мероприятие</Alert>
  return (
    <EventCard
      guest={false}
      event={data}
      levels={departments.data?.map((d) => d.depart_tip || '')}
    />
  )
}

export function PublicEventPage() {
  const { isAuthenticated } = useAuth()
  const id = Number(useParams().id)
  if (!Number.isSafeInteger(id) || id <= 0) return <NotFoundPage />
  return isAuthenticated ? <SignedInEvent id={id} /> : <GuestEvent id={id} />
}
