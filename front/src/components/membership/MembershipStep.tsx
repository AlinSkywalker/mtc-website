import { panel } from '../publicEvent/shared'

export const card = panel + ' flex flex-col gap-3 p-4 md:gap-4 md:p-6'

export function Step({ number, title }: { number: number; title: string }) {
  return (
    <h3 className='flex items-center gap-2.5 text-[19px] leading-[25px] font-semibold md:text-[23px] md:leading-[30px]'>
      <span className='rounded-[5px] bg-[#ffefe1] px-[9px] py-[5px] text-xs leading-[18px] font-bold text-[#a33e16]'>
        {number}
      </span>
      {title}
    </h3>
  )
}
