import { Link } from 'react-router-dom'
import { ProfileFormImage } from '../../components/forms/ProfileFormImage'
import back from '../../assets/profile/back.svg'
import mobileBack from '../../assets/registration/back.svg'
import pin from '../../assets/profile/pin.svg'
import check from '../../assets/profile/check.svg'
import arrow from '../../assets/profile/arrow.svg'
import edit from '../../assets/profile/edit.svg'
import './ProfilePage.css'
import '../../components/memberTabs/ProfileTabs.css'
import { useState } from 'react'
import apiClient from '../../api/api'
import { useFetchProfile, useUpdateActivitySharing } from '../../queries/profile'
import { SERVER_REQUEST_ERROR } from '../../constants'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import Tabs from '@mui/material/Tabs'
import TabPanel from '@mui/lab/TabPanel'

import { format } from 'date-fns'
import { parsePhoneNumber } from 'react-phone-number-input'
import { useSnackbar } from 'notistack'
import { useQueryClient } from '@tanstack/react-query'
import { getProfileTabs } from '../../hooks/getProfileTabs'
import { useAuth } from '../../hooks/useAuth'
import { ActivitySharingCheckbox } from '../profile/ActivitySharingCheckbox'
import { panel } from '../../components/publicEvent/shared'
import { ProfileForm, type ProfileFormData } from '../../components/forms/ProfileForm'

export const ProfilePage = () => {
  const queryClient = useQueryClient()
  const { userInfo } = useAuth()
  const { enqueueSnackbar } = useSnackbar()
  const [editing, setEditing] = useState(false)
  const { data, isPending, isError } = useFetchProfile(userInfo.id)
  const sharing = useUpdateActivitySharing(userInfo.id, data?.id)
  const handleSaveProfileData = async (values: ProfileFormData) => {
    try {
      await apiClient.post('/api/profile', values)
      setEditing(false)
      await queryClient.invalidateQueries({ queryKey: ['profile', userInfo.id] })
    } catch {
      enqueueSnackbar(SERVER_REQUEST_ERROR, {
        variant: 'error',
        autoHideDuration: 5000,
      })
    }
  }

  const [value, setValue] = useState<number>(0)
  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }
  const currentMemberId = data?.id || 0
  const tabs = getProfileTabs(currentMemberId)

  if (isPending) return <p role='status'>Загружаем профиль…</p>
  if (isError || !data) return <p role='alert'>Не удалось загрузить профиль.</p>
  const payment = data.last_payment_date ? new Date(data.last_payment_date) : null
  const until = payment && payment.getFullYear() + Number(payment.getMonth() === 11)
  const active = userInfo.isClubMember && until && until >= new Date().getFullYear()
  const city = (data.city as { name_city?: string } | null)?.name_city
  const login = typeof data.login === 'string' ? data.login : ''
  const phone = (v?: string) => v && (parsePhoneNumber(v)?.formatNational() || v)
  const fields = [
    ['Электронная почта', data.memb_email || login],
    ['Основной телефон', phone(data.tel_1)],
    ['Дата рождения', data.date_birth && format(new Date(data.date_birth), 'dd.MM.yyyy')],
    ['Пол', data.gender],
    ['Экстренный контакт', data.emergency_contact],
    ['Телефон экстренного контакта', phone(data.tel_2)],
    ['Размер обуви', data.size_shoe],
    ['Размер одежды', data.size_cloth],
  ]
  return (
    <main className='profile-page'>
      <div className='profile-wrap'>
        <div className='club profile-summary'>
          <header>
            <Link to='/'>
              <picture>
                <source media='(min-width:768px)' srcSet={back} />
                <img src={mobileBack} alt='' />
              </picture>
              На главную
            </Link>
            <h1>Профиль</h1>
            <p>Личные данные, членство и журнал восхождений.</p>
          </header>
          <div className='profile-cards'>
            <section className='profile-identity'>
              <div className='profile-person'>
                <ProfileFormImage
                  photo={data.member_photo}
                  currentMemberId={currentMemberId}
                  currentUserId={userInfo.id}
                />
                <div>
                  <h2>{data.fio}</h2>
                  <span>
                    <img src={pin} alt='' />
                    {city || 'Город не указан'}
                  </span>
                </div>
              </div>
              <div className='profile-membership'>
                <div>
                  Членство в ЦАП
                  {active ? (
                    <span>
                      <img src={check} alt='' />
                      Действует
                    </span>
                  ) : null}
                </div>
                <p>
                  {active
                    ? 'Действует до 31.12.' + until
                    : userInfo.isClubMember
                      ? 'Срок членства истёк'
                      : 'Нет действующего членства'}
                </p>
                <Link to='/crm/membership'>
                  {userInfo.isClubMember ? 'Продлить членство' : 'Вступить в клуб'}
                  <img src={arrow} alt='' />
                </Link>
              </div>
            </section>
            <section className='profile-details'>
              <div>
                <h2>Личные данные</h2>
                <button type='button' onClick={() => setEditing(true)}>
                  <img src={edit} alt='' />
                  Редактировать
                </button>
              </div>
              <dl>
                {fields.map(([label, text]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{text && text !== '?' ? text : 'Не указано'}</dd>
                  </div>
                ))}
              </dl>
              <dl className='profile-about'>
                <dt>О себе</dt>
                <dd>{data.about_me || 'Не указано'}</dd>
              </dl>
            </section>
          </div>
        </div>
        {editing && (
          <ProfileForm
            handleSaveProfileData={handleSaveProfileData}
            onCancel={() => setEditing(false)}
            data={data}
          />
        )}
        <section className={`club ${panel} mb-4 p-4 md:p-5`} aria-labelledby='activity-sharing'>
          <h2 id='activity-sharing' className='mb-2 text-[17px] leading-6 font-semibold'>
            Видимость карточки
          </h2>
          <ActivitySharingCheckbox
            checked={sharing.isPending ? sharing.variables : data.share_activity}
            disabled={sharing.isPending}
            onChange={(event) =>
              sharing.mutate(event.target.checked, {
                onError: () => {
                  enqueueSnackbar('Не удалось сохранить настройку видимости.', { variant: 'error' })
                },
              })
            }
          />
        </section>
        <TabContext value={value}>
          <Tabs
            className='profile-tabs'
            aria-label='Разделы профиля'
            onChange={handleChange}
            variant='scrollable'
            scrollButtons={false}
            value={value}
          >
            {tabs.map((tab, index) => (
              <Tab
                key={tab.name}
                label={tab.label}
                value={index}
                id={'profile-tab-' + index}
                aria-controls={'profile-panel-' + index}
              />
            ))}
          </Tabs>
          {tabs.map((tab, index) => (
            <TabPanel
              key={tab.name}
              value={index}
              id={'profile-panel-' + index}
              aria-labelledby={'profile-tab-' + index}
              sx={{ p: '16px 0' }}
            >
              {value === index && tab.component}
            </TabPanel>
          ))}
        </TabContext>
      </div>
    </main>
  )
}
