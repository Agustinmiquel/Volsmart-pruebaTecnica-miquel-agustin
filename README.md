<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

# Sistema ABAC-lite Backend

Prueba técnica para **Volsmart** - Sistema de autorización basado en atributos (ABAC-lite) desarrollado con NestJS, JWT, PostgreSQL y Docker.

## 📋 Funcionalidades

- ✅ **Autenticación JWT** con bcrypt para hash de contraseñas
- ✅ **Autorización ABAC** con roles (ADMIN, USER)
- ✅ **Control de acceso a recursos** propios vs. de otros usuarios  
- ✅ **Guards personalizados** (JWT, Roles, Ownership)
- ✅ **Seeding automático** de usuarios y notificaciones
- ✅ **Dockerización completa** para fácil despliegue
- ✅ **Base de datos PostgreSQL** con Prisma ORM

## Instalación y Ejecución

### 1️⃣ Levantar el sistema con Docker

```bash
# Clonar el repositorio
git clone <url-del-repositorio>
cd backend-abac-lite

# Levantar los contenedores (PostgreSQL + Backend)
docker-compose up -d --build

# Verificar que los contenedores estén ejecutándose
docker-compose ps
```

### 2️⃣ Verificar el funcionamiento

```bash
# Ver logs del backend
docker-compose logs backend

# Ver logs de la base de datos
docker-compose logs db

# La aplicación estará disponible en: http://localhost:3000
# PostgreSQL estará disponible en: localhost:5432
```

### 3️⃣ Datos de prueba (Seeding automático)

El sistema crea automáticamente usuarios y notificaciones de prueba al iniciar:

**Usuarios creados:**
- **admin@example.com** / password: `password1` (role: ADMIN)
- **user2@example.com** / password: `password2` (role: USER)
- **user3@example.com** / password: `password3` (role: USER)

**Notificaciones creadas:**
- **ID 1:** "New message" - Salary: $10 (Usuario: admin@example.com)
- **ID 2:** "Job alert" - Salary: $30 (Usuario: user2@example.com)
- **ID 3:** "Profile complete" - Salary: $25 (Usuario: user3@example.com)
- **ID 4:** "Task Assigned" - Salary: $25,000 (Usuario: admin@example.com)

## Autenticación y Autorización

### Generar Token de Acceso

```bash
# Login como Admin
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password1"
  }'

# Login como User 2
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user2@example.com",
    "password": "password2"
  }'

# Login como User 3
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user3@example.com",
    "password": "password3"
  }'
```

**Respuesta exitosa:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

## 📚 API Endpoints Disponibles

### 🔐 Autenticación (Público)

#### `POST /auth/login` - Login de usuario
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "password1"}'
```

### 📢 Notificaciones (Protegido con JWT)

#### `GET /notifications/admin/all` - Ver todas las notificaciones (Solo ADMIN)
```bash
curl -X GET http://localhost:3000/notifications/admin/all \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### `GET /notifications/my-notifications` - Ver mis notificaciones
```bash
curl -X GET http://localhost:3000/notifications/my-notifications \
  -H "Authorization: Bearer USER_TOKEN"
```

#### `GET /notifications/:id` - Ver notificación específica (Control de ownership)
```bash
# ✅ User puede ver su propia notificación
curl -X GET http://localhost:3000/notifications/2 \
  -H "Authorization: Bearer USER2_TOKEN"

# ❌ User NO puede ver notificación de otro usuario
curl -X GET http://localhost:3000/notifications/1 \
  -H "Authorization: Bearer USER2_TOKEN"

# ✅ Admin puede ver cualquier notificación  
curl -X GET http://localhost:3000/notifications/2 \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## 🎯 Ejemplos de Testing por Escenarios

### 1️⃣ Acceso Sin Autorización

```bash
# ❌ Sin token - 401 Unauthorized
curl -X GET http://localhost:3000/notifications/my-notifications

# ❌ Token inválido - 401 Unauthorized
curl -X GET http://localhost:3000/notifications/my-notifications \
  -H "Authorization: Bearer invalid_token"
```

### 2️⃣ Control de Roles (RBAC)

```bash
# ✅ Admin puede acceder a endpoint administrativo
curl -X GET http://localhost:3000/notifications/admin/all \
  -H "Authorization: Bearer ADMIN_TOKEN"
# Respuesta: 200 OK + todas las notificaciones

# ❌ User NO puede acceder a endpoint administrativo
curl -X GET http://localhost:3000/notifications/admin/all \
  -H "Authorization: Bearer USER_TOKEN"
# Respuesta: 403 Forbidden
```

### 3️⃣ Control de Ownership de Recursos

```bash
# ✅ User2 accede a su notificación (ID: 2)
curl -X GET http://localhost:3000/notifications/2 \
  -H "Authorization: Bearer USER2_TOKEN"
