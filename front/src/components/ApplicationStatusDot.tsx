export function Indicator({ label }: { label: string }) {
  return (
    <span
      role='img'
      aria-label={label}
      title={label}
      className='ml-2 inline-block size-2.5 shrink-0 rounded-full bg-primary align-middle'
    />
  )
}
