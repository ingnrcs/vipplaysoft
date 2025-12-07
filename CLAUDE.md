# VIP Play - Bar Restaurante

## Descripcion del Proyecto

Aplicacion web para un bar-restaurante llamado **VIP Play** con tres locales: La Playa, Sport Bar y Salon de Eventos. Incluye sistema de pedidos online, reservas, carrito de compras, sistema de cuentas de mesa para consumo en local, y un panel de administracion completo.

## Stack Tecnologico

- **Framework**: Next.js 16 (App Router)
- **Frontend**: React 19, TypeScript
- **Estilos**: Tailwind CSS 4
- **UI Components**: Radix UI + shadcn/ui
- **Estado Global**: Zustand
- **Formularios**: React Hook Form + Zod
- **Base de Datos**: SQLite + Prisma 7
- **Idiomas**: Soporte multiidioma (ES, EN, ZH, AR)

## Comandos

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Build de produccion
npm run build

# Iniciar produccion
npm start

# Linting
npm run lint

# Base de datos
npm run db:migrate    # Crear/aplicar migraciones
npm run db:push       # Push schema sin migracion
npm run db:seed       # Poblar base de datos con datos iniciales
npm run db:studio     # Abrir Prisma Studio (GUI)
npm run db:reset      # Resetear base de datos
```

## Base de Datos (Prisma)

### Configuracion

- **ORM**: Prisma 7
- **Driver**: better-sqlite3 (via @prisma/adapter-better-sqlite3)
- **Archivo DB**: `prisma/dev.db`
- **Schema**: `prisma/schema.prisma`
- **Seed**: `prisma/seed.ts`
- **Cliente**: `lib/db.ts`

### Modelos

| Modelo | Descripcion |
|--------|-------------|
| `User` | Usuarios del sistema (clientes) |
| `UserFavorite` | Productos favoritos de usuarios |
| `Staff` | Personal (admin, gerente, empleado) |
| `Location` | Locales (La Playa, Sport Bar, Salon de Eventos) |
| `Table` | Mesas de cada local |
| `TableSession` | Sesiones/cuentas de mesa (consumo en local) |
| `TableSessionOrder` | Pedidos dentro de una sesion de mesa |
| `TableSessionOrderItem` | Items de pedidos de mesa |
| `Category` | Categorias del menu |
| `Product` | Productos del menu |
| `Order` | Pedidos online de clientes (delivery) |
| `OrderItem` | Items de pedidos online |
| `Cart` | Carrito de compras |
| `CartItem` | Items del carrito |
| `Reservation` | Reservas de mesas |
| `POSOrder` | Pedidos del punto de venta |
| `POSOrderItem` | Items de pedidos POS |
| `KDSOrder` | Ordenes para cocina (Kitchen Display) |
| `KDSOrderItem` | Items de ordenes KDS |
| `Transaction` | Transacciones de caja |

### Enums

- `StaffRole`: ADMIN, MANAGER, EMPLOYEE
- `TableStatus`: AVAILABLE, OCCUPIED, RESERVED, MAINTENANCE
- `TableSessionStatus`: OPEN, PENDING_PAYMENT, PAID, CANCELLED
- `TableSessionOrderStatus`: PENDING, PREPARING, READY, DELIVERED
- `ProductType`: FOOD, DRINK, COCKTAIL, DESSERT
- `OrderStatus`: PENDING, CONFIRMED, PREPARING, READY, DELIVERED, COMPLETED, CANCELLED
- `ReservationPurpose`: REGULAR, BIRTHDAY, BUSINESS, OTHER
- `ReservationStatus`: PENDING, CONFIRMED, CANCELLED, COMPLETED, NO_SHOW
- `PaymentMethod`: CASH, CARD, TRANSFER
- `POSOrderStatus`: PENDING, PAID, CANCELLED
- `KDSOrderStatus`: NEW, PREPARING, READY, DELIVERED
- `TransactionType`: SALE, EXPENSE, TIP

### Usuarios de Prueba

**Staff (Admin Panel):**
| Usuario | Password | Rol | Acceso |
|---------|----------|-----|--------|
| admin | admin123 | ADMIN | Acceso total al sistema |
| gerente | ger123 | MANAGER | Analytics, Dashboard, reportes |
| empleado | emp123 | EMPLOYEE | Cocina (KDS), Caja, Mesas |

**Usuario Demo (Cliente):**
| Email | Password |
|-------|----------|
| demo@vipplay.com | demo123 |

## Estructura del Proyecto

```
orlando/
├── app/                    # App Router de Next.js
│   ├── page.tsx           # Pagina principal
│   ├── layout.tsx         # Layout raiz
│   ├── globals.css        # Estilos globales
│   ├── menu/              # Menu del restaurante
│   ├── bebidas/           # Seccion de bebidas (alcoholicas, sin alcohol, cafeteria)
│   ├── ordenar/           # Selector de tipo de pedido (local vs delivery)
│   ├── mesa/[code]/       # Interfaz de cliente para consumo en mesa
│   ├── reservas/          # Sistema de reservas
│   ├── carrito/           # Carrito de compras
│   ├── checkout/          # Proceso de pago (delivery)
│   ├── login/             # Login de usuarios
│   ├── register/          # Registro de usuarios
│   ├── account/           # Cuenta del usuario
│   ├── locales/           # Paginas de cada local
│   │   ├── la-playa/
│   │   ├── sport-bar/
│   │   └── salon-eventos/
│   ├── admin/             # Panel de administracion
│   │   ├── login/         # Login de admin
│   │   ├── dashboard/     # Dashboard principal
│   │   ├── pos/           # Punto de venta
│   │   ├── cocina/        # Pantalla de cocina (KDS)
│   │   ├── mesas/         # Gestion de mesas y sesiones
│   │   ├── productos/     # Gestion de productos
│   │   ├── caja/          # Caja registradora
│   │   └── analytics/     # Analiticas
│   ├── api/               # API Routes
│   │   ├── auth/          # Autenticacion (login, register, staff)
│   │   ├── products/      # CRUD de productos
│   │   ├── categories/    # CRUD de categorias
│   │   ├── orders/        # Pedidos online
│   │   ├── tables/        # Gestion de mesas
│   │   ├── table-sessions/ # Sesiones de mesa
│   │   ├── kds/           # Kitchen Display System
│   │   ├── locations/     # Locales
│   │   ├── transactions/  # Transacciones de caja
│   │   └── send-whatsapp/ # Integracion WhatsApp
│   └── unauthorized/      # Pagina de acceso denegado
├── components/            # Componentes React
│   ├── ui/               # Componentes base (shadcn/ui)
│   ├── header.tsx        # Header principal
│   ├── footer.tsx        # Footer
│   ├── admin-header.tsx  # Header del panel admin
│   ├── admin-protected.tsx # HOC de proteccion admin
│   ├── role-protected.tsx # HOC de proteccion por rol
│   ├── hero-carousel.tsx # Carousel de hero
│   ├── product-card.tsx  # Tarjeta de producto
│   └── ...
├── lib/                   # Utilidades y stores
│   ├── db.ts             # Cliente Prisma
│   ├── cart-store.ts     # Estado del carrito
│   ├── auth-store.ts     # Estado de autenticacion admin
│   ├── user-store.ts     # Estado del usuario cliente
│   ├── reservation-store.ts # Estado de reservas
│   ├── pos-store.ts      # Estado del POS
│   ├── kds-store.ts      # Estado de cocina (KDS)
│   ├── i18n-store.ts     # Internacionalizacion
│   ├── translations.ts   # Traducciones
│   ├── recommendations.ts # Sistema de recomendaciones
│   ├── abandoned-cart-store.ts # Carritos abandonados
│   └── utils.ts          # Utilidades generales
├── prisma/                # Prisma ORM
│   ├── schema.prisma     # Schema de base de datos
│   ├── seed.ts           # Script de seed
│   ├── migrations/       # Migraciones
│   └── dev.db            # Base de datos SQLite
├── hooks/                 # Custom hooks
│   ├── use-mobile.ts     # Deteccion de movil
│   └── use-toast.ts      # Sistema de notificaciones
└── public/               # Assets estaticos (imagenes)
```

## Rutas Principales

| Ruta | Descripcion |
|------|-------------|
| `/` | Pagina principal con carousel y productos destacados |
| `/menu` | Menu completo del restaurante |
| `/bebidas` | Carta de bebidas (sin alcohol, alcoholicas, cafeteria) |
| `/ordenar` | Selector: consumir en local vs delivery |
| `/mesa/[code]` | Interfaz cliente para consumo en mesa |
| `/reservas` | Sistema de reservas de mesas |
| `/carrito` | Carrito de compras |
| `/checkout` | Proceso de checkout (delivery) |
| `/login` | Inicio de sesion clientes |
| `/register` | Registro de usuarios |
| `/account` | Perfil del usuario |

### Locales

| Ruta | Descripcion |
|------|-------------|
| `/locales/la-playa` | Local La Playa (ambiente tropical) |
| `/locales/sport-bar` | Sport Bar (deportes y casual) |
| `/locales/salon-eventos` | Salon de Eventos (corporativo) |

### Panel de Administracion

| Ruta | Descripcion | Roles |
|------|-------------|-------|
| `/admin/login` | Login de administrador | Publico |
| `/admin/dashboard` | Dashboard principal | Todos |
| `/admin/pos` | Punto de venta para meseros | Admin, Employee |
| `/admin/cocina` | Pantalla de cocina (KDS) | Admin, Employee |
| `/admin/mesas` | Gestion de mesas y sesiones | Admin, Employee |
| `/admin/productos` | Gestion de productos | Admin |
| `/admin/caja` | Caja registradora | Admin, Employee |
| `/admin/analytics` | Estadisticas y reportes | Admin, Manager |

## Sistema de Pedidos

### Dos Flujos de Compra

1. **Consumo en Local (Mesa)**
   - El mesero abre una cuenta de mesa desde `/admin/mesas`
   - Se genera un codigo unico de 6 caracteres (ej: `TGFEBJ`)
   - El cliente accede a `/ordenar` e ingresa su codigo
   - Ve su cuenta en `/mesa/[code]` y puede hacer multiples pedidos
   - Todos los pedidos se acumulan en una sola cuenta
   - Paga al final cuando solicita la cuenta

2. **Delivery / Para Llevar**
   - El cliente navega el menu y agrega productos al carrito
   - Va a `/checkout` para completar datos de entrega
   - Paga inmediatamente al confirmar el pedido

### APIs de Sesiones de Mesa

| Endpoint | Metodo | Descripcion |
|----------|--------|-------------|
| `/api/table-sessions` | GET | Listar sesiones activas o buscar por codigo |
| `/api/table-sessions` | POST | Crear nueva sesion de mesa |
| `/api/table-sessions` | PATCH | Actualizar sesion (pedir cuenta, pagar, cancelar) |
| `/api/table-sessions/orders` | POST | Agregar pedido a una sesion |

## Stores (Zustand)

Los stores de Zustand manejan estado en cliente. Para persistir en base de datos, usar el cliente Prisma en `lib/db.ts`:

```typescript
import { prisma } from "@/lib/db"

