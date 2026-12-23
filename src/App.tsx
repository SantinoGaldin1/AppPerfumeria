import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './components/AppLayout.tsx'
import { SessionRoute } from './components/SessionRoute.tsx'
import {
  ChangePasswordPage,
  LoginPage,
  RecoverPage,
  RegisterPage,
} from './pages/AuthPages.tsx'
import { LegalPage } from './pages/LegalPage.tsx'
import { AddPerfumePage } from './pages/AddPerfumePage.tsx'
import { EditPerfumePage, PerfumeDetailPage } from './pages/PerfumePages.tsx'
import { WishlistPage } from './pages/WishlistPage.tsx'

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
          <Route element={<AppLayout />}>
            {/* Las cuatro principales las dibuja AppLayout para poder deslizarlas */}
            <Route path="/" element={null} />
            <Route path="/agregar" element={<AddPerfumePage />} />
            <Route path="/perfume/:id" element={<PerfumeDetailPage />} />
            <Route path="/perfume/:id/editar" element={<EditPerfumePage />} />
            <Route path="/hoy" element={null} />
            <Route path="/diario" element={null} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/perfil" element={null} />
          </Route>
          <Route path="/cambiar-clave" element={<ChangePasswordPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
