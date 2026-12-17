import { type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { CircleUserRound, Menu as MenuIcon } from 'lucide-react'
import { enqueueSnackbar } from 'notistack'
import { useAuth } from '../hooks/useAuth'
import { useIsAdmin } from '../hooks/useIsAdmin'
import apiClient from '../api/api'
import type { PageItem } from '../types/page'
import { Button } from './ui/button'
import menu from '../assets/registration/menu.svg'
import profileIcon from '../assets/registration/profile.svg'
import mountain from '../assets/registration/mountain.svg'
import logo from '../assets/mtc_black.png'
import mountains from '../assets/mountains-hero.png'
import '@fontsource-variable/unbounded'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '../site.css'

export function Hero() {
  return (
    <header className='club relative isolate flex min-h-[60svh] items-end overflow-hidden bg-secondary text-secondary-foreground md:min-h-[70vh]'>
      <img
        src={mountains}
        alt=''
        fetchPriority='high'
        className='absolute inset-0 -z-10 size-full object-cover'
      />
      <div className='absolute inset-0 -z-10 bg-linear-to-t from-secondary via-secondary/40 to-transparent' />
      <div className='mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pt-24 pb-12 md:px-6 md:pb-16'>
        <h1 className='max-w-4xl font-display text-[clamp(1.24rem,5.35vw,4.5rem)] leading-none font-extrabold tracking-tight text-balance uppercase'>
          Центр альпинистской подготовки
        </h1>
        <p className='max-w-xl text-base leading-relaxed text-pretty text-secondary-foreground/85 md:text-lg'>
          Учим ходить в горы безопасно — от значка «Альпинист России» до спортивных разрядов.
        </p>
      </div>
    </header>
  )
}

const itemStyle =
  'block rounded-md px-3 py-2.5 text-sm font-medium cursor-pointer data-highlighted:bg-accent aria-[current=page]:bg-accent'

function NavMenu({
  profile,
  authPage,
  children,
}: {
  authPage?: boolean
  profile?: boolean
  children: ReactNode
}) {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button
          variant='ghost'
          className={
            authPage
              ? 'h-11 px-3 -mx-3 data-[state=open]:bg-accent'
              : 'px-1 sm:px-3 data-[state=open]:bg-accent'
          }
        >
          {authPage ? (
            <img src={profile ? profileIcon : menu} alt='' />
          ) : profile ? (
            <CircleUserRound className='size-5' />
          ) : (
            <MenuIcon className='size-5' />
          )}
          <span className={authPage ? 'sr-only md:not-sr-only' : undefined}>
            {profile ? 'Профиль' : 'Разделы'}
          </span>
        </Button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align={profile ? 'end' : 'start'}
          sideOffset={8}
          collisionPadding={12}
          className='club z-[1250] max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-52 overflow-y-auto rounded-lg border bg-white p-1.5 shadow-lg'
        >
          {children}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

function MenuLink({ url, label }: Pick<PageItem, 'url' | 'label'>) {
  return (
    <Menu.Item asChild>
      <NavLink end={url === '/'} className={itemStyle} to={url}>
        {label}
      </NavLink>
    </Menu.Item>
  )
}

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
    setUserInfo({ id: -1, role: '', memberId: -1, isClubMember: false, isBoardMember: false })
  }

  return (
    <div className='club sticky top-0 z-[1200] border-b bg-white/95 backdrop-blur'>
      <nav
        aria-label='Основная навигация'
        className={`mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center justify-items-start px-4 md:px-6 ${authPage ? 'h-14 md:h-16' : 'h-16'}`}
      >
        <NavMenu authPage={authPage}>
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
            <img src={logo} alt='ЦАП' className='h-12 w-auto sm:h-14' />
          )}
        </Link>
        <div className='justify-self-end'>
          {withProfile && (
            <NavMenu profile authPage={authPage}>
              {isAuthenticated ? (
                <>
                  <MenuLink url='/crm/profile' label='Мой профиль' />
                  {isAdmin && <MenuLink url='/crm/event' label='Перейти в админку' />}
                  <Menu.Item className={itemStyle} onSelect={logout}>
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
