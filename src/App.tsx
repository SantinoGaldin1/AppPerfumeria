import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './components/AppLayout.tsx'
import { SessionRoute } from './components/SessionRoute.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { Skeleton } from './components/Skeleton.tsx'
import { Welcome } from './components/Welcome.tsx'

// Estas pantallas se descargan recién cuando se abren: así la app arranca más rápido.
// Las cuatro principales van con el inicio porque se precargan para deslizar.
const auth = () => import('./pages/AuthPages.tsx')
const perfumePages = () => import('./pages/PerfumePages.tsx')
const LoginPage = lazy(() => auth().then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => auth().then((m) => ({ default: m.RegisterPage })))
const RecoverPage = lazy(() => auth().then((m) => ({ default: m.RecoverPage })))
const ChangePasswordPage = lazy(() =>
  auth().then((m) => ({ default: m.ChangePasswordPage })),
)
const PerfumeDetailPage = lazy(() =>
  perfumePages().then((m) => ({ default: m.PerfumeDetailPage })),
)
const EditPerfumePage = lazy(() =>
  perfumePages().then((m) => ({ default: m.EditPerfumePage })),
)
const LegalPage = lazy(() =>
  import('./pages/LegalPage.tsx').then((m) => ({ default: m.LegalPage })),
)
const AddPerfumePage = lazy(() =>
  import('./pages/AddPerfumePage.tsx').then((m) => ({ default: m.AddPerfumePage })),
)
const CombinePage = lazy(() =>
  import('./pages/CombinePage.tsx').then((m) => ({ default: m.CombinePage })),
)
const FaqPage = lazy(() =>
  import('./pages/FaqPage.tsx').then((m) => ({ default: m.FaqPage })),
)
const WherePage = lazy(() =>
  import('./pages/WherePage.tsx').then((m) => ({ default: m.WherePage })),
)
const AdminPage = lazy(() =>
  import('./pages/AdminPage.tsx').then((m) => ({ default: m.AdminPage })),
)
const NoticesPage = lazy(() =>
  import('./pages/NoticesPage.tsx').then((m) => ({ default: m.NoticesPage })),
)
const AddManyPage = lazy(() =>
  import('./pages/AddManyPage.tsx').then((m) => ({ default: m.AddManyPage })),
)
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage.tsx').then((m) => ({ default: m.WishlistPage })),
)

/** Componente raíz: la tabla de rutas de la app. */
function App() {
  return (
    <BrowserRouter>
      <Welcome />
      <ErrorBoundary>
        <Suspense fallback={<Skeleton />}>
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
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/avisos" element={<NoticesPage />} />
                <Route path="/agregar-varios" element={<AddManyPage />} />
                <Route path="/combinar" element={<CombinePage />} />
                <Route path="/preguntas" element={<FaqPage />} />
                <Route path="/atomizar" element={<WherePage />} />
                <Route path="/perfil" element={null} />
              </Route>
              <Route path="/cambiar-clave" element={<ChangePasswordPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  )
}

export default App
