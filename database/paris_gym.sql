-- =============================================================
--  Base de datos: Paris Gym
--  Ejecutar completo en MySQL Workbench (rayo ⚡) o en el SQL Editor de TiDB Cloud
--  ⚠ Borra la base paris_gym si ya existe
-- =============================================================
DROP DATABASE IF EXISTS paris_gym;
CREATE DATABASE paris_gym CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE paris_gym;

CREATE TABLE usuarios (
  id_usuario     INT AUTO_INCREMENT PRIMARY KEY,
  correo         VARCHAR(100) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  rol            ENUM('ADMIN','RECEPCION','ENTRENADOR','CLIENTE') NOT NULL,
  activo         TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE clientes (
  id_cliente        INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario        INT NULL,
  nombre            VARCHAR(100) NOT NULL,
  telefono          VARCHAR(15),
  fecha_nacimiento  DATE,
  fecha_registro    DATE NOT NULL,
  activo            TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
  INDEX idx_nombre (nombre)
);

CREATE TABLE entrenadores (
  id_entrenador  INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario     INT NOT NULL,
  nombre         VARCHAR(100) NOT NULL,
  especialidad   VARCHAR(100),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

CREATE TABLE tipos_membresia (
  id_tipo        INT AUTO_INCREMENT PRIMARY KEY,
  nombre         VARCHAR(50) NOT NULL,
  duracion_dias  INT NOT NULL,
  precio         DECIMAL(8,2) NOT NULL
);

CREATE TABLE membresias (
  id_membresia  INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente    INT NOT NULL,
  id_tipo       INT NOT NULL,
  fecha_inicio  DATE NOT NULL,
  fecha_fin     DATE NOT NULL,
  FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
  FOREIGN KEY (id_tipo)    REFERENCES tipos_membresia(id_tipo),
  INDEX idx_fin (fecha_fin)
);

CREATE TABLE pagos (
  id_pago       INT AUTO_INCREMENT PRIMARY KEY,
  id_membresia  INT NOT NULL,
  monto         DECIMAL(8,2) NOT NULL,
  metodo        ENUM('EFECTIVO','TRANSFERENCIA','TARJETA') NOT NULL,
  fecha_pago    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_membresia) REFERENCES membresias(id_membresia)
);

CREATE TABLE asistencias (
  id_asistencia  INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente     INT NOT NULL,
  fecha_hora     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
);

CREATE TABLE mediciones (
  id_medicion  INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente   INT NOT NULL,
  peso_kg      DECIMAL(5,2) NOT NULL,
  estatura_m   DECIMAL(3,2) NOT NULL,
  imc          DECIMAL(4,1) NOT NULL,
  fecha        DATE NOT NULL,
  FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
);

CREATE TABLE rutinas (
  id_rutina   INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  ejercicios  TEXT NOT NULL
);

CREATE TABLE rutinas_asignadas (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente        INT NOT NULL,
  id_rutina         INT NOT NULL,
  id_entrenador     INT NULL,
  fecha_asignacion  DATE NOT NULL,
  FOREIGN KEY (id_cliente)    REFERENCES clientes(id_cliente),
  FOREIGN KEY (id_rutina)     REFERENCES rutinas(id_rutina),
  FOREIGN KEY (id_entrenador) REFERENCES entrenadores(id_entrenador)
);

CREATE TABLE planes_alimenticios (
  id_plan       INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente    INT NOT NULL,
  descripcion   TEXT NOT NULL,
  calorias_dia  INT,
  fecha         DATE NOT NULL,
  FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
);

CREATE TABLE mensajes (
  id_mensaje   INT AUTO_INCREMENT PRIMARY KEY,
  id_emisor    INT NOT NULL,
  id_receptor  INT NOT NULL,
  contenido    TEXT NOT NULL,
  fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_emisor)   REFERENCES usuarios(id_usuario),
  FOREIGN KEY (id_receptor) REFERENCES usuarios(id_usuario)
);

-- Venta de productos (uso interno)
CREATE TABLE productos (
  id_producto   INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  categoria     VARCHAR(50)  NOT NULL DEFAULT 'General',
  precio        DECIMAL(8,2) NOT NULL,
  stock         INT NOT NULL DEFAULT 0,
  stock_minimo  INT NOT NULL DEFAULT 5,
  activo        TINYINT(1) NOT NULL DEFAULT 1,
  INDEX idx_producto_nombre (nombre)
);

CREATE TABLE ventas (
  id_venta    INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario  INT NOT NULL,
  id_cliente  INT NULL,
  total       DECIMAL(9,2) NOT NULL,
  metodo      ENUM('EFECTIVO','TRANSFERENCIA','TARJETA') NOT NULL,
  fecha       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
  FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
  INDEX idx_venta_fecha (fecha)
);

CREATE TABLE detalle_venta (
  id_detalle       INT AUTO_INCREMENT PRIMARY KEY,
  id_venta         INT NOT NULL,
  id_producto      INT NOT NULL,
  cantidad         INT NOT NULL,
  precio_unitario  DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (id_venta)    REFERENCES ventas(id_venta),
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);

-- Productos de ejemplo (cámbialos por los reales)
INSERT INTO productos (nombre, categoria, precio, stock, stock_minimo) VALUES
 ('Agua 600 ml', 'Bebidas', 12.00, 48, 12),
 ('Bebida isotónica', 'Bebidas', 25.00, 24, 8),
 ('Proteína (porción)', 'Suplementos', 45.00, 30, 10),
 ('Barra de proteína', 'Snacks', 35.00, 20, 6),
 ('Toalla deportiva', 'Accesorios', 90.00, 10, 3);

-- Catálogo inicial (cambia los precios por los reales del gimnasio)
INSERT INTO tipos_membresia (nombre, duracion_dias, precio) VALUES
 ('Semanal', 7, 150.00),
 ('Mensual', 30, 450.00),
 ('Trimestral', 90, 1200.00),
 ('Semestral', 180, 2200.00);
