import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Layout from './pages/Layout.jsx';
import Inicio from './pages/Inicio.jsx';
import Clientes from './pages/Clientes.jsx';
import Membresias from './pages/Membresias.jsx';
import Asistencias from './pages/Asistencias.jsx';
import Ventas from './pages/Ventas.jsx';
import Productos from './pages/Productos.jsx';
import Seguimiento from './pages/Seguimiento.jsx';
import Mensajes from './pages/Mensajes.jsx';
import Reportes from './pages/Reportes.jsx';
import Usuarios from './pages/Usuarios.jsx';

// Solo deja pasar si hay sesión y el rol está permitido
function Protegida({ roles, children }) {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token) return <Navigate to="/login" />;
  if (roles && !roles.includes(rol)) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Protegida><Layout /></Protegida>}>
        <Route index element={<Inicio />} />
        <Route path="clientes" element={<Protegida roles={['ADMIN', 'RECEPCION', 'ENTRENADOR']}><Clientes /></Protegida>} />
        <Route path="membresias" element={<Protegida roles={['ADMIN', 'RECEPCION']}><Membresias /></Protegida>} />
        <Route path="asistencias" element={<Protegida roles={['ADMIN', 'RECEPCION']}><Asistencias /></Protegida>} />
        <Route path="ventas" element={<Protegida roles={['ADMIN', 'RECEPCION']}><Ventas /></Protegida>} />
        <Route path="productos" element={<Protegida roles={['ADMIN', 'RECEPCION']}><Productos /></Protegida>} />
        <Route path="seguimiento" element={<Protegida roles={['ADMIN', 'ENTRENADOR']}><Seguimiento /></Protegida>} />
        <Route path="mensajes" element={<Protegida roles={['ADMIN', 'ENTRENADOR', 'CLIENTE']}><Mensajes /></Protegida>} />
        <Route path="reportes" element={<Protegida roles={['ADMIN']}><Reportes /></Protegida>} />
        <Route path="usuarios" element={<Protegida roles={['ADMIN']}><Usuarios /></Protegida>} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
