import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import apiClient from '../api/api'
import MtcImage from '../assets/mtc.png'
import './AdminLayoutStyles.css'
import { Grid, Box, Toolbar, AppBar, Typography } from '@mui/material'
import { AppToolbarProfileMenu } from './AppToolbarProfileMenu'
import { AppToolbarMainMenuMobile } from './AppToolbarMainMenuMobile'
import { PageItem } from '../types/page'

interface AppToolbarProps {
  children?: React.ReactNode
  pages: PageItem[]
  withProfile?: boolean
}

export const AppToolbar: React.FC<AppToolbarProps> = ({ children, pages, withProfile }) => {
  const { setUserInfo, isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      apiClient.get('/api/current').then((response) => {
        setUserInfo({
          id: response.data.id,
          role: response.data.role,
          memberId: response.data.memberId,
          isClubMember: Boolean(response.data.isClubMember),
          isBoardMember: response.data.isBoardMember,
        })
      })
    }
  }, [isAuthenticated])

  const navigate = useNavigate()

  const handleGoToMainPage = () => {
    navigate('/')
  }

  return (
    <AppBar position='fixed'>
      <Toolbar className='AppBarToolbar'>
        <Grid onClick={handleGoToMainPage} sx={{ cursor: 'pointer' }}>
          <img src={MtcImage} alt='ЦАП' height='55px' />
          <Typography variant='h1' sx={{ display: 'none' }}>
            ЦАП — Центр альпинистской подготовки | Обучение альпинизму
          </Typography>
        </Grid>
        <Box sx={{ flexGrow: 1, display: 'flex', marginLeft: 3 }}>{children}</Box>
        <AppToolbarMainMenuMobile pages={pages} />
        {withProfile && <AppToolbarProfileMenu />}
      </Toolbar>
    </AppBar>
  )
}
