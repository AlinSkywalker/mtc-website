import { useSearchParams } from 'react-router-dom'
import { AuthPage } from '../../components/AuthPage'
import { SetNewPasswordForm } from '../../components/forms/SetNewPasswordForm'
import { RequestLinkForm } from '../../components/forms/RequestLinkForm'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  return (
    <AuthPage variant={token === null ? 'reset' : 'password'}>
      {token === null ? <RequestLinkForm /> : <SetNewPasswordForm key={token} token={token} />}
    </AuthPage>
  )
}
