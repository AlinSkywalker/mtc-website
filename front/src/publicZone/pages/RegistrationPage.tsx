import { AuthPage } from '../../components/AuthPage'
import { RegistrationForm } from '../../components/forms/RegistrationForm'
export function RegistrationPage() {
  return (
    <AuthPage variant='register'>
      <RegistrationForm />
    </AuthPage>
  )
}
