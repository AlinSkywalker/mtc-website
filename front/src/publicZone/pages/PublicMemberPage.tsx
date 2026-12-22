import { useState } from 'react'
import { isAxiosError } from 'axios'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import defaultImage from '../../assets/default_profile.jpg'
import { Status } from '../../components/publicEvent/Status'
import { panel } from '../../components/publicEvent/shared'
import { getProfileTabs } from '../../hooks/getProfileTabs'
import { usePublicMember } from '../../queries/publicMember'
import { NotFoundPage } from './NotFoundPage'
import '../../components/memberTabs/ProfileTabs.css'

export function PublicMemberPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const sourceEventId = searchParams.get('eventId')
  const eventId = Number(sourceEventId)
  const hasSourceEvent =
    /^\d+$/.test(sourceEventId ?? '') && Number.isSafeInteger(eventId) && eventId > 0
  const memberId = Number(id)
  const validId = /^\d+$/.test(id ?? '') && Number.isSafeInteger(memberId) && memberId > 0
  const query = usePublicMember(validId ? memberId : null)
  const [activeTab, setActiveTab] = useState('ascents')
  const member = query.data
  const tabs = member?.share_activity ? getProfileTabs(undefined, member) : []

  if (!validId || (isAxiosError(query.error) && query.error.response?.status === 404)) {
    return <NotFoundPage />
  }

  return (
    <main className='club min-h-[calc(100dvh-56px)] bg-background md:min-h-[calc(100dvh-64px)]'>
      <div className='mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-9'>
        {hasSourceEvent && (
          <Link
            to={`/event/${eventId}/members`}
            className='mb-4 inline-flex items-center gap-2 text-sm font-semibold hover:underline md:mb-6'
          >
            <ArrowLeft aria-hidden className='size-4' />К участникам мероприятия
          </Link>
        )}

        {!member ? (
          <Status
            loading={query.isPending}
            error={query.isError}
            retry={() => {
              void query.refetch()
            }}
            subject='карточку участника'
          />
        ) : (
          <>
            <header className={`${panel} mb-4 flex items-center gap-4 p-4 md:mb-6 md:gap-6 md:p-6`}>
              <img
                src={member.member_photo || defaultImage}
                alt=''
                className='size-16 shrink-0 rounded-lg bg-background object-cover md:size-24'
              />
              <h1 className='font-display text-lg leading-snug font-bold [overflow-wrap:anywhere] md:text-[28px]'>
                {member.fio}
              </h1>
            </header>
            {member.share_activity ? (
              <TabContext value={activeTab}>
                <Tabs
                  value={activeTab}
                  onChange={(_, value: string) => setActiveTab(value)}
                  aria-label='Разделы карточки участника'
                  className='profile-tabs'
                  variant='scrollable'
                  scrollButtons={false}
                >
                  {tabs.map((tab) => (
                    <Tab
                      key={tab.name}
                      value={tab.name}
                      label={tab.label}
                      id={`public-member-tab-${tab.name}`}
                      aria-controls={`public-member-panel-${tab.name}`}
                    />
                  ))}
                </Tabs>
                {tabs.map((tab) => (
                  <TabPanel
                    key={tab.name}
                    value={tab.name}
                    id={`public-member-panel-${tab.name}`}
                    aria-labelledby={`public-member-tab-${tab.name}`}
                    sx={{ p: '16px 0' }}
                  >
                    {tab.component}
                  </TabPanel>
                ))}
              </TabContext>
            ) : (
              <Status empty='Пользователь скрыл свои данные' />
            )}
          </>
        )}
      </div>
    </main>
  )
}
