import React from 'react'
import { useNavigate } from 'react-router-dom'
import MtcImage from '../assets/mtc_black.png'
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
  const navigate = useNavigate()

  const handleGoToMainPage = () => {
    void navigate('/')
  }

  return (
    <AppBar position='fixed'>
      <Toolbar className='AppBarToolbar'>
        <Grid onClick={handleGoToMainPage} sx={{ cursor: 'pointer' }}>
          <img src={MtcImage} alt='ЦАП' height='44' style={{ display: 'block' }} />
          <Typography variant='h1' sx={{ display: 'none' }}>
            ЦАП — Центр альпинистской подготовки | Обучение альпинизму
          </Typography>
        </Grid>
        <Box
          sx={{
            display: 'flex',
            flex: 1,
            alignItems: 'center',
            gap: 0.5,
            ml: { xs: 1.5, md: 3 },
            mr: 1,
            minWidth: 0,
            overflowX: 'auto',
            scrollbarWidth: 'thin',
            '& > button': { flexShrink: 0 },
          }}
        >
          {children}
        </Box>
        <AppToolbarMainMenuMobile pages={pages} />
        {withProfile && <AppToolbarProfileMenu />}
      </Toolbar>
    </AppBar>
  )
}
