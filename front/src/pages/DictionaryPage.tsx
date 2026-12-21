import Container from '@mui/material/Container'
import type { ReactNode } from 'react'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'
import Box from '@mui/material/Box'
import { RegionDictionaryTab } from '../adminZone/dictionaryTabs/RegionDictionaryTab'
import { CityDictionaryTab } from '../adminZone/dictionaryTabs/CityDictionaryTab'
import { DistrictDictionaryTab } from '../adminZone/dictionaryTabs/DistrictDictionaryTab'
import { LaboratoryDictionaryTab } from '../adminZone/dictionaryTabs/LaboratoryDictionaryTab'
import { ContractorDictionaryTab } from '../adminZone/dictionaryTabs/ContractorDictionaryTab'
import { BaseDictionaryTab } from '../adminZone/dictionaryTabs/BaseDictionaryTab'
import { SummitDictionaryTab } from '../adminZone/dictionaryTabs/SummitDictionaryTab'
import { RouteDictionaryTab } from '../adminZone/dictionaryTabs/RouteDictionaryTab'
import { Link, useParams } from 'react-router-dom'
import { EquipmentTemplateTab } from '../adminZone/dictionaryTabs/EquipmentTemplateTab'

interface DictionaryTab {
  name: string
  label: string
  component: ReactNode
}

const dictionaryTabs: DictionaryTab[] = [
  {
    name: 'region',
    label: 'Регионы',
    component: <RegionDictionaryTab />,
  },
  {
    name: 'district',
    label: 'Районы',
    component: <DistrictDictionaryTab />,
  },
  {
    name: 'summit',
    label: 'Вершины',
    component: <SummitDictionaryTab />,
  },
  {
    name: 'route',
    label: 'Маршруты',
    component: <RouteDictionaryTab />,
  },
  {
    name: 'laboratory',
    label: 'Лаборатории',
    component: <LaboratoryDictionaryTab />,
  },
  {
    name: 'equipmentTemplate',
    label: 'Шаблоны снаряжения',
    component: <EquipmentTemplateTab />,
  },
  {
    name: 'contractor',
    label: 'Контрагенты',
    component: <ContractorDictionaryTab />,
  },
  {
    name: 'base',
    label: 'Места базирования',
    component: <BaseDictionaryTab />,
  },
  {
    name: 'city',
    label: 'Города',
    component: <CityDictionaryTab />,
  },
]

export const DictionaryPage = () => {
  const { dictionaryType } = useParams()
  const currentTab = dictionaryTabs.find((tab) => tab.name === dictionaryType) ?? dictionaryTabs[0]

  return (
    <Container
      maxWidth={false}
      sx={{ height: 'calc(100vh - 70px)', backgroundColor: 'background.default' }}
    >
      <TabContext value={currentTab.name}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <TabList>
            {dictionaryTabs.map((tab) => (
              <Tab
                key={tab.name}
                label={tab.label}
                value={tab.name}
                component={Link}
                to={`/crm/dictionary/${tab.name}`}
              />
            ))}
          </TabList>
        </Box>
        {dictionaryTabs.map((tab) => (
          <TabPanel key={tab.name} value={tab.name} sx={{ p: '10px 0' }}>
            {tab.component}
          </TabPanel>
        ))}
      </TabContext>
    </Container>
  )
}
