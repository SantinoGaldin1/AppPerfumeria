import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { SessionRoute } from './components/SessionRoute.tsx'
import {
  ChangePasswordPage,
  LoginPage,
  RecoverPage,
  RegisterPage,
} from './pages/AuthPages.tsx'
import { LegalPage } from './pages/LegalPage.tsx'
import { WelcomePage } from './pages/WelcomePage.tsx'

/** Componente raíz: la tabla de rutas de la app. */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Públicas */}
        <Route path="/privacidad" element={<LegalPage document="privacy" />} />
        <Route path="/terminos" element={<LegalPage document="terms" />} />
        {/* Solo sin sesión */}
        <Route element={<SessionRoute requireSession={false} />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/recuperar" element={<RecoverPage />} />
        </Route>
        {/* Protegidas */}
        <Route element={<SessionRoute requireSession />}>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/cambiar-clave" element={<ChangePasswordPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
