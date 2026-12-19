import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icono from '../components/Icono.jsx';

const NOMBRE_ROL = { ADMIN: 'Administrador', RECEPCION: 'Recepción', ENTRENADOR: 'Entrenador', CLIENTE: 'Cliente' };

// Páginas del menú: qué roles las ven, título y descripción del encabezado
const MENU = [
  { to: '/', txt: 'Inicio', icono: 'inicio', roles: ['ADMIN', 'RECEPCION', 'ENTRENADOR', 'CLIENTE'] },
  { to: '/clientes', txt: 'Clientes', icono: 'clientes', roles: ['ADMIN', 'RECEPCION', 'ENTRENADOR'],
    desc: 'Registra, busca y edita a los clientes. El color indica el estado de su membresía.' },
  { to: '/membresias', txt: 'Membresías y pagos', icono: 'membresias', roles: ['ADMIN', 'RECEPCION'],
    desc: 'Cobra una membresía nueva o renueva la de un cliente usando su folio.' },
  { to: '/asistencias', txt: 'Asistencias', icono: 'asistencias', roles: ['ADMIN', 'RECEPCION'],
    desc: 'Registra la entrada de los clientes. Solo pasan quienes tienen su membresía vigente.' },
  { to: '/ventas', txt: 'Ventas', icono: 'ventas', roles: ['ADMIN', 'RECEPCION'],
    desc: 'Cobra productos del gimnasio. El stock se descuenta automáticamente.' },
  { to: '/productos', txt: 'Productos', icono: 'productos', roles: ['ADMIN', 'RECEPCION'],
    desc: 'Inventario de productos, precios y existencias. Te avisa cuando quedan pocas piezas.' },
  { to: '/seguimiento', txt: 'Rutinas y nutrición', icono: 'seguimiento', roles: ['ADMIN', 'ENTRENADOR'],
    desc: 'Asigna rutinas y planes alimenticios, y registra el peso para calcular el IMC.' },
  { to: '/mensajes', txt: 'Mensajes', icono: 'mensajes', roles: ['ADMIN', 'ENTRENADOR', 'CLIENTE'],
    desc: 'Conversa con tu entrenador o con tus clientes.' },
  { to: '/reportes', txt: 'Reportes', icono: 'reportes', roles: ['ADMIN'],
    desc: 'Ingresos y asistencias del periodo que elijas. Puedes imprimirlos o guardarlos en PDF.' },
  { to: '/usuarios', txt: 'Usuarios', icono: 'usuarios', roles: ['ADMIN'],
    desc: 'Crea las cuentas de acceso del personal y de los clientes.' },
];

// Título y descripción del Inicio según el rol
const INICIO = {
  ADMIN: ['Panel principal', 'Resumen del día y recordatorios de membresías por vencer.'],
  RECEPCION: ['Panel principal', 'Resumen del día y recordatorios de membresías por vencer.'],
  ENTRENADOR: ['Inicio', 'Accesos rápidos a tus herramientas de entrenador.'],
  CLIENTE: ['Mi panel', 'Tu membresía, tu rutina, tu plan alimenticio y tu progreso.'],
};

export default function Layout() {
  const rol = localStorage.getItem('rol');
  const correo = localStorage.getItem('correo');
  const [abierto, setAbierto] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const salir = () => { localStorage.clear(); navigate('/login'); };

  const opciones = MENU.filter(m => m.roles.includes(rol));
  const actual = MENU.find(m => m.to === pathname) || MENU[0];
  const [titulo, desc] = actual.to === '/' ? INICIO[rol] : [actual.txt, actual.desc];

  return (
    <div className="app">
      {/* Barra superior (solo en celular) */}
      <header className="topbar">
        <button className="icon-btn" onClick={() => setAbierto(!abierto)} aria-label="Abrir menú">
          <Icono nombre={abierto ? 'cerrar' : 'menu'} tam={24} />
        </button>
        <img src="/logo.jpg" alt="" className="topbar-logo" />
        <span className="topbar-titulo">{titulo}</span>
      </header>

      <aside className={abierto ? 'side abierto' : 'side'}>
        <div className="marca">
          <img src="/logo.jpg" alt="Logo de Paris Gym" />
          <div><b>PARIS <span>GYM</span></b><small>Sistema de gestión</small></div>
        </div>

        <div className="menu-rol">Menú de {NOMBRE_ROL[rol]}</div>
        <nav>
          {opciones.map(m => (
            <NavLink key={m.to} to={m.to} end onClick={() => setAbierto(false)}>
              <Icono nombre={m.icono} /> <span>{m.txt}</span>
            </NavLink>
          ))}
        </nav>

        <div className="usuario">
          <div className="usuario-info">
            <span className="avatar"><Icono nombre="persona" tam={18} /></span>
            <div><b>{correo}</b><small>{NOMBRE_ROL[rol]}</small></div>
          </div>
          <button className="salir" onClick={salir}><Icono nombre="salir" tam={18} /> Cerrar sesión</button>
        </div>
      </aside>
      {abierto && <div className="velo" onClick={() => setAbierto(false)} />}

      <main className="main">
        <div className="encabezado">
          <nav className="migas" aria-label="Ubicación">
            <span>Menú de {NOMBRE_ROL[rol]}</span><span className="sep">›</span><span className="aqui">{actual.txt}</span>
          </nav>
          <div className="encabezado-fila">
            <span className="encabezado-icono"><Icono nombre={actual.icono} tam={26} /></span>
            <div>
              <h1>{titulo}</h1>
              <p>{desc}</p>
            </div>
            <span className={'chip-rol ' + rol}>{NOMBRE_ROL[rol]}</span>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
