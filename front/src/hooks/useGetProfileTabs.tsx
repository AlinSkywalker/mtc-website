import { ProfileAscents } from '../components/memberTabs/ProfileAscents'
import { ProfileTraining, ProfileEvents } from '../components/memberTabs/ProfileActivity'
import { ProfileExams, ProfileRanks } from '../components/memberTabs/ProfileQualifications'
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
