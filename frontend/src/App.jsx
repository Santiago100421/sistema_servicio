import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Profesores from './pages/Profesores'
import Alumnos from './pages/Alumnos'
import AltasBajas from './pages/AltasBajas'
import Admin from './pages/Admin'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Profesores />} />
        <Route path="/alumnos" element={<Alumnos />} />
        <Route path="/altas-bajas" element={<AltasBajas />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
