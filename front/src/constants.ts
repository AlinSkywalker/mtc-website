export type ClothSize =
  | '40'
  | '42'
  | '44'
  | '46'
  | '48'
  | '50'
  | '52'
  | '54'
  | '56'
  | '58'
  | '60'
  | '62'
  | '?'

export type ShoeSize =
  | '32'
  | '33'
  | '34'
  | '35'
  | '36'
  | '37'
  | '38'
  | '39'
  | '40'
  | '41'
  | '42'
  | '43'
  | '44'
  | '45'
  | '46'
  | '47'
  | '48'
  | '49'
  | '50'
  | '?'

export const sizeClothOptions: ClothSize[] = [
  '40',
  '42',
  '44',
  '46',
  '48',
  '50',
  '52',
  '54',
  '56',
  '58',
  '60',
  '62',
  '?',
]

export const sizeShoeOptions: ShoeSize[] = [
  '32',
  '33',
  '34',
  '35',
  '36',
  '37',
  '38',
  '39',
  '40',
  '41',
  '42',
  '43',
  '44',
  '45',
  '46',
  '47',
  '48',
  '49',
  '50',
  '?',
]

export const warningTypes = {
  memberPrepayment: 'memberPrepayment',
  memberFullPayment: 'memberFullPayment',
  ascentInTwoMemberWithoutExam: 'ascentInTwoMemberWithoutExam',
  notFullSettlement: 'notFullSettlement',
} as const

export type WarningType = (typeof warningTypes)[keyof typeof warningTypes]

export const DEPARTMENT_TYPE_ARRAY = ['СО', 'НП', 'УТ', 'СС', 'СМ'] as const

export type DepartmentType = (typeof DEPARTMENT_TYPE_ARRAY)[number]

export const SERVER_REQUEST_ERROR = 'Произошла ошибка при отправке на сервер'

export const ROUTE_COMP_ARRAY = [
  '1Б',
  '2А',
  '2Б',
  '3А',
  '3Б',
  '4А',
  '4Б',
  '5А',
  '5Б',
  '6А',
  '6Б',
] as const

export type RouteComp = (typeof ROUTE_COMP_ARRAY)[number]

export const ROUTE_COMP_ARRAY_COLORS = [
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#FFA07A',
  '#96CEB4',
  '#FFD700',
  '#BA55D3',
  '#00CED1',
  '#FF69B4',
  '#20B2AA',
  '#DAA520',
]

export const DEPARTMENT_PLAN_TYPES = [
  'Заезд',
  'Занятие',
  'Отдых',
  'Подход/отход',
  'Восхождение',
  'Лекция',
  'Практика',
  'Отъезд',
] as const

export type DepartmentPlanType = (typeof DEPARTMENT_PLAN_TYPES)[number]
