import { ApplicationIndicator } from '../components/ApplicationIndicator'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminLayoutStyles.css'
import { Button, Menu, MenuItem } from '@mui/material'
import { PageItem } from '../types/page'

interface AppToolbarDesktopMenuItemProps {
  menuItem: PageItem
  isCurrentPage: boolean
}

export const AppToolbarDesktopMenuItem: React.FC<AppToolbarDesktopMenuItemProps> = ({
  menuItem,
  isCurrentPage,
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const isMenuOpen = Boolean(anchorEl)
  const menuId = 'primary-search-account-menu'

  const navigate = useNavigate()

  const isSubPagesExist = !!menuItem.subPages

  const handleMenuItemClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isSubPagesExist) {
      setAnchorEl(event.currentTarget)
    } else {
      void navigate(menuItem.url)
    }
  }

  const handleSubMenuItemClick = (subItem: PageItem) => () => {
    setAnchorEl(null)
    void navigate(subItem.url)
  }

  return (
    <>
      <Button
        key={menuItem.name}
        onClick={handleMenuItemClick}
        aria-current={isCurrentPage ? 'page' : undefined}
        sx={{
          color: isCurrentPage ? 'primary.main' : 'text.primary',
          bgcolor: isCurrentPage ? 'action.selected' : 'transparent',
          px: 1.5,
          whiteSpace: 'nowrap',
        }}
      >
        {menuItem.label}
        <ApplicationIndicator name={menuItem.name} />
      </Button>
      {isSubPagesExist && (
        <Menu
          anchorEl={anchorEl}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          id={menuId}
          keepMounted
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          open={isMenuOpen}
          onClose={handleMenuClose}
        >
          {menuItem.subPages!.map((subPage) => {
            return (
              <MenuItem key={subPage.name} onClick={handleSubMenuItemClick(subPage)}>
                {subPage.label}
              </MenuItem>
            )
          })}
        </Menu>
      )}
    </>
  )
}
