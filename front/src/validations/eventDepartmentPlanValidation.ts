import * as Yup from 'yup'

const laboratoryName = Yup.string()
  .nullable()
  .test('required-for-training', 'Для занятия обязательна лаборатория', (value, context) => {
    const parent = context.parent as { type?: string }
    return value == null || parent.type !== 'Занятие' || !!value
  })

const routeName = Yup.string()
  .nullable()
  .test('required-for-ascent', 'Для восхождения обязателен маршрут', (value, context) => {
    const parent = context.parent as { type?: string }
    return value == null || parent.type !== 'Восхождение' || !!value
  })

export const eventDepartmentPlanValidationSchema = Yup.object({
  type: Yup.string().required('Поле обязательно для заполнения'),
  start: Yup.string().required('Поле обязательно для заполнения'),
  laba_name: laboratoryName,
  rout_name: routeName,
})

export const departmentPlanFormSchema = eventDepartmentPlanValidationSchema.shape({
  laba_name: laboratoryName.nonNullable().defined(),
  laba: Yup.mixed<string | number>().defined(),
  rout_name: routeName.nonNullable().defined(),
  mount_name: Yup.string().defined(),
  mount_id: Yup.mixed<string | number>().defined(),
  ascent_head_fio: Yup.string().defined(),
  ascent_head_id: Yup.mixed<string | number>().defined(),
  route_id: Yup.mixed<string | number>().defined(),
  comment: Yup.string().defined(),
})

export type DepartmentPlanFormData = Yup.InferType<typeof departmentPlanFormSchema>
