import mountains from '../../assets/mountains-hero.png'

export function Hero() {
  return (
    <header className='club relative isolate flex min-h-[60svh] items-end overflow-hidden bg-secondary text-secondary-foreground md:min-h-[70vh]'>
      <img
        src={mountains}
        alt=''
        fetchPriority='high'
        className='absolute inset-0 -z-10 size-full object-cover'
      />
      <div className='absolute inset-0 -z-10 bg-linear-to-t from-secondary via-secondary/40 to-transparent' />
      <div className='mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pt-24 pb-12 md:px-6 md:pb-16'>
        <h1 className='max-w-4xl font-display text-[clamp(1.24rem,5.35vw,4.5rem)] leading-none font-extrabold tracking-tight text-balance uppercase'>
          Центр альпинистской подготовки
        </h1>
        <p className='max-w-xl text-base leading-relaxed text-pretty text-secondary-foreground/85 md:text-lg'>
          Учим ходить в горы безопасно — от значка «Альпинист России» до спортивных разрядов.
        </p>
      </div>
    </header>
  )
}
