import { ProfileAscents } from '../components/memberTabs/ProfileAscents'
import { ProfileTraining } from '../components/memberTabs/ProfileTraining'
import { ProfileEvents } from '../components/memberTabs/ProfileEvents'
import { ProfileExams } from '../components/memberTabs/ProfileExams'
import { ProfileRanks } from '../components/memberTabs/ProfileRanks'
import type { PublicMember } from '../queries/publicMember'
import { ProfileEquipment } from '../components/memberTabs/ProfileEquipment'

export const getProfileTabs = (currentMemberId: number | undefined, member?: PublicMember) => {
  return [
    {
      name: 'ascents',
      label: 'Восхождения',
      component: <ProfileAscents memberId={currentMemberId} records={member?.ascents} />,
    },
    {
      name: 'labaAscents',
      label: 'Тренировки',
      component: <ProfileTraining memberId={currentMemberId} records={member?.training} />,
    },
    ...(currentMemberId === undefined
      ? []
      : [
          {
            name: 'equipment',
            label: 'Моё снаряжение',
            component: <ProfileEquipment memberId={currentMemberId} />,
          },
        ]),
    {
      name: 'exam',
      label: 'Зачёты',
      component: <ProfileExams memberId={currentMemberId} records={member?.exams} />,
    },
    {
      name: 'sportCategory',
      label: 'Разряды и категории',
      component: <ProfileRanks memberId={currentMemberId} records={member?.ranks} />,
    },
    {
      name: 'event',
      label: 'Мероприятия',
      component: <ProfileEvents memberId={currentMemberId} records={member?.events} />,
    },
  ]
}
