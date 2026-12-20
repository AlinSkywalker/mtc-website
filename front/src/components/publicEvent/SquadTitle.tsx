import type { DepartmentItem } from '../../types/api'

export function SquadTitle({ dept }: { dept: DepartmentItem }) {
  return (
    <div className='flex items-center gap-3 font-display font-bold'>
      <span className='rounded-md bg-secondary px-2 py-1.5 text-sm text-white'>
        {dept.depart_tip}
      </span>
      <span>{dept.depart_name}</span>
    </div>
  )
}
