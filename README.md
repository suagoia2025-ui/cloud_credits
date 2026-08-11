# Cloud Credits Hub

**Panel central para gestionar créditos cloud, costos y postura de seguridad en un solo lugar.**

Multi-cloud · FinOps · Ciberseguridad · Next.js 14

---

## El problema

Startups y equipos pequeños suelen operar en varias plataformas cloud a la vez. Sin visibilidad centralizada:

- Los créditos se agotan sin aviso
- El consumo real no se cruza con el presupuesto
- Los labs de seguridad comparten cuentas con producción
- Los programas oficiales de créditos (AWS Activate, GCP trials, etc.) se pierden en documentación dispersa

**Cloud Credits Hub** consolida saldos, alertas, programas legales y checklist de seguridad en un dashboard diseñado para uso diario.

---

## Qué incluye (v1)


| Módulo                      | Descripción                                                             |
| --------------------------- | ----------------------------------------------------------------------- |
| **Dashboard**               | KPIs de créditos, consumo estimado, runway y proyectos activos          |
| **Créditos por proveedor**  | Saldos, % consumido, umbrales de alerta y fechas de expiración          |
| **Alertas inteligentes**    | Críticas, warnings e info según consumo y vencimientos                  |
| **Postura de seguridad**    | Score + checklist priorizado (IAM, secrets, network, billing)           |
| **Directorio de programas** | Catálogo filtrable de créditos oficiales por proveedor                  |
| **Tema día / noche**        | UI Liquid Glass con persistencia local, optimizada para sesiones largas |


### Proveedores soportados

GCP · AWS · Vercel · Railway · Supabase

### En roadmap

- Integración con APIs de billing en tiempo real (fase 3 — AWS Cost Explorer en progreso)

### Entregado recientemente

- Motor de decisión de deploy (`/deploy`)
- Tracker de retos legales (`/challenges`)

Ver [docs/deploy.md](docs/deploy.md) para desplegar en **Vercel + Supabase + Railway** (`backend/railway.toml`, `run_prod.sh`).

---

## Vista previa

![Dashboard — modo oscuro, KPIs, créditos por proveedor, postura de seguridad y alertas](docs/images/dashboard-dark.png)

*Dashboard conectado a FastAPI + PostgreSQL vía `NEXT_PUBLIC_API_URL`.*

---

## Stack técnico


| Capa             | Tecnología                                  |
| ---------------- | ------------------------------------------- |
| Frontend         | Next.js 14 App Router, React 18, TypeScript |
| Backend          | FastAPI 0.115, Python 3.12, SQLAlchemy 2  |
| Base de datos    | PostgreSQL 16 (Docker / Supabase-compatible) |
| Estilos          | Tailwind CSS, tokens CSS Liquid Glass       |
| Tema             | `next-themes` (light / dark sin flash)      |
| Iconos           | Lucide React                                |
| Spec-driven      | OpenSpec (SDD)                              |
| Infra local      | Docker Compose (postgres + api)             |


### Prácticas de ingeniería

- **OpenSpec SDD** — specs, diseño y tasks antes del código (`openspec/changes/`)
- **Tipos como contrato** — `types/cloud.ts` listo para API y base de datos
- **Lógica de dominio pura** — cálculos de runway, alertas y score en `lib/utils/credits.ts`
- **Headers de seguridad** — CSP, HSTS, X-Frame-Options, Referrer-Policy en `next.config.mjs`
- **Arquitectura por capas** — preparada para communication → domain → data

---

## Inicio rápido

### Requisitos

- Node.js 20+
- npm 10+
- Docker Desktop (para backend + PostgreSQL)

### Instalación

```bash
git clone https://github.com/suagoia2025-ui/cloud_credits
cd aws_credits
npm install
cp .env.example .env.local
cp backend/.env.example backend/.env
```

### Stack completo (frontend + API + DB)

```bash
docker compose up --build -d   # API target development: migrate + seed
npm run dev                    # Frontend :3000
```

Abre [http://localhost:3000](http://localhost:3000)

Verifica la API:

```bash
curl http://localhost:8000/health
# → {"status":"ok"}
```

### Solo frontend (mock, sin Docker)

```bash
# Deja NEXT_PUBLIC_API_URL vacío en .env.local
npm run dev
```

### Scripts

```bash
npm run dev      # desarrollo (con file polling para macOS)
npm run build    # build de producción
npm run start    # servidor de producción
npm run lint     # ESLint
```

### Tests de integración (backend)

```bash
docker compose up -d db api
docker compose exec api python -m pytest tests -v
```

### Build de producción

```bash
npm run build && npm run start
```

---

## Estructura del proyecto

```
app/               # Next.js App Router
backend/           # FastAPI — /health, /api/v1/dashboard, /api/v1/programs
lib/
  api/             # Cliente HTTP con fallback a mock
  data/            # Mock data (fallback offline)
  utils/           # Lógica de créditos
types/             # Contratos TypeScript ↔ API
openspec/          # Specs SDD (living specs + changes)
docs/images/       # Capturas del producto
docker-compose.yml # PostgreSQL + API local
```

---

## Arquitectura de datos

El modelo cubre cuentas de crédito, proyectos, programas oficiales, checks de seguridad y alertas del dashboard. Los datos persisten en PostgreSQL; el frontend consume la API con fallback a mock si la API no está disponible.

```typescript
// Ejemplo: umbrales y proyección de agotamiento
usagePercent(account)   // % consumido del pool total
alertLevel(account)     // ok | warning | critical
computeSummary(...)     // runway en días según burn rate
buildAlerts(...)        // alertas por consumo, expiración y contexto
securityScore(checks)   // score 0–100 + pendientes priorizados
```

---

## OpenSpec

Este proyecto sigue **Spec-Driven Development** con [OpenSpec](https://github.com/Fission-AI/OpenSpec):

```bash
openspec list --specs                     # living specs (incl. auth-jwt, credit-crud, rls-policies)
openspec validate --specs                 # validar todas las specs
```

Documentación en `openspec/changes/` y `openspec/specs/`.

---

## Autor

**Ricardo Suárez** — [suago.dev](https://suago.dev)

Full-stack engineer · FinOps · Multi-cloud · Spec-driven development

---

## Licencia

Privado — consultar autor para uso comercial.