import { ProfileAscents } from '../components/memberTabs/ProfileAscents'
import { ProfileTraining } from '../components/memberTabs/ProfileTraining'
import { ProfileEvents } from '../components/memberTabs/ProfileEvents'
import { ProfileExams } from '../components/memberTabs/ProfileExams'
import { ProfileRanks } from '../components/memberTabs/ProfileRanks'
import { ProfileEquipment } from '../components/memberTabs/ProfileEquipment'

export const useGetProfileTabs = (currentMemberId: number) => {
  return [
    {
      name: 'ascents',
      label: 'Восхождения',
      component: <ProfileAscents memberId={currentMemberId} />,
    },
    {
      name: 'labaAscents',
      label: 'Тренировки',
      component: <ProfileTraining memberId={currentMemberId} />,
    },
    {
      name: 'equipment',
      label: 'Моё снаряжение',
      component: <ProfileEquipment memberId={currentMemberId} />,
    },
    {
      name: 'exam',
      label: 'Зачёты',
      component: <ProfileExams memberId={currentMemberId} />,
    },
    {
      name: 'sportCategory',
      label: 'Разряды и категории',
      component: <ProfileRanks memberId={currentMemberId} />,
    },
    {
      name: 'event',
      label: 'Мероприятия',
      component: <ProfileEvents memberId={currentMemberId} />,
    },
  ]
}
