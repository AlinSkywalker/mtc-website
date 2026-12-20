const link = 'w-fit text-sm font-medium text-[#a43f16] hover:underline'

export function Contacts({ phone, email }: { phone: string | null; email: string | null }) {
  return (
    <dl className='grid grid-cols-[56px_minmax(0,1fr)] items-baseline gap-x-2.5 gap-y-1.5 text-[13px] leading-5 text-muted-foreground'>
      <dt>Телефон</dt>
      <dd>
        {phone ? (
          <a className={link} href={'tel:' + phone.replace(/[^+0-9]/g, '')}>
            {phone}
          </a>
        ) : (
          '—'
        )}
      </dd>
      <dt>Email</dt>
      <dd>
        {email ? (
          <a className={link} href={'mailto:' + email.trim()}>
            {email}
          </a>
        ) : (
          '—'
        )}
      </dd>
    </dl>
  )
}
