# 🧪 Guía Completa de Testing - ABAC Backend

## 📋 Casos de Prueba Detallados

### 🔐 1. Testing de Autenticación

#### ✅ Login Exitoso (Admin)
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "admin123"
  }'
```

**Respuesta esperada (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImVtYWlsIjoiYWRtaW5AdGVzdC5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE2OTk1MzY2MDAsImV4cCI6MTY5OTU0MDIwMH0.xyz",
  "user": {
    "id": 1,
    "email": "admin@test.com",
    "role": "admin"
  }
}
```

#### ❌ Login Fallido (Credenciales Incorrectas)
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "wrong_password"
  }'
```

**Respuesta esperada (401):**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 🚫 2. Testing de Acceso Sin Autorización

#### ❌ Acceso sin Token
```bash
curl -X GET http://localhost:3000/notifications
```

**Respuesta esperada (401):**
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

#### ❌ Token Inválido
```bash
curl -X GET http://localhost:3000/notifications \
  -H "Authorization: Bearer invalid_token_here"
```

**Respuesta esperada (401):**
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 👑 3. Testing de Roles (RBAC)

#### ✅ Admin - Acceso Total a Usuarios
```bash
# Primero hacer login como admin y guardar el token
ADMIN_TOKEN="eyJhbGciOiJIUzI1NiIs..." # Token del admin

curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Respuesta esperada (200):**
```json
[
  {
    "id": 1,
    "email": "admin@test.com",
    "role": "admin",
    "createdAt": "2025-11-09T10:30:00.000Z"
  },
  {
    "id": 2,
    "email": "manager@test.com",
    "role": "manager", 
    "createdAt": "2025-11-09T10:30:00.000Z"
  },
  {
    "id": 3,
    "email": "user1@test.com",
    "role": "user",
    "createdAt": "2025-11-09T10:30:00.000Z"
  }
]
```

#### ❌ User - Sin Acceso a Lista de Usuarios
```bash
# Login como user1
USER_TOKEN="eyJhbGciOiJIUzI1NiIs..." # Token del user1

curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer $USER_TOKEN"
```

**Respuesta esperada (403):**
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

### 🔒 4. Testing de Ownership (Control de Recursos)

#### ✅ User Ve Sus Propias Notificaciones
```bash
# User1 accede a sus notificaciones
curl -X GET http://localhost:3000/notifications \
  -H "Authorization: Bearer $USER1_TOKEN"
```

**Respuesta esperada (200) - Solo notificaciones del user1:**
```json
[
  {
    "id": 1,
    "title": "Notificación para User1",
    "message": "Esta es tu notificación personal",
    "salary": 3000,
    "userId": 3,
    "user": {
      "id": 3,
      "email": "user1@test.com",
      "role": "user"
    },
    "createdAt": "2025-11-09T10:30:00.000Z"
  }
]
```

#### ❌ User Intenta Ver Notificación de Otro User
```bash
# User1 intenta acceder a notificación específica de User2 (ID 4)
curl -X GET http://localhost:3000/notifications/4 \
  -H "Authorization: Bearer $USER1_TOKEN"
```

**Respuesta esperada (403 o 404):**
```json
{
  "statusCode": 403,
  "message": "Access denied: You can only access your own notifications",
  "error": "Forbidden"
}
```

#### ✅ Admin Ve Cualquier Notificación
```bash
# Admin puede ver notificación de cualquier usuario
curl -X GET http://localhost:3000/notifications/4 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Respuesta esperada (200):**
```json
{
  "id": 4,
  "title": "Notificación para User2",
  "message": "Esta es la notificación de user2",
  "salary": 4500,
  "userId": 4,
  "user": {
    "id": 4,
    "email": "user2@test.com", 
    "role": "user"
  },
  "createdAt": "2025-11-09T10:30:00.000Z"
}
```

### 💰 5. Testing de Filtros ABAC por Atributos

#### ✅ Admin - Filtro por Salario Mínimo
```bash
curl -X GET "http://localhost:3000/notifications?minSalary=5000" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Respuesta esperada (200) - Solo notificaciones con salary >= 5000:**
```json
[
  {
    "id": 2,
    "title": "Notificación de alto salario",
    "message": "Salario premium",
    "salary": 7500,
    "userId": 2,
    "user": {
      "id": 2,
      "email": "manager@test.com",
      "role": "manager"
    },
    "createdAt": "2025-11-09T10:30:00.000Z"
  },
  {
    "id": 5,
    "title": "Otra notificación premium",
    "message": "Salario ejecutivo",
    "salary": 12000,
    "userId": 1,
    "user": {
      "id": 1,
      "email": "admin@test.com",
      "role": "admin"
    },
    "createdAt": "2025-11-09T10:30:00.000Z"
  }
]
```

