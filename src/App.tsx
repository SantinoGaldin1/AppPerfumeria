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
import { CollectionPage } from './pages/CollectionPage.tsx'
import { AddPerfumePage } from './pages/AddPerfumePage.tsx'
import { EditPerfumePage, PerfumeDetailPage } from './pages/PerfumePages.tsx'
import { ProfilePage, DiaryPage, WishlistPage } from './pages/SimplePages.tsx'
import { TodayPage } from './pages/TodayPage.tsx'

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
            <Route path="/" element={<CollectionPage />} />
            <Route path="/agregar" element={<AddPerfumePage />} />
            <Route path="/perfume/:id" element={<PerfumeDetailPage />} />
            <Route path="/perfume/:id/editar" element={<EditPerfumePage />} />
            <Route path="/hoy" element={<TodayPage />} />
            <Route path="/diario" element={<DiaryPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/perfil" element={<ProfilePage />} />
          </Route>
          <Route path="/cambiar-clave" element={<ChangePasswordPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
