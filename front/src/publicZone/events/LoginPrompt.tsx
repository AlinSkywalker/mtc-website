import { LockKeyhole } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Link } from 'react-router-dom'
import { panel } from '../../components/publicEvent/shared'

export function LoginPrompt({ children }: { children: string }) {
  return (
    <section
      className={`${panel} flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:p-6 sm:text-left`}
    >
      <div className='grid size-12 shrink-0 place-items-center rounded-xl bg-[#fff0e3] text-[#a33e16]'>
        <LockKeyhole aria-hidden className='size-6' />
      </div>
      <div className='flex-1'>
        <h2 className='font-display text-base leading-snug font-bold sm:text-lg'>Требуется вход</h2>
        <p className='mt-1 text-[15px] leading-[22px] text-muted-foreground'>{children}</p>
      </div>
      <Button
        asChild
        className='h-11 w-full bg-[#a33e16] px-5 font-semibold hover:bg-[#873312] sm:w-auto'
      >
        <Link to='/crm/login'>Войти в систему</Link>
      </Button>
    </section>
  )
}
