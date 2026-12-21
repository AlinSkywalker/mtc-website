import { useIsMobile } from './useIsMobile'
import React from 'react'
import { EventMembersTab } from '../adminZone/eventTabs/EventMembersTab'
import { EventDepartmentTab } from '../adminZone/eventTabs/EventDepartmentTab'
import { EventContractorTab } from '../adminZone/eventTabs/EventContractorTab'
import { EventBaseTab } from '../adminZone/eventTabs/EventBaseTab'
import { EventFilesTab } from '../adminZone/eventTabs/EventFilesTab'
import { EventStatisticsTab } from '../adminZone/eventTabs/EventStatisticsTab'
import { EventProtocolTab } from '../components/eventTabs/EventProtocolTab'
import { EventManagementStuffTab } from '../adminZone/eventTabs/EventManagementStuffTab'
import { EventInstructionLogTab } from '../adminZone/eventTabs/EventInstructionLogTab'
import { MobileEventMembersTab } from '../adminZone/eventTabs/MobileEventMembersTab'
import { EventDescriptionTab } from '../adminZone/eventTabs/EventDescriptionTab'
import { EventEquipmentTab } from '../adminZone/eventTabs/EventEquipmentTab'
import { EventChartsTab } from '../adminZone/eventTabs/EventChartsTab'
import type { EventItem } from '../types/api'

interface EventTab {
  name: string
  path: string
  label: string
  component: React.ReactNode
}

export const useGetEventTabs = (eventData?: EventItem<Date>) => {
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
        <MobileEventMembersTab eventId={eventData.id} />
      ) : (
        <EventMembersTab eventId={eventData.id} />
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
