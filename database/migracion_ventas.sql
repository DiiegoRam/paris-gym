-- =============================================================
--  Migración: venta de productos (uso interno)
--  Ejecutar sobre la base paris_gym YA existente (no borra nada).
--  En TiDB Cloud: SQL Editor -> pegar y ejecutar.
-- =============================================================
USE paris_gym;

CREATE TABLE IF NOT EXISTS productos (
  id_producto   INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  categoria     VARCHAR(50)  NOT NULL DEFAULT 'General',
  precio        DECIMAL(8,2) NOT NULL,
  stock         INT NOT NULL DEFAULT 0,
  stock_minimo  INT NOT NULL DEFAULT 5,
  activo        TINYINT(1) NOT NULL DEFAULT 1,
  INDEX idx_producto_nombre (nombre)
);

CREATE TABLE IF NOT EXISTS ventas (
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

CREATE TABLE IF NOT EXISTS detalle_venta (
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
