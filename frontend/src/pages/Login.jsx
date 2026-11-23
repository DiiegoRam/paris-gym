import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { mensajeError } from '../api';

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [lento, setLento] = useState(false);
  const navigate = useNavigate();

  const entrar = async e => {
    e.preventDefault();
    setError(''); setCargando(true);
    // En el plan gratuito el servidor se "duerme"; la primera vez tarda en despertar
    const aviso = setTimeout(() => setLento(true), 4000);
    try {
      const { data } = await api.post('/auth/login', { correo, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('rol', data.rol);
      localStorage.setItem('correo', data.correo);
      navigate('/');
    } catch (err) {
      setError(mensajeError(err));
    } finally { clearTimeout(aviso); setCargando(false); setLento(false); }
  };

  return (
    <div className="login">
      <form className="login-card" onSubmit={entrar}>
        <img src="/logo.jpg" alt="Logo de Paris Gym" className="login-logo" />
        <h1>Bienvenido</h1>
        <p className="login-sub">Inicia sesión para entrar al sistema de Paris Gym</p>
        <label>Correo electrónico
          <input type="email" placeholder="tucorreo@ejemplo.com" value={correo} onChange={e => setCorreo(e.target.value)} required autoFocus />
        </label>
        <label>Contraseña
          <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        {lento && <p className="aviso">Conectando con el servidor… la primera vez puede tardar hasta un minuto.</p>}
        <button disabled={cargando}>{cargando ? 'Entrando…' : 'Entrar'}</button>
        <small className="login-pie">¿Olvidaste tu contraseña? Pídela en recepción.</small>
      </form>
    </div>
  );
}
