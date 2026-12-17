import { ProfileAscents } from '../components/memberTabs/ProfileAscents'
import { MemberLabaAscentTab } from '../components/memberTabs/MemberLabaAscentTab'
import { MemberExamTab } from '../components/memberTabs/MemberExamTab'
import { MemberSportCategoryTab } from '../components/memberTabs/MemberSportCategoryTab'
import { MemberEventTab } from '../components/memberTabs/MemberEventTab'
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
      component: <MemberLabaAscentTab memberId={currentMemberId} />,
    },
    {
      name: 'equipment',
      label: 'Моё снаряжение',
      component: <ProfileEquipment memberId={currentMemberId} />,
    },
    {
      name: 'exam',
      label: 'Зачёты',
      component: <MemberExamTab memberId={currentMemberId} />,
    },
    {
      name: 'sportCategory',
      label: 'Разряды и категории',
      component: <MemberSportCategoryTab memberId={currentMemberId} />,
    },
    {
      name: 'event',
      label: 'Мероприятия',
      component: <MemberEventTab memberId={currentMemberId} />,
    },
  ]
}