// Ejemplo: obtener productos
const products = await prisma.product.findMany({
  include: { category: true }
})
```

- **cart-store**: Manejo del carrito de compras
- **auth-store**: Autenticacion de staff (admin panel)
- **user-store**: Datos del usuario cliente (puntos, historial)
- **reservation-store**: Sistema de reservas
- **pos-store**: Punto de venta (pedidos, mesas)
- **kds-store**: Kitchen Display System
- **i18n-store**: Idioma seleccionado
- **abandoned-cart-store**: Tracking de carritos abandonados

## Caracteristicas

- Sistema de puntos de fidelidad
- Carrito de compras persistente
- Reservas de mesas con calendario
- **Sistema de cuentas de mesa** (consumo en local)
- Panel POS para meseros
- Kitchen Display System (KDS)
- Gestion de productos con categorias
- Sistema de caja con transacciones
- Soporte multiidioma (ES, EN, ZH, AR)
- Diseno responsive
- Tema claro/oscuro
- Base de datos SQLite con Prisma
- Autenticacion por roles (Admin, Manager, Employee)

## Categorias de Menu

| Categoria | Slug | Tipo |
|-----------|------|------|
| Entrantes | entrantes | Comida |
| Principales | principales | Comida |
| Postres | postres | Comida |
| Bebidas Sin Alcohol | bebidas-no-alcoholicas | Bebidas |
| Bebidas Alcoholicas | bebidas-alcoholicas | Bebidas/Cocteles |
| Cafeteria | cafeteria | Bebidas |

## Notas de Desarrollo

- **Entorno**: Desarrollo local (no produccion)
- El proyecto usa el App Router de Next.js (no Pages Router)
- Los componentes UI estan basados en shadcn/ui
- El estado global se maneja con Zustand (cliente) + Prisma (servidor)
- Las imagenes estan en `/public/`
- **Prisma 7** requiere driver adapter (better-sqlite3 para SQLite)
- Base de datos SQLite local en `prisma/dev.db`
- Passwords en texto plano (solo para desarrollo)
- Despues de modificar `schema.prisma`, ejecutar `npx prisma generate`

## Flujo de Trabajo Tipico

### Abrir Mesa (Admin)
1. Login en `/admin/login` con credenciales de staff
2. Ir a `/admin/mesas`
3. Click en mesa disponible
4. Ingresar nombre del cliente y numero de comensales
5. Se genera codigo de sesion automaticamente

### Ordenar desde Mesa (Cliente)
1. Ir a `/ordenar`
2. Seleccionar "Estoy en el Local"
3. Ingresar codigo de mesa
4. Navegar menu y agregar productos
5. Enviar pedido a cocina
6. Repetir segun necesidad
7. Solicitar cuenta cuando termine

### Ver Pedidos en Cocina (Staff)
1. Login en `/admin/login`
2. Ir a `/admin/cocina`
3. Ver pedidos nuevos, en preparacion y listos
4. Actualizar estado de cada pedido
