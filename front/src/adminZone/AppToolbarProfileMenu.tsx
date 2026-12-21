import { notifyRequestError } from '../utils/asyncAction'
import React, { useState } from 'react'
import AccountCircle from '@mui/icons-material/AccountCircle'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import apiClient from '../api/api'
import './AdminLayoutStyles.css'
import { Menu, MenuItem, IconButton } from '@mui/material'

export const AppToolbarProfileMenu: React.FC = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const { setUserInfo, setIsAuthenticated, isAuthenticated } = useAuth()

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }
  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const isMenuOpen = Boolean(anchorEl)
  const menuId = 'primary-search-account-menu'

  const navigate = useNavigate()

  const handleLogout = () => {
    apiClient
      .get(`/api/logout`)
      .then(() => {
        localStorage.removeItem('token')
        setIsAuthenticated(false)
        setUserInfo({
          id: -1,
          role: '',
          memberId: -1,
          isClubMember: false,
          isBoardMember: false,
          isHeadCoach: false,
        })
      })
      .catch(notifyRequestError)
  }
  const handleGoToProfilePage = () => {
    void navigate('/crm/profile')
    handleMenuClose()
  }

  const handleGoToLoginPage = () => {
    void navigate('/crm/login')
  }

  return (
    <>
      <IconButton
        size='large'
        edge='end'
        aria-label='account of current user'
        aria-controls={menuId}
        aria-haspopup='true'
        onClick={handleProfileMenuOpen}
        color='inherit'
      >
        <AccountCircle />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        id={menuId}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={isMenuOpen}
        onClose={handleMenuClose}
      >
        {isAuthenticated && <MenuItem onClick={handleGoToProfilePage}>Мой профиль</MenuItem>}
        {isAuthenticated && <MenuItem onClick={handleLogout}>Выйти</MenuItem>}
        {!isAuthenticated && <MenuItem onClick={handleGoToLoginPage}>Войти в систему</MenuItem>}
      </Menu>
    </>
  )
}
