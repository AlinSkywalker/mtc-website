import { Link } from 'react-router-dom'

import lock from '../../assets/lock.svg'

export const ErrorPage = ({ code }: { code: 403 | 404 }) => (
  <main className='club flex min-h-[calc(100svh-57px)] flex-col items-center justify-center bg-background px-6 pb-16 text-center md:min-h-[calc(100svh-65px)] md:px-10 md:pb-[84px]'>
    <div className='flex w-full max-w-[360px] flex-col items-center gap-5 md:max-w-[760px] md:gap-6'>
      <div className='flex items-center gap-2.5 md:gap-[14px] rounded-xl bg-[#ffefe1] px-[18px] py-1 font-display text-[58px] leading-[72px] font-bold tracking-[-2px] text-[#a33e16] md:px-[26px] md:py-[5px] md:text-[88px] md:leading-[108px] md:tracking-[-3px]'>
        {code === 403 && <img src={lock} alt='' className='size-[27px] md:size-9' />}
        {code}
      </div>
      <div className='flex flex-col items-center gap-2.5 md:gap-3'>
        <h1 className='font-display text-[23px] leading-[31px] font-bold uppercase md:text-[37px] md:leading-[46px]'>
          {code === 403 ? (
            <>
              Доступ к этой
              <br />
              странице запрещён
            </>
          ) : (
            <>
              Страница не <span className='block md:inline'>найдена</span>
            </>
          )}
        </h1>
        <p className='max-w-[304px] text-base leading-6 text-muted-foreground md:max-w-[500px] md:text-lg md:leading-[27px]'>
          {code === 403
            ? 'Обратитесь к администратору системы'
            : 'Возможно, страница была удалена или её адрес изменился.'}
        </p>
      </div>
      <Link
        to='/'
        className='w-full max-w-[240px] rounded-md bg-[#a33e16] px-5 py-[13px] text-[15px] leading-5 font-semibold text-white transition-colors hover:bg-[#873312] md:max-w-[220px]'
      >
        Перейти на главную <span aria-hidden='true'>→</span>
      </Link>
    </div>
  </main>
)
