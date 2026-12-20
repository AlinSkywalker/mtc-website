import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../../api/api'
import type { DepartPlanItem } from '../../types/api'

export type Props = {
  eventId: number
  departmentId: number
  plan: DepartPlanItem
  onClose: () => void
}

type Member = { id: number; name: string }

export type FormProps = Props & { members: Member[] }

type RouteResult = {
  ascent_member: number
  laba_route: number
  ascent_belay: string
  ascent_type: string
}

type Result =
  | { acceptedMember: number[]; start: string | null; finish: string | null }
  | { data: RouteResult[]; accept: boolean }

export function useSaveResult({ eventId, departmentId, plan, onClose }: Props) {
  const client = useQueryClient()
  const base = '/api/eventList/' + eventId + '/department/' + departmentId + '/plan/' + plan.id
  return useMutation({
    mutationFn: async (result: Result) => {
      if ('acceptedMember' in result) {
        await apiClient.post(base + '/accept', result)
        return
      }
      // Only include the flag when awarding credit. The server checks its presence.
      await apiClient.put(base + '/labaAscents' + (result.accept ? '?withAccept=true' : ''), {
        data: result.data,
        ascent_date: plan.start,
      })
    },
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({
          queryKey: ['event', eventId, 'department', departmentId, 'plan'],
        }),
        client.invalidateQueries({
          queryKey: ['event', eventId, 'department', 'allDepartmentPlan'],
        }),
      ])
      onClose()
    },
  })
}