# Respuesta: 200 OK + notificación del user2

# ❌ User2 intenta ver notificación de User3 (ID: 3)
curl -X GET http://localhost:3000/notifications/3 \
  -H "Authorization: Bearer USER2_TOKEN"
# Respuesta: 403 Forbidden

# ✅ User accede a sus propias notificaciones
curl -X GET http://localhost:3000/notifications/my-notifications \
  -H "Authorization: Bearer USER2_TOKEN"
# Respuesta: 200 OK + solo notificaciones del user2
```

## 🧪 Ejemplos con Postman

### Colección Postman

**1. Crear nueva colección:** "ABAC Backend Tests"

**2. Variables de entorno:**
- `baseUrl`: `http://localhost:3000`
- `adminToken`: `{{access_token}}` (se actualiza automáticamente)
- `userToken`: `{{access_token}}` (se actualiza automáticamente)

**3. Requests de ejemplo:**

#### Login Admin
```
POST {{baseUrl}}/auth/login
Body (JSON):
{
  "email": "admin@example.com",
  "password": "password1"
}

Tests (JavaScript):
pm.test("Login successful", function () {
    pm.response.to.have.status(200);
    const response = pm.response.json();
    pm.environment.set("adminToken", response.access_token);
});
```

#### Get All Notifications (Admin)
```
GET {{baseUrl}}/notifications/admin/all
Headers:
Authorization: Bearer {{adminToken}}

Tests:
pm.test("Admin can access all notifications", function () {
    pm.response.to.have.status(200);
    pm.expect(pm.response.json()).to.be.an('array');
});
```

#### Get My Notifications (User)
```
GET {{baseUrl}}/notifications/my-notifications
Headers:
Authorization: Bearer {{userToken}}

Tests:
pm.test("User can access own notifications", function () {
    pm.response.to.have.status(200);
    pm.expect(pm.response.json()).to.be.an('array');
});
```

## 🔍 Casos de Prueba por Escenarios

### Escenario 1: Acceso No Autorizado
```bash
# Sin token
curl -X GET http://localhost:3000/notifications/my-notifications
# Esperado: 401 Unauthorized

# Token inválido  
curl -X GET http://localhost:3000/notifications/my-notifications \
  -H "Authorization: Bearer invalid_token"
# Esperado: 401 Unauthorized
```

### Escenario 2: Acceso Autorizado por Role
```bash
# ✅ Admin puede acceder a endpoint administrativo
curl -X GET http://localhost:3000/notifications/admin/all \
  -H "Authorization: Bearer ADMIN_TOKEN"
# Respuesta: 200 OK + todas las notificaciones

# ❌ User NO puede acceder a endpoint administrativo
curl -X GET http://localhost:3000/notifications/admin/all \
  -H "Authorization: Bearer USER_TOKEN"
# Respuesta: 403 Forbidden
```

### Escenario 3: Ownership de Recursos
```bash
# User1 ve su notificación (ID 1)
curl -X GET http://localhost:3000/notifications/1 \
  -H "Authorization: Bearer USER1_TOKEN"
# Esperado: 200 OK + notificación

# User1 intenta ver notificación de User2 (ID 3)
curl -X GET http://localhost:3000/notifications/3 \
  -H "Authorization: Bearer USER1_TOKEN"
# Esperado: 403 Forbidden o 404 Not Found
```

## 🐳 Configuración Docker

### docker-compose.yml
- **Backend:** Puerto 3000, volumen para desarrollo en tiempo real
- **PostgreSQL:** Puerto 5432, datos persistentes
- **Variables de entorno:** DATABASE_URL y JWT_SECRET configuradas

### Dockerfile
- **Base:** Node.js 18 Alpine (optimizado para producción)
- **Proceso:** npm install → build → exposición puerto 3000
- **Comando:** Ejecuta la aplicación compilada

### Comandos Docker Útiles

```bash
# Ver logs en tiempo real
docker-compose logs -f backend
docker-compose logs -f db

# Reiniciar solo el backend
docker-compose restart backend

# Reconstruir y reiniciar todo (si hay cambios en Dockerfile)
docker-compose down
docker-compose up -d --build

# Acceder al contenedor de base de datos
docker exec -it backend-abac-lite-db-1 psql -U user -d abac_lite

# Ver tablas en PostgreSQL
docker exec -it backend-abac-lite-db-1 psql -U user -d abac_lite -c "\dt"

# Ver datos de usuarios
docker exec -it backend-abac-lite-db-1 psql -U user -d abac_lite -c "SELECT * FROM \"User\";"

# Ver datos de notificaciones  
docker exec -it backend-abac-lite-db-1 psql -U user -d abac_lite -c "SELECT * FROM \"Notification\";"
```

