import { useIsMobile } from './useIsMobile'
import React from 'react'
import { EventMembersTab } from '../components/eventTabs/EventMembersTab'
import { EventDepartmentTab } from '../components/eventTabs/EventDepartmentTab'
import { EventContractorTab } from '../components/eventTabs/EventContractorTab'
import { EventBaseTab } from '../components/eventTabs/EventBaseTab'
import { EventFilesTab } from '../components/eventTabs/EventFilesTab'
import { EventStatisticsTab } from '../components/eventTabs/EventStatisticsTab'
import { EventProtocolTab } from '../components/eventTabs/EventProtocolTab'
import { EventManagementStuffTab } from '../components/eventTabs/EventManagementStuffTab'
import { EventInstructionLogTab } from '../components/eventTabs/EventInstructionLogTab'
import { MobileEventMembersTab } from '../components/eventTabs/MobileEventMembersTab'
import { EventDescriptionTab } from '../components/eventTabs/EventDescriptionTab'
import { EventEquipmentTab } from '../components/eventTabs/EventEquipmentTab'
import { EventChartsTab } from '../components/eventTabs/EventChartsTab'
import { EventItem } from '../types/api'

interface EventTab {
  name: string
  path: string
  label: string
  component: React.ReactNode
}

export const useGetEventTabs = (eventData?: EventItem) => {
  const isMobile = useIsMobile()

  if (!eventData) return []

  const eventTabs: EventTab[] = [
    {
      name: 'description',
      path: `/`,
      label: 'Описание',
      component: <EventDescriptionTab eventId={eventData.id} />,
    },
    {
      name: 'members',
      path: `/members`,
      label: 'Участники',
      component: isMobile ? (
        <MobileEventMembersTab eventId={eventData.id} closed={eventData.status === 'closed'} />
      ) : (
        <EventMembersTab eventId={eventData.id} closed={eventData.status === 'closed'} />
      ),
    },
    {
      name: 'department',
      path: `/department/`,
      label: 'Отделения',
      component: <EventDepartmentTab event={eventData} />,
    },
    {
      name: 'equipment',
      path: `/equipment/`,
      label: 'Снаряжение',
      component: <EventEquipmentTab eventId={eventData.id} />,
    },
    {
      name: 'contractor',
      path: '/contractor',
      label: 'Контрагенты',
      component: <EventContractorTab />,
    },
    {
      name: 'base',
      path: '/base/',
      label: 'Проживание',
      component: <EventBaseTab />,
    },
    {
      name: 'managementStaff',
      path: `/management_staff`,
      label: 'Руководящий состав',
      component: <EventManagementStuffTab />,
    },
    {
      name: 'files',
      path: '/files',
      label: 'Файлы',
      component: <EventFilesTab />,
    },
    {
      name: 'statistics',
      path: `/statistics`,
      label: 'Статистика',
      component: <EventStatisticsTab />,
    },
    {
      name: 'protocol',
      path: `/protocol`,
      label: 'Протокол',
      component: <EventProtocolTab eventName={eventData.event_name} />,
    },
    {
      name: 'instructionLog',
      path: `/instruction_log`,
      label: 'Книга распоряжений',
      component: <EventInstructionLogTab />,
    },
    {
      name: 'charts',
      path: `/charts`,
      label: 'Графики',
      component: <EventChartsTab eventId={eventData.id} />,
    },
  ]
  return eventTabs
}
