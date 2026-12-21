import { handleAsync } from '../../utils/asyncAction'
import { Link } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { enqueueSnackbar } from 'notistack'
import { useAuth } from '../../hooks/useAuth'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import apiClient from '../../api/api'
import type { PageItem } from '../../types/page'
import mountain from '../../assets/registration/mountain.svg'
import logo from '../../assets/mtc_black.png'
import '@fontsource-variable/unbounded'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '../../site.css'
import { NavMenu } from './SiteNavMenu'
import { MenuLink, itemStyle } from './SiteMenuLink'

export function SiteNav({
  pages,
  withProfile,
  authPage,
}: {
  authPage?: boolean
  pages: PageItem[]
  withProfile: boolean
}) {
  const isAdmin = useIsAdmin()
  const { isAuthenticated, setUserInfo, setIsAuthenticated } = useAuth()
  async function logout() {
    try {
      await apiClient.get('/api/logout')
    } catch {
      enqueueSnackbar('Не удалось выйти из аккаунта. Попробуйте ещё раз.', { variant: 'error' })
      return
    }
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
  }

  return (
    <div className='club sticky top-0 z-[1200] border-b bg-white/95 backdrop-blur'>
      <nav
        aria-label='Основная навигация'
        className='site-nav mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto_1fr] items-center justify-items-start px-4 md:h-16 md:px-6'
      >
        <NavMenu>
          {pages.map((page) =>
            page.subPages ? (
              <Menu.Group key={page.name}>
                <Menu.Separator className='my-1 h-px bg-border' />
                <Menu.Label className='px-3 py-2 text-xs tracking-wider text-muted-foreground uppercase'>
                  {page.label}
                </Menu.Label>
                {page.subPages.map((child) => (
                  <MenuLink key={child.name} {...child} />
                ))}
              </Menu.Group>
            ) : (
              <MenuLink key={page.name} {...page} />
            ),
          )}
        </NavMenu>
        <Link to='/' aria-label='ЦАП — главная' className='flex items-center'>
          {authPage ? (
            <span className='flex items-center gap-2 font-display text-sm font-bold'>
              <img src={mountain} alt='' />
              ЦАП
            </span>
          ) : (
            <img
              src={logo}
              alt='ЦАП'
              className='h-[37px] w-[49px] object-contain md:h-[50px] md:w-[66px]'
            />
          )}
        </Link>
        <div className='justify-self-end'>
          {withProfile && (
            <NavMenu profile>
              {isAuthenticated ? (
                <>
                  <MenuLink url='/crm/profile' label='Мой профиль' />
                  {isAdmin && <MenuLink url='/crm/event' label='Перейти в админку' />}
                  <Menu.Item className={itemStyle} onSelect={handleAsync(logout)}>
                    Выйти
                  </Menu.Item>
                </>
              ) : (
                <>
                  <MenuLink url='/crm/login' label='Войти в систему' />
                  <MenuLink url='/crm/register' label='Регистрация' />
                </>
              )}
            </NavMenu>
          )}
        </div>
      </nav>
    </div>
  )
}
