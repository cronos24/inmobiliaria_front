import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './auth/Login'
import ListaInmuebles from './inmuebles/ListaInmuebles'
import DetalleInmueble from './inmuebles/DetalleInmueble'
import PropiedadForm from './inmuebles/PropiedadForm'
import AppLayout from './layout/AppLayout'
import type { JSX } from 'react'
import Dashboard from './dashboard/Dashboard'

function Protegida({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/inmuebles" element={<ListaInmuebles />} />
        <Route path="/inmueble/:id" element={<DetalleInmueble />} />
        <Route path="/admin/nuevo" element={<Protegida><PropiedadForm mode="create" /></Protegida>} />
        <Route path="/admin/editar/:id" element={<Protegida><PropiedadForm mode="edit" /></Protegida>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  )
}
