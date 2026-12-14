# Análisis del backend de PetCare · antes de la reingeniería

Generado con `npm run analisis` el 2026-12-13.

## Resumen

Las métricas del resumen excluyen `seed.js`, que solo carga datos de prueba.

| Métrica | Valor |
|---|---|
| Módulos en src/ | 13 |
| Líneas de código (sin vacías ni comentarios) | 992 |
| Endpoints | 31 |
| Funciones | 85 |
| Complejidad ciclomática máxima de una función | 21 |
| Complejidad máxima de un manejador de endpoint | 23 |
| Complejidad promedio por manejador | 5.1 |
| Manejadores con complejidad > 10 | 6 |
| Funciones con complejidad > 10 | 3 |
| Líneas de código en routes/ | 754 |
| Llamadas a query() en routes/ | 57 |
| Sentencias SQL escritas en routes/ | 53 |
| Dependencias de una ruta a otra ruta | 2 |
| Sentencias SQL repetidas | 4 |

## Módulos

| Módulo | Capa | LOC | Funciones | CC total | CC máx. | query() | SQL |
|---|---|--:|--:|--:|--:|--:|--:|
| app.js | base | 22 | 2 | 2 | 1 | 1 | 1 |
| config.js | base | 9 | 0 | 0 | 0 | 0 | 0 |
| db.js | base | 37 | 6 | 11 | 4 | 6 | 1 |
| index.js | base | 12 | 1 | 1 | 1 | 0 | 0 |
| middleware.js | base | 45 | 4 | 14 | 6 | 1 | 1 |
| routes/auth.js | routes | 91 | 5 | 32 | 21 | 6 | 6 |
| routes/bookings.js | routes | 139 | 5 | 36 | 16 | 9 | 8 |
| routes/clinic.js | routes | 234 | 14 | 47 | 8 | 20 | 17 |
| routes/my.js | routes | 139 | 14 | 48 | 10 | 11 | 11 |
| routes/pets.js | routes | 74 | 6 | 27 | 16 | 6 | 6 |
| routes/providers.js | routes | 77 | 4 | 14 | 8 | 5 | 5 |
| seed.js (fuera del alcance) | base | 311 | 18 | 51 | 21 | 10 | 10 |
| slots.js | base | 53 | 5 | 18 | 7 | 4 | 4 |
| utils.js | base | 60 | 19 | 23 | 2 | 0 | 0 |

## Endpoints

| Método | Ruta | Archivo | Líneas | CC | query() |
|---|---|---|--:|--:|--:|
| POST | /api/auth/register | routes/auth.js:22 | 63 | 23 | 4 |
| POST | /api/auth/login | routes/auth.js:86 | 12 | 6 | 1 |
| GET | /api/auth/me | routes/auth.js:99 | 3 | 1 | 0 |
| GET | /api/bookings | routes/bookings.js:42 | 19 | 7 | 1 |
| POST | /api/bookings | routes/bookings.js:62 | 50 | 11 | 4 |
| PATCH | /api/bookings/:id/status | routes/bookings.js:113 | 45 | 16 | 3 |
| GET | /api/clinic/pets | routes/clinic.js:42 | 10 | 1 | 1 |
| POST | /api/clinic/pets | routes/clinic.js:63 | 9 | 1 | 1 |
| PUT | /api/clinic/pets/:id | routes/clinic.js:73 | 12 | 2 | 1 |
| GET | /api/clinic/staff | routes/clinic.js:95 | 7 | 1 | 1 |
| POST | /api/clinic/staff | routes/clinic.js:112 | 9 | 1 | 2 |
| PUT | /api/clinic/staff/:id | routes/clinic.js:122 | 11 | 2 | 2 |
| DELETE | /api/clinic/staff/:id | routes/clinic.js:134 | 7 | 2 | 1 |
| POST | /api/clinic/bookings | routes/clinic.js:142 | 54 | 13 | 5 |
| POST | /api/clinic/urgent | routes/clinic.js:197 | 60 | 15 | 5 |
| GET | /api/my/provider | routes/my.js:12 | 8 | 1 | 1 |
| PUT | /api/my/provider | routes/my.js:21 | 25 | 8 | 1 |
| GET | /api/my/services | routes/my.js:69 | 7 | 1 | 1 |
| POST | /api/my/services | routes/my.js:77 | 9 | 1 | 1 |
| PUT | /api/my/services/:id | routes/my.js:87 | 10 | 2 | 1 |
| DELETE | /api/my/services/:id | routes/my.js:98 | 9 | 3 | 3 |
| GET | /api/my/availability | routes/my.js:108 | 8 | 1 | 1 |
| PUT | /api/my/availability | routes/my.js:117 | 35 | 16 | 2 |
| GET | /api/pets | routes/pets.js:34 | 4 | 1 | 1 |
| POST | /api/pets | routes/pets.js:39 | 9 | 1 | 1 |
| PUT | /api/pets/:id | routes/pets.js:49 | 10 | 2 | 1 |
| DELETE | /api/pets/:id | routes/pets.js:60 | 22 | 4 | 3 |
| GET | /api/providers/meta | routes/providers.js:10 | 3 | 1 | 0 |
| GET | /api/providers | routes/providers.js:14 | 32 | 8 | 1 |
| GET | /api/providers/:id | routes/providers.js:47 | 25 | 2 | 3 |
| GET | /api/providers/:id/slots | routes/providers.js:73 | 13 | 3 | 1 |

