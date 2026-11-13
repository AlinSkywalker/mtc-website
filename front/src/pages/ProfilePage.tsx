import Container from '@mui/material/Container'
import { useState } from 'react'
import apiClient from '../api/api'
import { useFetchProfile } from '../queries/profile'
import { SERVER_REQUEST_ERROR } from '../constants'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import Tabs from '@mui/material/Tabs'
import TabPanel from '@mui/lab/TabPanel'
import Box from '@mui/material/Box'
import { format } from 'date-fns'
import { parsePhoneNumber } from 'react-phone-number-input'
import { useSnackbar } from 'notistack'
import { useQueryClient } from '@tanstack/react-query'
import { useGetProfileTabs } from '../hooks/useGetProfileTabs'
import { useAuth } from '../hooks/useAuth'
import type { MemberItem } from '../types/api'
// @ts-ignore - ProfileForm is a JSX component
import { ProfileForm } from '../components/forms/ProfileForm'

interface ProfileFormData {
  [key: string]: unknown
  date_birth?: Date | string | null
  city?: { id: number }
  member_photo?: unknown
  photo?: unknown
  tel_1?: string
  tel_2?: string
}

export const ProfilePage = () => {
  const queryClient = useQueryClient()
  const { userInfo } = useAuth()
  const { enqueueSnackbar } = useSnackbar()
  const { data } = useFetchProfile(userInfo.id)
  const fetchAllCities = () => apiClient.get(`/api/cityDictionary`)

  const handleSaveProfileData = async (data: ProfileFormData, e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { date_birth, city, member_photo, photo, ...rest } = data
      const postData = {
        ...rest,
        date_birth: date_birth
          ? format(typeof date_birth === 'string' ? new Date(date_birth) : (date_birth as Date), 'yyyy-MM-dd')
          : null,
        memb_city: (city as { id: number })?.id,
        tel_1: data.tel_1 ? parsePhoneNumber(data.tel_1)?.number : '',
        tel_2: data.tel_2 ? parsePhoneNumber(data.tel_2)?.number : '',
      }
      await apiClient.post('/api/profile', postData)
      queryClient.invalidateQueries({ queryKey: ['profile', userInfo.id] })
    } catch (error) {
      console.error(error)
      enqueueSnackbar(SERVER_REQUEST_ERROR, {
        variant: 'error',
        autoHideDuration: 5000,
      })
    }
  }

  const [value, setValue] = useState<number>(0)
  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }
  const currentMemberId = (data as MemberItem | undefined)?.id || 0
  const tabs = useGetProfileTabs(currentMemberId)

  return (
    <Container
      maxWidth={false}
      sx={{ minHeight: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' }, overflowY: 'scroll' }}
    >
      <ProfileForm
        handleSaveProfileData={handleSaveProfileData}
        fetchAllCities={fetchAllCities}
        currentMemberId={currentMemberId}
        currentUserId={userInfo.id}
        data={data}
      />
      <TabContext value={value}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs onChange={handleChange} variant='scrollable' scrollButtons='auto' value={value}>
            {tabs.map((tab, index) => (
              <Tab key={index} label={tab.label} value={index} />
            ))}
          </Tabs>
        </Box>
        {tabs.map((tab, index) => (
          <TabPanel key={index} value={index} sx={{ p: '10px 0' }}>
            {value === index && tab.component}
          </TabPanel>
        ))}
      </TabContext>
    </Container>
  )
}
