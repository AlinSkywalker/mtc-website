import { useForm } from 'react-hook-form'
import { isAxiosError } from 'axios'
import { useAuth } from '../hooks/useAuth'
import MembershipQr from '../assets/membership_qr.jpg'
import apiClient from '../api/api'
import { Button } from '../components/ui/button'
import { panel } from '../components/publicEvent/shared'

const details = [
  ['Наименование', 'МФСОО "ЦЕНТР АЛЬПИНИСТСКОЙ ПОДГОТОВКИ"'],
  ['ИНН', '2902093007'],
  ['КПП', '290201001'],
  ['ОГРН', '1262900001737'],
  ['Расчётный счёт', '40703810004710000262'],
  ['Банк', 'АРХАНГЕЛЬСКОЕ ОТДЕЛЕНИЕ N 8637 ПАО СБЕРБАНК'],
  ['БИК банка', '041117601'],
  ['Корсчёт', '30101810100000000601'],
  ['ИНН банка', '7707083893'],
  ['КПП банка', '290102001'],
  ['Назначение платежа', 'Членский взнос'],
]
const contacts = [
  ['Мессенджеры', '@MTC_Tritonn', 'https://t.me/MTC_Tritonn'],
  ['Электронная почта', 'misha19-01-79@yandex.ru', 'mailto:misha19-01-79@yandex.ru'],
  ['Телефон', '+7 (950) 963-20-51', 'tel:+79509632051'],
]
const card = panel + ' flex flex-col gap-3 p-4 md:gap-4 md:p-6'

function Step({ number, title }: { number: number; title: string }) {
  return (
    <h3 className='flex items-center gap-2.5 text-[19px] leading-[25px] font-semibold md:text-[23px] md:leading-[30px]'>
      <span className='rounded-[5px] bg-[#ffefe1] px-[9px] py-[5px] text-xs leading-[18px] font-bold text-[#a33e16]'>
        {number}
      </span>
      {title}
    </h3>
  )
}

function ApplicationStep() {
  const {
    handleSubmit,
    setError,
    formState: { isSubmitting, isSubmitSuccessful, errors },
  } = useForm()
  const submit = handleSubmit(async () => {
    if (isSubmitting || isSubmitSuccessful) return
    try {
      await apiClient.put('/api/membershipApplication/')
    } catch (error) {
      const message = isAxiosError(error) && error.response?.data?.message
      setError('root.server', {
        message:
          typeof message === 'string'
            ? message
            : 'Не удалось отправить заявку. Попробуйте ещё раз.',
      })
    }
  })
  return (
    <form className={card} onSubmit={submit}>
      <Step number={1} title='Подать заявку на вступление' />
      {isSubmitSuccessful ? (
        <p role='status'>Заявка успешно отправлена</p>
      ) : (
        <Button
          type='submit'
          disabled={isSubmitting}
          className='h-11 font-semibold text-foreground md:self-start'
        >
          {isSubmitting ? 'Отправляем…' : 'Подать заявку'}
        </Button>
      )}
      {errors.root?.server && (
        <p role='alert' className='text-destructive'>
          {errors.root.server.message}
        </p>
      )}
    </form>
  )
}

export function MembershipPage() {
  const {
    userInfo: { isClubMember },
  } = useAuth()
  const fee = isClubMember ? 'членский' : 'вступительный'
  const paymentStep = isClubMember ? 1 : 2
  return (
    <main className='club min-h-[calc(100svh-57px)] bg-background md:min-h-[calc(100svh-65px)]'>
      <div className='mx-auto max-w-[1168px] px-4 pt-7 pb-10 text-[15px] leading-[22px] [overflow-wrap:anywhere] md:px-6 md:pt-12 md:pb-14 md:text-base md:leading-6'>
        <header className='mb-5 flex flex-col gap-2 md:mb-6'>
          <h1 className='font-display text-[min(6.67vw,26px)] leading-[34px] font-bold uppercase md:text-[40px] md:leading-[48px]'>
            Вступление <span className='block md:inline'>в клуб</span>
          </h1>
          <p className='text-muted-foreground md:text-lg md:leading-[26px]'>
            «Центр альпинистской подготовки»
          </p>
        </header>
        <section className='flex flex-col gap-3 md:gap-4'>
          <h2 className='text-xl leading-[26px] font-semibold md:text-2xl'>
            {isClubMember ? 'Продление членства' : 'Как вступить в клуб'}
          </h2>
          {!isClubMember && <ApplicationStep />}
          <div className={`${panel} flex flex-col gap-4 p-4 md:gap-5 md:p-6`}>
            <div className='flex flex-wrap items-center justify-between gap-2.5'>
              <Step number={paymentStep} title={`Оплатить ${fee} взнос`} />
              <span className='rounded-md bg-[#ffefe1] px-[11px] py-1.5 text-lg leading-6 font-semibold md:text-[21px] md:leading-7'>
                2 000 ₽
              </span>
            </div>
            <p className='text-muted-foreground'>
              Переведите {fee} взнос на расчётный счёт МФСОО «Центр альпинистской подготовки».
            </p>
            <div className='grid items-start gap-[18px] border-t border-[#e4eaef] pt-4 md:gap-7 md:pt-5 lg:grid-cols-[minmax(0,1fr)_270px]'>
              <div>
                <h4 className='m-0 text-[17px] leading-[23px] font-semibold md:text-lg md:leading-6'>
                  Реквизиты для оплаты
                </h4>
                <dl className='mt-2 divide-y divide-[#e4eaef]'>
                  {details.map(([label, value]) => (
                    <div
                      key={label}
                      className='grid gap-0.5 py-[7px] md:grid-cols-[150px_minmax(0,1fr)] md:gap-3.5'
                    >
                      <dt className='text-xs text-muted-foreground md:text-[13px] md:leading-5'>
                        {label}
                      </dt>
                      <dd className='text-sm font-semibold md:text-[15px] md:leading-[22px]'>
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className='flex flex-col items-center gap-2.5 rounded-lg bg-background p-4 text-center md:p-[18px]'>
                <h4 className='m-0 text-base leading-[22px] font-semibold'>Оплата по QR-коду</h4>
                <img src={MembershipQr} width={168} height={168} alt='QR-код для оплаты взноса' />
                <p className='text-sm text-muted-foreground'>
                  Отсканируйте QR-код в приложении банка.
                </p>
              </div>
            </div>
          </div>
          <div className={card}>
            <Step number={paymentStep + 1} title='Подтвердить оплату' />
            <p>
              Отправьте Вещагину Михаилу Александровичу скриншот, подтверждающий оплату, любым из
              указанных способов.
            </p>
            <dl className='grid gap-3 border-t border-[#e4eaef] pt-3 md:grid-cols-3 md:gap-6 md:pt-4'>
              {contacts.map(([label, value, url]) => (
                <div key={label}>
                  <dt className='text-[13px] leading-[18px] text-muted-foreground'>{label}</dt>
                  <dd className='mt-[3px] text-[15px] leading-[22px] font-medium'>
                    <a className='text-[#a33e16] hover:underline' href={url}>
                      {value}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </main>
  )
}
