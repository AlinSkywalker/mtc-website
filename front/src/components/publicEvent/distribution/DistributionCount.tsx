import { useDistribution } from './useDistribution'

export function DistributionCount({ eventId }: { eventId: number }) {
  const { participants } = useDistribution(eventId)
  const count = participants?.filter((person) => person.assigned < person.days.length).length
  return count ? (
    <span
      className='ml-1.5 rounded-full bg-[#fff0e3] px-1.5 text-xs text-[#a33e16]'
      aria-label={`Участников с днями без отделения: ${count}`}
    >
      {count}
    </span>
  ) : null
}
