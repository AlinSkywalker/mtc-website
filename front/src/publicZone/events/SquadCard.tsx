import { Pencil, Users } from 'lucide-react'
import type { DepartmentItem } from '../../types/api'
import { Button } from '../../components/ui/button'
import { dateLabel, label, panel } from '../../components/publicEvent/shared'

export function SquadCard({
  dept,
  count,
  onEdit,
}: {
  dept: DepartmentItem
  count?: number
  onEdit?: (department: DepartmentItem) => void
}) {
  return (
    <article className={`${panel} p-5`}>
      <div className='mb-4 flex items-center gap-3 border-b border-dashed pb-4'>
        <span className='rounded-md bg-secondary px-2 py-1.5 font-display text-sm font-bold text-white'>
          {dept.depart_tip}
        </span>
        {dept.depart_name && (
          <div>
            <p className={label}>Позывной</p>
            <h3 className='font-display text-lg leading-tight font-bold'>{dept.depart_name}</h3>
          </div>
        )}
        {count !== undefined && (
          <span className='ml-auto flex items-center gap-1.5 text-sm text-muted-foreground'>
            <Users size={16} />
            {count}
          </span>
        )}
        {onEdit && (
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className={`size-11 md:size-9 ${count === undefined ? 'ml-auto' : ''}`}
            aria-label={`Редактировать отделение · ${[dept.depart_tip, dept.depart_name].filter(Boolean).join(' ')}`}
            title='Редактировать отделение'
            onClick={() => onEdit(dept)}
          >
            <Pencil aria-hidden />
          </Button>
        )}
      </div>
      <dl className='grid grid-cols-2 gap-3 text-sm'>
        <div>
          <dt className={label}>Старт</dt>
          <dd>{dateLabel(dept.depart_dates)}</dd>
        </div>
        <div>
          <dt className={label}>Финиш</dt>
          <dd>{dateLabel(dept.depart_datef)}</dd>
        </div>
        {typeof dept.inst_fio === 'string' && dept.inst_fio && (
          <div className='col-span-2'>
            <dt className={label}>Инструктор / тренер</dt>
            <dd>{dept.inst_fio}</dd>
          </div>
        )}
      </dl>
    </article>
  )
}