#### ✅ Manager - Filtro por Rango de Salario
```bash
curl -X GET "http://localhost:3000/notifications?minSalary=3000&maxSalary=8000" \
  -H "Authorization: Bearer $MANAGER_TOKEN"
```

**Respuesta esperada (200) - Notificaciones con 3000 <= salary <= 8000:**
```json
[
  {
    "id": 1,
    "title": "Notificación estándar",
    "message": "Salario medio",
    "salary": 4500,
    "userId": 3,
    "createdAt": "2025-11-09T10:30:00.000Z"
  },
  {
    "id": 2,
    "title": "Notificación de manager",
    "message": "Salario de management",
    "salary": 7500,
    "userId": 2,
    "createdAt": "2025-11-09T10:30:00.000Z"
  }
]
```

#### ❌ User - Sin Permisos para Filtros de Salario
```bash
curl -X GET "http://localhost:3000/notifications?minSalary=5000" \
  -H "Authorization: Bearer $USER_TOKEN"
```

**Respuesta esperada (403):**
```json
{
  "statusCode": 403,
  "message": "Forbidden: Only admin and manager can filter by salary",
  "error": "Forbidden"
}
```

## 📮 Colección Postman Completa

### Configuración de Entorno

**Variables:**
- `baseUrl`: `http://localhost:3000`
- `adminToken`: `{{adminToken}}`
- `managerToken`: `{{managerToken}}`
- `userToken`: `{{userToken}}`

### 1. Login Requests

#### Login Admin
```
POST {{baseUrl}}/auth/login
Headers:
Content-Type: application/json

Body:
{
  "email": "admin@test.com",
  "password": "admin123"
}

Tests (JavaScript):
pm.test("Admin login successful", function () {
    pm.response.to.have.status(200);
    const response = pm.response.json();
    pm.expect(response).to.have.property('access_token');
    pm.environment.set("adminToken", response.access_token);
});
```

#### Login Manager
```
POST {{baseUrl}}/auth/login
Headers:
Content-Type: application/json

Body:
{
  "email": "manager@test.com", 
  "password": "manager123"
}

Tests:
pm.test("Manager login successful", function () {
    pm.response.to.have.status(200);
    const response = pm.response.json();
    pm.environment.set("managerToken", response.access_token);
});
```

#### Login User
```
POST {{baseUrl}}/auth/login
Headers:
Content-Type: application/json

Body:
{
  "email": "user1@test.com",
  "password": "user123"
}

Tests:
pm.test("User login successful", function () {
    pm.response.to.have.status(200);
    const response = pm.response.json();
    pm.environment.set("userToken", response.access_token);
});
```

### 2. Authorization Tests

#### Admin - Get All Users
```
GET {{baseUrl}}/users
Headers:
Authorization: Bearer {{adminToken}}

Tests:
pm.test("Admin can access users", function () {
    pm.response.to.have.status(200);
    pm.expect(pm.response.json()).to.be.an('array');
});
```

#### User - Forbidden Access to Users
```
GET {{baseUrl}}/users  
Headers:
Authorization: Bearer {{userToken}}

Tests:
pm.test("User forbidden from users endpoint", function () {
    pm.response.to.have.status(403);
});
```

### 3. Ownership Tests

#### User - Get Own Notifications
```
GET {{baseUrl}}/notifications
Headers:
Authorization: Bearer {{userToken}}

Tests:
pm.test("User can access own notifications", function () {
    pm.response.to.have.status(200);
    const notifications = pm.response.json();
    pm.expect(notifications).to.be.an('array');
    // Verificar que todas las notificaciones pertenecen al user
    notifications.forEach(notification => {
        pm.expect(notification.user.email).to.include('user1@test.com');
    });
});
```

### 4. Attribute-Based Tests

#### Admin - Filter by Salary
```
GET {{baseUrl}}/notifications?minSalary=5000
Headers:
Authorization: Bearer {{adminToken}}

Tests:
pm.test("Admin can filter by salary", function () {
    pm.response.to.have.status(200);
    const notifications = pm.response.json();
    notifications.forEach(notification => {
        pm.expect(notification.salary).to.be.at.least(5000);
    });
});
```

#### User - Denied Salary Filter
```
GET {{baseUrl}}/notifications?minSalary=5000
Headers:
Authorization: Bearer {{userToken}}

Tests:
pm.test("User cannot filter by salary", function () {
    pm.response.to.have.status(403);
});
```