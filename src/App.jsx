import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { Loader, RequireAuth } from './auth'
import { ScrollToTop } from './site'
import Home from './pages/Home'
import Posts from './pages/Posts'
import PostDetail from './pages/PostDetail'
import Projects from './pages/Projects'
import Career from './pages/Career'
import Portfolio from './pages/Portfolio'
import Login from './pages/Login'
import NotFound from './pages/NotFound'

// the panel is a separate download: visitors never need the editor or the dashboard
const PortfolioAdmin = lazy(() => import('./admin/PortfolioAdmin'))
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const Dashboard = lazy(() => import('./admin/Dashboard'))
const PostsAdmin = lazy(() => import('./admin/PostsAdmin'))
const PostEditor = lazy(() => import('./admin/PostEditor'))
const ProjectsAdmin = lazy(() => import('./admin/ProjectsAdmin'))
const CareerAdmin = lazy(() => import('./admin/CareerAdmin'))
const SettingsPage = lazy(() => import('./admin/SettingsPage'))

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<Loader />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="publicaciones" element={<Posts />} />
          <Route path="publicaciones/:slug" element={<PostDetail />} />
          <Route path="proyectos" element={<Projects />} />
          <Route path="carrera" element={<Career />} />
          <Route path="portafolio" element={<Portfolio />} />
          <Route path="login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin" element={<RequireAuth><AdminLayout /></RequireAuth>}>
          <Route index element={<Dashboard />} />
          <Route path="publicaciones" element={<PostsAdmin />} />
          <Route path="publicaciones/nueva" element={<PostEditor />} />
          <Route path="publicaciones/:id" element={<PostEditor />} />
          <Route path="proyectos" element={<ProjectsAdmin />} />
          <Route path="carrera" element={<CareerAdmin />} />
          <Route path="portafolio" element={<PortfolioAdmin />} />
          <Route path="configuracion" element={<SettingsPage />} />
        </Route>
      </Routes>
      </Suspense>
    </>
  )
}
