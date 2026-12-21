import React from 'react'
import Container from '@mui/material/Container'
import { useFetchMember } from '../queries/member'
import { Link, useLocation } from 'react-router-dom'
import { Button, CircularProgress } from '@mui/material'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import Tabs from '@mui/material/Tabs'
import TabPanel from '@mui/lab/TabPanel'
import Box from '@mui/material/Box'
import { MemberExamTab } from '../components/memberTabs/MemberExamTab'
import { MemberAscentTab } from '../components/memberTabs/MemberAscentTab'
import { MemberEventTab } from '../components/memberTabs/MemberEventTab'
import { MemberSportCategoryTab } from '../components/memberTabs/MemberSportCategoryTab'
import { MemberInfoForm } from '../components/forms/MemberInfoForm'
import { MemberLabaAscentTab } from '../components/memberTabs/MemberLabaAscentTab'
import { MemberEquipmentTab } from '../components/memberTabs/MemberEquipmentTab'
import { MemberChartsTab } from '../components/memberTabs/MemberChartsTab'

interface MemberTab {
  name: string
  label: string
  component: React.ReactNode
}

export const MemberInfoPage = () => {
  const [value, setValue] = React.useState<number>(0)
  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }
  const location = useLocation()
  const locationSplitted = location.pathname.split('/')
  const currentId = locationSplitted[locationSplitted.length - 1]
  const { isLoading, data } = useFetchMember(Number(currentId))

  const memberTabs: MemberTab[] = [
    {
      name: 'ascents',
      label: 'Восхождения',
      component: <MemberAscentTab memberId={Number(currentId)} />,
    },
    {
      name: 'labaAscents',
      label: 'Тренировки',
      component: <MemberLabaAscentTab memberId={Number(currentId)} />,
    },
    {
      name: 'equipment',
      label: 'Снаряжение',
      component: <MemberEquipmentTab memberId={Number(currentId)} />,
    },
    {
      name: 'exam',
      label: 'Зачеты',
      component: <MemberExamTab memberId={Number(currentId)} />,
    },
    {
      name: 'sportCategory',
      label: 'Разряды/Категории',
      component: <MemberSportCategoryTab memberId={Number(currentId)} />,
    },
    {
      name: 'event',
      label: 'Мероприятия',
      component: <MemberEventTab memberId={Number(currentId)} />,
    },
    {
      name: 'charts',
      label: 'Графики',
      component: <MemberChartsTab memberId={Number(currentId)} />,
    },
  ]

  if (isLoading) {
    return (
      <Container maxWidth={false} sx={{ height: '100vh', backgroundColor: 'background.default' }}>
        <CircularProgress />
      </Container>
    )
  }

  return (
    <Container maxWidth={false} sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      {data && (
        <Button component={Link} to={`/member/${currentId}`} sx={{ my: 1 }}>
          Публичная карточка
        </Button>
      )}
      <MemberInfoForm memberData={data} isLoading={isLoading} />
      <TabContext value={value}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs onChange={handleChange} variant='scrollable' scrollButtons='auto' value={value}>
            {memberTabs.map((tab, index) => (
              <Tab key={tab.name} label={tab.label} value={index} />
            ))}
          </Tabs>
        </Box>
        {memberTabs.map((tab, index) => (
          <TabPanel key={tab.name} value={index} sx={{ p: '10px 0' }}>
            {value === index && tab.component}
          </TabPanel>
        ))}
      </TabContext>
    </Container>
  )
}
