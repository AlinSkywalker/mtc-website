import { Pencil } from 'lucide-react'
import type { EventMemberItem } from '../../types/api'
import { Button } from '../../components/ui/button'

export function EditMember({
  member,
  onEdit,
}: {
  member: EventMemberItem
  onEdit: (member: EventMemberItem) => void
}) {
  const title = `Редактировать участника${member.fio ? ` · ${member.fio}` : ''}`
  return (
    <Button
      type='button'
      variant='ghost'
      size='icon'
      className='size-11 md:size-9'
      aria-label={title}
      title={title}
      onClick={() => onEdit(member)}
    >
      <Pencil aria-hidden />
    </Button>
  )
}
