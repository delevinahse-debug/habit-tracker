import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Paper, Tabs, Text, TextInput, Title } from '@mantine/core'

interface AuthScreenProps {
  error: string | null
  legacyExists: boolean
  registryCorrupted: boolean
  onLogin: (name: string, password: string) => void
  onRegister: (name: string, password: string, passwordRepeat: string) => void
  onClearError: () => void
}

export default function AuthScreen({
  error,
  legacyExists,
  registryCorrupted,
  onLogin,
  onRegister,
  onClearError,
}: AuthScreenProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login')

  const handleTabChange = (value: string | null) => {
    setTab(value === 'register' ? 'register' : 'login')
    onClearError()
  }

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__topbar" aria-hidden="true" />
        <Title order={1} className="app__title">
          Вход
        </Title>
        <Text className="app__subtitle" size="sm">
          Войдите в профиль или создайте новый.
        </Text>
      </header>

      {registryCorrupted && (
        <Alert className="app__alert" color="danger" variant="light" radius="md">
          <Text size="sm">
            Список профилей повреждён. Создайте профиль заново — старые данные останутся в
            браузере.
          </Text>
        </Alert>
      )}

      <main className="app__main">
        <Paper className="auth" radius="md">
          {legacyExists && (
            <Text className="auth__notice" size="sm">
              В этом браузере есть привычки из прошлой версии. Они переедут в профиль, в который
              вы войдёте или который создадите первым.
            </Text>
          )}

          <Tabs
            value={tab}
            onChange={handleTabChange}
            variant="pills"
            classNames={{
              root: 'auth__tabs',
              list: 'auth__tabs-list',
              tab: 'auth__tabs-tab',
              panel: 'auth__tabs-panel',
            }}
          >
            <Tabs.List grow>
              <Tabs.Tab value="login">Войти</Tabs.Tab>
              <Tabs.Tab value="register">Создать профиль</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="login">
              <LoginForm error={error} onLogin={onLogin} onClearError={onClearError} />
            </Tabs.Panel>

            <Tabs.Panel value="register">
              <RegisterForm error={error} onRegister={onRegister} onClearError={onClearError} />
            </Tabs.Panel>
          </Tabs>
        </Paper>
      </main>
    </div>
  )
}

interface FormProps {
  error: string | null
  onClearError: () => void
}

interface LoginFormProps extends FormProps {
  onLogin: (name: string, password: string) => void
}

function LoginForm({ error, onLogin, onClearError }: LoginFormProps) {
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onLogin(name, password)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <TextInput
        label="Имя"
        placeholder="Например, Анна"
        value={name}
        onChange={(event) => {
          setName(event.currentTarget.value)
          if (error !== null) onClearError()
        }}
        maxLength={40}
        autoComplete="username"
        data-autofocus
      />

      <TextInput
        label="Пароль"
        placeholder="Не короче 4 символов"
        type="password"
        value={password}
        onChange={(event) => {
          setPassword(event.currentTarget.value)
          if (error !== null) onClearError()
        }}
        maxLength={64}
        autoComplete="current-password"
      />

      <AuthError message={error} />

      <Button type="submit" color="brand" fullWidth>
        Войти
      </Button>
    </form>
  )
}

interface RegisterFormProps extends FormProps {
  onRegister: (name: string, password: string, passwordRepeat: string) => void
}

function RegisterForm({ error, onRegister, onClearError }: RegisterFormProps) {
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [passwordRepeat, setPasswordRepeat] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onRegister(name, password, passwordRepeat)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <TextInput
        label="Имя"
        placeholder="Например, Анна"
        value={name}
        onChange={(event) => {
          setName(event.currentTarget.value)
          if (error !== null) onClearError()
        }}
        maxLength={40}
        autoComplete="username"
        data-autofocus
      />

      <TextInput
        label="Пароль"
        placeholder="Не короче 4 символов"
        type="password"
        value={password}
        onChange={(event) => {
          setPassword(event.currentTarget.value)
          if (error !== null) onClearError()
        }}
        maxLength={64}
        autoComplete="new-password"
      />

      <TextInput
        label="Пароль ещё раз"
        placeholder="Повторите пароль"
        type="password"
        value={passwordRepeat}
        onChange={(event) => {
          setPasswordRepeat(event.currentTarget.value)
          if (error !== null) onClearError()
        }}
        maxLength={64}
        autoComplete="new-password"
      />

      <AuthError message={error} />

      <Button type="submit" color="brand" fullWidth>
        Создать профиль
      </Button>
    </form>
  )
}

function AuthError({ message }: { message: string | null }) {
  if (message === null) return null

  return (
    <Text className="auth__error" size="sm" role="alert">
      {message}
    </Text>
  )
}
