import { useContext } from 'react'

import { Typography, Grid, Container, Button } from '@mui/material'
import { useFetchMinutesOfMeetings } from '../queries/minutesOfMeetings'
import apiClient from '../api/api'
import { AuthContext } from '../components/AuthContext'
import type { MinutesOfMeetingsItem } from '../types/api'

export const MinutesOfMeetingPage = () => {
  const { data } = useFetchMinutesOfMeetings()

  const handleDownloadFile = (id: number) => async () => {
    const downloadPath = `/api/minutesOfMeetings/file/${id}`
    const response = await apiClient.get(downloadPath, {
      responseType: 'blob',
    })
    const url = window.URL.createObjectURL(new Blob([response.data]))
    let fileName = (response.headers['content-disposition'] as string).split("filename*=UTF-8''")[1]
    if (fileName) {
      fileName = decodeURIComponent(fileName)
    } else {
      fileName = (response.headers['content-disposition'] as string).split('filename=')[1]
    }
    fileName = fileName.replaceAll('"', '')
    const link = document.createElement('a')
    link.href = url

    link.setAttribute('download', fileName)
    document.body.appendChild(link)
    link.click()
  }

  const renderItem = (item: MinutesOfMeetingsItem) => {
    return (
      <Grid key={item.id} sx={{ mb: 1, borderBottom: '1px solid #ccc' }}>
        <Typography fontWeight={600}>{item.file_name}</Typography>
        <Button onClick={handleDownloadFile(item.id)} variant='contained' sx={{ mb: 2, mt: 1 }}>
          Скачать
        </Button>
      </Grid>
    )
  }

  const authContext = useContext(AuthContext)
  const isClubMember = authContext?.userInfo?.isClubMember

  if (!isClubMember) return null

  return (
    <Container
      maxWidth={false}
      sx={{
        height: '100vh',
        backgroundColor: '#fff',
        border: '1px solid transparent',
      }}
    >
      <Grid container justifyContent={'center'} sx={{ m: 2 }}>
        <Typography variant='h4' alignContent={'center'}>
          Протоколы собраний
        </Typography>
      </Grid>

      {data?.map(renderItem)}
    </Container>
  )
}
