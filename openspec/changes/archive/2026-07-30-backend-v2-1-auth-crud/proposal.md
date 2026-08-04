## Why

Fases v1 y v2 entregaron UI y API de lectura con datos en PostgreSQL, pero sin autenticación ni capacidad de editar créditos. Para uso real necesitamos usuarios identificados, aislamiento de datos (RLS) y CRUD de cuentas de crédito y proyectos.

## What Changes

- Añadir **Supabase Auth / JWT** en FastAPI y middleware de sesión en Next.js
- Habilitar **RLS** en PostgreSQL por `user_id` / `workspace_id`
- Exponer **endpoints de escritura** para credit accounts, projects y security checks
- Formularios en frontend para entrada manual de créditos
- Preparar despliegue Railway (API) + Vercel (frontend)

## Capabilities

### New Capabilities

- `auth-jwt`: Validación JWT, login/logout, protección de rutas API
- `rls-policies`: Row-Level Security en tablas user-facing
- `credit-crud`: POST/PATCH/DELETE credit accounts y projects

### Modified Capabilities

- `backend-api`: Endpoints protegidos con auth; dashboard scoped por usuario
- `credit-tracking`: Persistencia editable por el usuario autenticado
- `frontend-api-integration`: Token en requests; formularios de edición

## Impact

- `backend/` — auth deps, write routers, migrations RLS
- `app/` — login UI, protected routes, forms
- Supabase project o PostgreSQL con policies
- **Fuera de alcance**: billing APIs, deploy advisor, challenge tracker