## 🛠️ Desarrollo Local

### Ejecutar sin Docker (Opcional)

```bash
# Instalar dependencias
npm install

# Generar cliente de Prisma
npx prisma generate

# Ejecutar migraciones
npx prisma migrate dev --name init

# Iniciar en modo desarrollo
npm run start:dev

# La aplicación estará en http://localhost:3000
```

### Variables de Entorno

Crear archivo `.env` en la raíz del proyecto:

```env
# Database
DATABASE_URL="postgresql://user:root@localhost:5432/abac_lite?schema=public"

# JWT
JWT_SECRET="claveaccesso"

# Node Environment  
NODE_ENV="development"
```

## 📚 API Documentation

### Endpoints Disponibles

#### 🔐 Autenticación
- `POST /auth/login` - Login de usuario


#### 📢 Notificaciones (Requieren JWT)
- `GET /notifications/admin/all` - Ver todas las notificaciones (Solo ADMIN)
- `GET /notifications/my-notifications` - Ver mis propias notificaciones y mas datos
- `GET /notifications/:id` - Obtener notificación específica (con ownership)

## 📊 Estructura de Datos del Sistema

### Usuarios Automáticos (Seeding)
```json
[
  {
    "id": 1,
    "email": "admin@example.com",
    "role": "ADMIN",
    "password": "password1"
  },
  {
    "id": 2, 
    "email": "user2@example.com",
    "role": "USER",
    "password": "password2"
  },
  {
    "id": 3,
    "email": "user3@example.com", 
    "role": "USER",
    "password": "password3"
  }
]
```

### Notificaciones Automáticas (Seeding)
```json
[
  {
    "id": 1,
    "name": "New message",
    "description": "Sistema actualizado", 
    "salary": 10,
    "userId": 1 // admin@example.com
  },
  {
    "id": 2,
    "name": "Job alert",
    "description": "Nueva tarea asignada",
    "salary": 30, 
    "userId": 2 // user2@example.com
  },
  {
    "id": 3,
    "name": "Profile complete",
    "description": "Perfil creado exitosamente",
    "salary": 25,
    "userId": 3 // user3@example.com
  },
  {
    "id": 4,
    "name": "Task Assigned", 
    "description": "Nueva tarea asignada",
    "salary": 25000,
    "userId": 1 // admin@example.com
  }
]
```

### Respuestas de la API

#### Login Response
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

#### Notification Response
```json
{
  "id": 1,
  "name": "New message",
  "description": "Sistema actualizado",
  "salary": 10,
  "userId": 1,
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

```bash
# Ejecutar migraciones
npx prisma migrate dev --name init

# Regenerar cliente Prisma
npx prisma generate
```

# Regenerar cliente y reconstruir
npx prisma generate
docker-compose down
docker-compose up -d --build
```

### Problema: Error de conexión a PostgreSQL

```bash
# Verificar contenedores
docker-compose ps

# Ver logs de la base de datos
docker-compose logs db

# Reiniciar base de datos
docker-compose restart db
```

## 🏗️ Arquitectura del Sistema

```
├── src/
│   ├── auth/              # Módulo de autenticación
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── jwt.strategy.ts
|   |   ├── login.dto.ts
│   │   ├── decorators/
│   │   │   ├── roles.decorator.ts
│   │   │   └── public.decorator.ts
│   │   └── guards/
│   │       ├── jwt-auth.guard.ts
│   │       ├── roles.guard.ts
│   │       └── ownership.guard.ts
│   ├── notifications/     # Módulo de notificaciones
│   │   ├── notification.controller.ts
│   │   └── notification.service.ts
│   ├── prisma/            # Servicio de base de datos
│   │   ├── prisma.service.ts
│   │   └── seeders/
│   │       ├── users.seeder.ts
│   │       └── notification.seeder.ts
│   └── main.ts            # Punto de entrada
├── prisma/
│   ├── schema.prisma      # Schema de base de datos
│   └── migrations/        # Migraciones SQL
├── docker-compose.yml     # Configuración Docker
├── Dockerfile            # Imagen de contenedor
└── README.md             # Esta documentación
```

## Casos de Uso Implementados

### 1. Autenticación JWT
- ✅ Login con email/password
- ✅ Generación de tokens JWT
- ✅ Validación de tokens en requests

### 2. Autorización 
- ✅ Roles: admin, user
- ✅ Guards por roles
- ✅ Control de acceso a endpoints

### 3. Autorización ABAC  
- ✅ Control de propiedad de recursos
- ✅ Filtros por atributos (salario)
- ✅ Políticas de acceso dinámicas

### 4. Seeding y Base de Datos
- ✅ Migraciones automáticas
- ✅ Datos de prueba automáticos
- ✅ Relaciones entre entidades