## Dependencias entre módulos

```mermaid
flowchart LR
  app_js["app.js"]
  config_js["config.js"]
  db_js["db.js"]
  index_js["index.js"]
  middleware_js["middleware.js"]
  routes_auth_js["routes/auth.js"]
  routes_bookings_js["routes/bookings.js"]
  routes_clinic_js["routes/clinic.js"]
  routes_my_js["routes/my.js"]
  routes_pets_js["routes/pets.js"]
  routes_providers_js["routes/providers.js"]
  seed_js["seed.js"]
  slots_js["slots.js"]
  utils_js["utils.js"]
  app_js --> config_js
  app_js --> db_js
  app_js --> middleware_js
  app_js --> routes_auth_js
  app_js --> routes_pets_js
  app_js --> routes_providers_js
  app_js --> routes_my_js
  app_js --> routes_bookings_js
  app_js --> routes_clinic_js
  db_js --> config_js
  index_js --> config_js
  index_js --> app_js
  index_js --> db_js
  index_js --> seed_js
  middleware_js --> config_js
  middleware_js --> db_js
  middleware_js --> utils_js
  routes_auth_js --> db_js
  routes_auth_js --> middleware_js
  routes_auth_js --> utils_js
  routes_bookings_js --> db_js
  routes_bookings_js --> middleware_js
  routes_bookings_js --> slots_js
  routes_bookings_js --> utils_js
  routes_clinic_js --> db_js
  routes_clinic_js --> middleware_js
  routes_clinic_js --> slots_js
  routes_clinic_js --> utils_js
  routes_clinic_js --> routes_bookings_js
  routes_clinic_js --> routes_pets_js
  routes_my_js --> db_js
  routes_my_js --> middleware_js
  routes_my_js --> utils_js
  routes_pets_js --> db_js
  routes_pets_js --> middleware_js
  routes_pets_js --> utils_js
  routes_providers_js --> db_js
  routes_providers_js --> slots_js
  routes_providers_js --> utils_js
  seed_js --> db_js
  seed_js --> utils_js
  slots_js --> utils_js
  utils_js --> config_js
  linkStyle 28 stroke:#C0392B,stroke-width:3px
  linkStyle 29 stroke:#C0392B,stroke-width:3px
```

Dependencias de una ruta a otra (en rojo): routes/clinic.js → routes/bookings.js, routes/clinic.js → routes/pets.js.

## SQL repetido

- `SELECT 1` → app.js:20, db.js:32
- `SELECT id FROM providers WHERE id = $1 FOR UPDATE` → routes/bookings.js:95, routes/clinic.js:180, routes/clinic.js:225
- `SELECT 1 FROM staff WHERE id = $1 AND provider_id = $2` → routes/bookings.js:145, routes/clinic.js:176
- `SELECT weekday, to_char(start_time, 'HH24:MI') AS "startTime", to_char(end_time, 'HH24:MI'…` → routes/my.js:110, routes/providers.js:65

## Funciones con mayor complejidad

| Función | Archivo | CC | Líneas |
|---|---|--:|--:|
| manejador POST /register | routes/auth.js:22 | 21 | 63 |
| manejador PATCH /:id/status | routes/bookings.js:113 | 16 | 45 |
| parsePet | routes/pets.js:13 | 16 | 20 |
| parseService | routes/my.js:49 | 10 | 19 |
| manejador POST /urgent | routes/clinic.js:197 | 8 | 60 |
| (anónima) | routes/clinic.js:215 | 8 | 39 |
| manejador PUT /provider | routes/my.js:21 | 8 | 25 |
| manejador PUT /availability | routes/my.js:117 | 8 | 35 |
| manejador GET / | routes/providers.js:14 | 8 | 32 |
| manejador GET / | routes/bookings.js:42 | 7 | 19 |
| manejador POST / | routes/bookings.js:62 | 7 | 50 |
| manejador POST /bookings | routes/clinic.js:142 | 7 | 54 |
