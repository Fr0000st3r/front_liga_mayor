import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './features/auth/presentation/context/AuthContext'
import { OnboardingProvider } from './shared/onboarding/OnboardingContext'
import { AppRoutes } from './routes/AppRoutes'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <OnboardingProvider>
          <AppRoutes />
        </OnboardingProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
