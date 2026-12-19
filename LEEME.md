# Paris Gym — Proyecto base

Sistema web de gestión de clientes (React + Node.js/Express + MySQL).

## Qué incluye (Sprints 1 a 5)
- Inicio de sesión con roles (ADMIN, RECEPCION, ENTRENADOR, CLIENTE) y JWT
- Clientes: registro, búsqueda, edición, baja y estado de membresía
- Membresías y pagos: catálogo, renovación con cálculo de fecha de fin
- Asistencias: registro por folio validando membresía vigente
- Panel con asistencias del día y membresías por vencer (7 días)
- Usuarios: el administrador crea cuentas de recepción, entrenadores y clientes
- Seguimiento: catálogo de rutinas, asignación, mediciones con cálculo de IMC y gráficas, planes alimenticios
- Panel del cliente: membresía, rutina, dieta y progreso
- Mensajes entre entrenador y cliente
- Productos y ventas (uso interno): inventario con alerta de pocas piezas, punto de venta con descuento automático de stock, ventas del día y reporte de más vendidos
- Reportes: ingresos (por día, tipo y método de pago), asistencias por día y por hora, impresión a PDF

## Arranque rápido
1. `database/paris_gym.sql` → ejecutar en MySQL Workbench.
2. `backend`: copiar `.env.example` como `.env` y poner tu contraseña de MySQL.
3. Terminal en `backend`: `npm install`, `npm run crear-admin -- admin@parisgym.com Admin123`, `npm run dev`
4. Otra terminal en `frontend`: `npm install`, `npm run dev`
5. Abrir http://localhost:5173

## Pruebas
En `backend`: `npm test`

## Rutas de la API
| Método | Ruta | Roles |
|---|---|---|
| POST | /api/auth/login | público |
| GET | /api/clientes?buscar= | ADMIN, RECEPCION, ENTRENADOR |
| POST / PUT | /api/clientes, /api/clientes/:id | ADMIN, RECEPCION |
| DELETE | /api/clientes/:id | ADMIN |
| GET | /api/membresias/tipos | con sesión |
| POST | /api/membresias/renovar | ADMIN, RECEPCION |
| GET | /api/membresias/por-vencer | ADMIN, RECEPCION |
| POST | /api/asistencias | ADMIN, RECEPCION |
| GET | /api/asistencias/hoy | ADMIN, RECEPCION |

| GET/POST | /api/usuarios | ADMIN |
| GET | /api/seguimiento/mi-panel | CLIENTE |
| GET | /api/seguimiento/cliente/:id | ADMIN, ENTRENADOR, RECEPCION |
| GET/POST | /api/seguimiento/rutinas | ADMIN, ENTRENADOR |
| POST | /api/seguimiento/asignar-rutina, /mediciones, /planes | ADMIN, ENTRENADOR |
| GET/POST | /api/mensajes, /api/mensajes/contactos | ADMIN, ENTRENADOR, CLIENTE |
| GET | /api/productos?buscar= | ADMIN, RECEPCION |
| POST / PUT | /api/productos, /api/productos/:id | ADMIN |
| POST | /api/productos/:id/entrada | ADMIN |
| PATCH | /api/productos/:id/activo | ADMIN |
| POST | /api/ventas | ADMIN, RECEPCION |
| GET | /api/ventas/hoy | ADMIN, RECEPCION |
| GET | /api/reportes/resumen, /ingresos, /ventas, /asistencias | ADMIN |

### Si ya tienes la base de datos creada
No vuelvas a ejecutar `paris_gym.sql` (borra todo). Ejecuta solo `database/migracion_ventas.sql`.
