import { NavLink } from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { ApplicationIndicator } from '../../components/ApplicationIndicator'
import type { PageItem } from '../../types/page'

export const itemStyle =
  'block rounded-md px-3 py-2.5 text-sm font-medium cursor-pointer data-highlighted:bg-accent aria-[current=page]:bg-accent'

export function MenuLink({
  url,
  label,
  name,
}: Pick<PageItem, 'url' | 'label'> & { name?: string }) {
  return (
    <Menu.Item asChild>
      <NavLink end={url === '/'} className={itemStyle} to={url}>
        {label}
        <ApplicationIndicator name={name} />
      </NavLink>
    </Menu.Item>
  )
}
