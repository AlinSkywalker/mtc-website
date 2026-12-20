import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../../api/api'
import type { DepartPlanItem } from '../../types/api'

export function ApprovePlan({
  eventId,
  departmentId,
  plan,
}: {
  eventId: number
  departmentId: number
  plan: DepartPlanItem
}) {
  const client = useQueryClient()
  const approve = useMutation({
    mutationFn: () =>
      apiClient.post(
        `/api/eventList/${eventId}/department/${departmentId}/plan/${plan.id}/approve`,
      ),
    onSuccess: () => {
      const key = ['event', eventId, 'department', 'allDepartmentPlan']
      client.setQueryData<DepartPlanItem[]>(key, (rows) =>
        rows?.map((row) => (row.id === plan.id ? { ...row, approved_st: 1 } : row)),
      )
    },
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({
          queryKey: ['event', eventId, 'department', 'allDepartmentPlan'],
        }),
        client.invalidateQueries({
          queryKey: ['event', eventId, 'department', departmentId, 'plan'],
        }),
      ]),
  })
  return (
    <>
      <button
        type='button'
        className='min-h-7 flex-1 rounded-[5px] bg-[#fff0e6] p-[5px] text-[#a33e16] enabled:hover:brightness-95 disabled:cursor-default disabled:bg-accent disabled:text-muted-foreground'
        disabled={plan.approved_st !== 0 || approve.isPending}
        onClick={() => approve.mutate()}
      >
        {approve.isPending ? 'Подтверждаем…' : 'Подтвердить'}
      </button>
      {approve.isError && plan.approved_st === 0 && (
        <span role='alert' className='order-last w-full text-destructive'>
          Не удалось подтвердить план. Попробуйте ещё раз.
        </span>
      )}
    </>
  )
}
