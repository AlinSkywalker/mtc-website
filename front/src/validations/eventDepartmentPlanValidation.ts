import * as Yup from 'yup'

export interface EventDepartmentPlanValues {
  type: string
  start: string
  laba_name: string | null
  rout_name: string | null
}

export const eventDepartmentPlanValidationSchema = Yup.object<EventDepartmentPlanValues>({
  type: Yup.string().required('Поле обязательно для заполнения'),
  start: Yup.string().required('Поле обязательно для заполнения'),
  laba_name: Yup.string()
    .nullable()
    .test({
      name: '2',
      exclusive: false,
      params: {},
      message: 'Для занятия обязательна лаборатория',
      test: (value, context) => value == null || !(context.parent.type == 'Занятие' && !value),
    }),
  rout_name: Yup.string()
    .nullable()
    .test({
      name: '2',
      exclusive: false,
      params: {},
      message: 'Для восхождения обязателен маршрут',
      test: (value, context) => value == null || !(context.parent.type == 'Восхождение' && !value),
    }),
})
