import { useEffect, useRef } from 'react'
import { LockKeyhole } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '@mui/material'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useFetchEvent, useFetchMainPageEventList } from '../queries/event'
import { useFetchEventDepartmentList } from '../queries/eventDepartment'
import { EventProtocolTab } from '../components/eventTabs/EventProtocolTab'
import { Files } from '../components/publicEvent/Files'
import { EventHeader } from '../components/publicEvent/EventHeader'
import { Description, GuestDescription } from '../components/publicEvent/Description'
import { Departments, GuestDepartments } from '../components/publicEvent/Departments'
import { Members } from '../components/publicEvent/Members'
import { Equipment } from '../components/publicEvent/Equipment'
import { Status, panel, segment, segmented, type CardData } from '../components/publicEvent/shared'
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

function LoginPrompt({ children }: { children: string }) {
  return (
    <section
      className={`${panel} flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:p-6 sm:text-left`}
    >
      <div className='grid size-12 shrink-0 place-items-center rounded-xl bg-[#fff0e3] text-[#a33e16]'>
        <LockKeyhole aria-hidden className='size-6' />
      </div>
      <div className='flex-1'>
        <h2 className='font-display text-base leading-snug font-bold sm:text-lg'>Требуется вход</h2>
        <p className='mt-1 text-[15px] leading-[22px] text-muted-foreground'>{children}</p>
      </div>
      <Button
        asChild
        className='h-11 w-full bg-[#a33e16] px-5 font-semibold hover:bg-[#873312] sm:w-auto'
      >
        <Link to='/crm/login'>Войти в систему</Link>
      </Button>
    </section>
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
  const legacy = !guest && tab === 'protocol'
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
        return <Members event={event} />
      case 'department':
        return <Departments event={event} view={subtab} />
      case 'files':
        return <Files id={event.id} />
      case 'protocol':
        return <EventProtocolTab eventName={event.event_name} />
    }
  }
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
        ) : (
          <div key={path} className='club wrap-anywhere'>
            {content()}
          </div>
        )}
      </div>
    </main>
  )
}

function EventNotice({ children }: { children: React.ReactNode }) {
  return (
    <main className='club min-h-[calc(100svh-57px)] bg-background md:min-h-[calc(100svh-65px)]'>
      <div className='mx-auto max-w-6xl px-4 pt-7 md:px-6 md:pt-12'>{children}</div>
    </main>
  )
}

function GuestEvent({ id }: { id: number }) {
  const { data, isLoading, isError, refetch } = useFetchMainPageEventList()
  if (isLoading || isError || !data)
    return (
      <EventNotice>
        <Status
          subject='мероприятие'
          loading={isLoading}
          error={isError || !data}
          retry={refetch}
        />
      </EventNotice>
    )
  const event = data?.find((item) => item.id === id)
  return event ? (
    <EventCard guest event={event} levels={event.depart_types_list} />
  ) : (
    <EventNotice>
      <LoginPrompt>
        Гостям доступны только текущие и будущие мероприятия. Войдите, чтобы посмотреть прошедшие.
      </LoginPrompt>
    </EventNotice>
  )
}

function SignedInEvent({ id }: { id: number }) {
  const { data, isLoading, isError, refetch } = useFetchEvent(id)
  const departments = useFetchEventDepartmentList(id)
  if (isLoading || isError || !data)
    return (
      <EventNotice>
        <Status
          subject='мероприятие'
          loading={isLoading}
          error={isError || !data}
          retry={refetch}
        />
      </EventNotice>
    )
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
