import { zodResolver } from '@hookform/resolvers/zod'
import { loginBody } from '@portfolio/shared'
import { useForm } from 'react-hook-form'
import { useLogin } from '../../hooks/useAuth'
import { Button } from '../ui/Button'
import { ErrorMessage } from '../ui/ErrorMessage'
import { TextField } from '../ui/Field'

export function LoginForm() {
  const login = useLogin()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginBody), defaultValues: { email: '', password: '' } })

  return (
    <form noValidate className="space-y-6" onSubmit={handleSubmit((credentials) => login.mutate(credentials))}>
      <TextField label="Email" type="email" autoComplete="username" error={errors.email?.message} {...register('email')} />
      <TextField
        label="Mot de passe"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <ErrorMessage error={login.error} />
      <Button type="submit" disabled={login.isPending}>
        {login.isPending ? 'Connexion…' : 'Se connecter'}
      </Button>
    </form>
  )
}
