import AuthScreen from './components/AuthScreen'
import TodayScreen from './components/TodayScreen'
import { useSession } from './hooks/useSession'

export default function App() {
  const { user, error, legacyExists, registryCorrupted, login, register, logout, clearError } =
    useSession()

  if (user === null) {
    return (
      <AuthScreen
        error={error}
        legacyExists={legacyExists}
        registryCorrupted={registryCorrupted}
        onLogin={login}
        onRegister={register}
        onClearError={clearError}
      />
    )
  }

  // key перемонтирует экран при смене профиля и загружает данные нового пользователя.
  return <TodayScreen key={user.id} user={user} onLogout={logout} />
}
