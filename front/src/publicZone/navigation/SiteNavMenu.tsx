import type { ReactNode } from 'react'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { Button } from '../../components/ui/button'
import menu from '../../assets/registration/menu.svg'
import profileIcon from '../../assets/registration/profile.svg'

export function NavMenu({ profile, children }: { profile?: boolean; children: ReactNode }) {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button variant='ghost' className='h-11 px-3 -mx-3 data-[state=open]:bg-accent'>
          <img src={profile ? profileIcon : menu} alt='' />
          <span className='sr-only md:not-sr-only'>{profile ? 'Профиль' : 'Разделы'}</span>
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
