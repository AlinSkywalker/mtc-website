import { Container, Grid, Typography } from '@mui/material'
import { useContext } from 'react'

import HttpsIcon from '@mui/icons-material/Https'
import { AuthContext } from '../components/AuthContext'

export const ForbiddenPage = () => {
  const authContext = useContext(AuthContext)
  const memberId = authContext?.userInfo?.memberId
  if (!memberId) return null

  return (
    <Container
      maxWidth={false}
      sx={{
        height: '100vh',
        backgroundColor: '#fff',
        border: '1px solid transparent',
        pb: 3,
        overflowY: 'scroll',
      }}
    >
      <Grid
        container
        direction={'column'}
        alignItems={'center'}
        justifyContent={'center'}
        sx={{ height: '100vh', textAlign: 'center' }}
      >
        <Grid>
          <HttpsIcon sx={{ fontSize: 70 }} />
        </Grid>

        <div className='message'>
          <Typography variant='h3' sx={{ mb: 2 }}>
            Доступ к этой странице запрещен
          </Typography>
          <Typography variant='h6'>Обратитесь к администратору системы</Typography>
        </div>
      </Grid>
    </Container>
  )
}
