import { Badge } from './Badge'

export function Role({ role }: { role?: string }) {
  return (
    <Badge tone={role === 'Инструктор' ? 'dark' : role === 'Спортсмен' ? 'soft' : 'gray'}>
      {role || 'Участник'}
    </Badge>
  )
}
