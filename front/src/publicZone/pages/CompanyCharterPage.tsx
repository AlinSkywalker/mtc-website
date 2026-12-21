import parse from 'html-react-parser'
import { useFetchCompanyData } from '../../queries/companyData'
import { Status } from '../../components/publicEvent/Status'
import './CompanyCharterPage.css'

export function CompanyCharterPage() {
  const { data, isLoading, isError } = useFetchCompanyData()
  const charter = data?.company_charter?.trim()
  const hasLocation =
    charter &&
    /^Северодвинск\s+\d{4}/i.test(
      charter
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .trimStart(),
    )

  return (
    <main className='club min-h-[calc(100svh-57px)] bg-background px-4 pt-6 pb-10 md:min-h-[calc(100svh-65px)] md:pt-12 md:pb-16'>
      <article className='mx-auto max-w-[904px] rounded-lg border bg-white px-4 py-6 [overflow-wrap:anywhere] md:px-[52px] md:py-11'>
        <header className='flex flex-col gap-2 border-b pb-[22px] text-center md:gap-2.5 md:pb-[30px]'>
          <h1 className='font-display text-[26px] leading-[34px] font-bold uppercase md:text-[40px] md:leading-[48px]'>
            Устав
          </h1>
          <p className='text-lg leading-6 font-semibold md:text-2xl md:leading-8'>
            МФСОО «Центр альпинистской подготовки»
          </p>
          {!hasLocation && (
            <p className='text-sm text-muted-foreground md:text-[15px] md:leading-[22px]'>
              Северодвинск 2026г.
            </p>
          )}
        </header>
        <div className='charter-body mt-[22px] text-[15px] leading-[23px] md:mt-[30px] md:text-base md:leading-[25px]'>
          {charter ? (
            parse(charter)
          ) : (
            <Status loading={isLoading} error={isError} empty='Текст устава пока не опубликован' />
          )}
        </div>
      </article>
    </main>
  )
}
