export function EventNotice({ children }: { children: React.ReactNode }) {
  return (
    <main className='club min-h-[calc(100svh-57px)] bg-background md:min-h-[calc(100svh-65px)]'>
      <div className='mx-auto max-w-6xl px-4 pt-7 md:px-6 md:pt-12'>{children}</div>
    </main>
  )
}
