import { useContext, useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Container from '@mui/material/Container'
import { AuthContext } from '../components/AuthContext'
import apiClient from '../api/api'
import { yupResolver } from '@hookform/resolvers/yup'
import { Typography } from '@mui/material'
import * as Yup from 'yup'
import { format } from 'date-fns'
import { RegistrationForm } from '../components/forms/RegistrationForm'
import MtcImage from '../assets/mtc_black.png'

interface RegistrationFormData {
  email: string
  fio: string
  password: string
  password_repeat: string
  date_birth: string
  personal_data_consent?: boolean
  tel_1: string
  gender?: string
}

const validationSchema = Yup.object({
  email: Yup.string().required('Поле обязательно для заполнения'),
  fio: Yup.string()
    .trim()
    .transform((value) => value?.replace(/\s+/g, ' '))
    .required('Поле обязательно для заполнения'),
  password: Yup.string().required('Поле обязательно для заполнения'),
  password_repeat: Yup.string()
    .required('Поле обязательно для заполнения')
    .test({
      name: 'notSt',
      exclusive: false,
      params: {},
      message: 'Пароли не совпадают',
      test: (value, context) => value == context.parent.password,
    }),
  date_birth: Yup.string().required('Поле обязательно для заполнения'),
  personal_data_consent: Yup.boolean(),
  tel_1: Yup.string().required('Поле обязательно для заполнения'),
})

const defaultValues: RegistrationFormData = {
  email: '',
  fio: '',
  date_birth: '',
  password: '',
  password_repeat: '',
  gender: 'М',
  personal_data_consent: false,
  tel_1: '',
}

export const RegistrationPage = () => {
  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
  } = useForm<RegistrationFormData>({ defaultValues, resolver: yupResolver(validationSchema) as any })

  const [serverError, setServerError] = useState<string>('')
  const authContext = useContext(AuthContext)
  const setIsAuthenticated = authContext?.setIsAuthenticated!
  const setUserInfo = authContext?.setUserInfo!

  const [consentValue, setConsentValue] = useState(false)

  const handleChangeConsentValue = () => {
    setConsentValue((prevValue) => !prevValue)
  }

  const handleRegister: SubmitHandler<RegistrationFormData> = (data) => {
    return apiClient
      .post('/api/register', { ...data, date_birth: format(data.date_birth, 'yyyy-MM-dd') })
      .then((response) => {
        const { token, user_role, user_id, user_member_id } = response.data
        setIsAuthenticated(true)

        const userInfo = { id: user_id, role: user_role, memberId: user_member_id, isClubMember: false, isBoardMember: false }
        setUserInfo(userInfo)

        localStorage.setItem('token', token)
      })
      .catch((error: { response?: { data?: { message?: string } } }) => {
        console.error(error.response?.data?.message)
        setServerError(error.response?.data?.message || 'Произошла ошибка')
      })
  }

  return (
    <Container
      maxWidth={false}
      sx={{ minHeight: '100vh', backgroundColor: { xs: '#fff', md: '#f4f4f4' } }}
    >
      <Grid
        container
        justifyContent='center'
        alignItems='center'
        sx={{ width: '100%', height: '100%' }}
      >
        <Card sx={{ minWidth: 400 }}>
          <CardContent>
            <Grid container sx={{ mb: 2 }} direction='column' alignItems='center'>
              <img src={MtcImage} alt='ЦАП' height='65px' width='75px' />
              <Typography variant='h6' sx={{ mt: 2 }}>
                Регистрация
              </Typography>
            </Grid>
            <RegistrationForm
              handleRegister={handleRegister}
              handleSubmit={handleSubmit}
              control={control}
              errors={errors}
              consentValue={consentValue}
              handleChangeConsentValue={handleChangeConsentValue}
              serverError={serverError}
              isSubmitting={isSubmitting}
            />
          </CardContent>
        </Card>
      </Grid>
    </Container>
  )
}
