# Análisis del backend de PetCare · después de la reingeniería

Generado con `npm run analisis` el 2026-12-13.

## Resumen

Las métricas del resumen excluyen `seed.js`, que solo carga datos de prueba.

| Métrica | Valor |
|---|---|
| Módulos en src/ | 33 |
| Líneas de código (sin vacías ni comentarios) | 1214 |
| Endpoints | 31 |
| Funciones | 198 |
| Complejidad ciclomática máxima de una función | 10 |
| Complejidad máxima de un manejador de endpoint | 2 |
| Complejidad promedio por manejador | 1.1 |
| Manejadores con complejidad > 10 | 0 |
| Funciones con complejidad > 10 | 0 |
| Líneas de código en routes/ | 84 |
| Llamadas a query() en routes/ | 0 |
| Sentencias SQL escritas en routes/ | 0 |
| Dependencias de una ruta a otra ruta | 0 |
| Sentencias SQL repetidas | 1 |

## Módulos

| Módulo | Capa | LOC | Funciones | CC total | CC máx. | query() | SQL |
|---|---|--:|--:|--:|--:|--:|--:|
| app.js | base | 22 | 2 | 2 | 1 | 1 | 1 |
| config.js | base | 9 | 0 | 0 | 0 | 0 | 0 |
| db.js | base | 37 | 6 | 11 | 4 | 6 | 1 |
| domain/bookingRules.js | domain | 17 | 2 | 9 | 8 | 0 | 0 |
| index.js | base | 12 | 1 | 1 | 1 | 0 | 0 |
| middleware.js | base | 40 | 4 | 14 | 6 | 0 | 0 |
| repositories/availabilityRepository.js | repositories | 26 | 3 | 4 | 2 | 4 | 4 |
| repositories/bookingRepository.js | repositories | 84 | 7 | 13 | 6 | 7 | 6 |
| repositories/petRepository.js | repositories | 105 | 12 | 17 | 6 | 12 | 11 |
| repositories/providerRepository.js | repositories | 62 | 6 | 7 | 2 | 6 | 6 |
| repositories/serviceRepository.js | repositories | 75 | 11 | 11 | 1 | 11 | 11 |
| repositories/staffRepository.js | repositories | 50 | 7 | 8 | 2 | 7 | 6 |
| repositories/userRepository.js | repositories | 36 | 5 | 5 | 1 | 5 | 5 |
| routes/auth.js | routes | 8 | 3 | 5 | 2 | 0 | 0 |
| routes/bookings.js | routes | 14 | 3 | 3 | 1 | 0 | 0 |
| routes/clinic.js | routes | 22 | 11 | 11 | 1 | 0 | 0 |
| routes/my.js | routes | 17 | 10 | 10 | 1 | 0 | 0 |
| routes/pets.js | routes | 14 | 4 | 4 | 1 | 0 | 0 |
| routes/providers.js | routes | 9 | 4 | 4 | 1 | 0 | 0 |
| seed.js (fuera del alcance) | base | 311 | 18 | 51 | 21 | 10 | 10 |
| services/authService.js | services | 31 | 4 | 8 | 3 | 0 | 0 |
| services/bookingService.js | services | 96 | 9 | 32 | 9 | 0 | 0 |
| services/businessService.js | services | 27 | 10 | 14 | 3 | 0 | 0 |
| services/catalogService.js | services | 24 | 4 | 6 | 2 | 0 | 0 |
| services/clinicService.js | services | 33 | 8 | 11 | 2 | 0 | 0 |
| services/petService.js | services | 19 | 4 | 8 | 4 | 0 | 0 |
| slots.js | base | 46 | 6 | 21 | 7 | 0 | 0 |
| utils.js | base | 60 | 19 | 23 | 2 | 0 | 0 |
| validators/authValidator.js | validators | 48 | 6 | 26 | 9 | 0 | 0 |
| validators/bookingValidator.js | validators | 59 | 8 | 27 | 6 | 0 | 0 |
| validators/businessValidator.js | validators | 54 | 11 | 38 | 8 | 0 | 0 |
| validators/catalogValidator.js | validators | 17 | 3 | 9 | 5 | 0 | 0 |
| validators/petValidator.js | validators | 32 | 4 | 21 | 10 | 0 | 0 |
| validators/staffValidator.js | validators | 9 | 1 | 3 | 3 | 0 | 0 |

## Endpoints

| Método | Ruta | Archivo | Líneas | CC | query() |
|---|---|---|--:|--:|--:|
| POST | /api/auth/register | routes/auth.js:8 | 1 | 2 | 0 |
| POST | /api/auth/login | routes/auth.js:9 | 1 | 2 | 0 |
| GET | /api/auth/me | routes/auth.js:10 | 1 | 1 | 0 |
| GET | /api/bookings | routes/bookings.js:10 | 1 | 1 | 0 |
| POST | /api/bookings | routes/bookings.js:11 | 3 | 1 | 0 |
| PATCH | /api/bookings/:id/status | routes/bookings.js:14 | 3 | 1 | 0 |
| GET | /api/clinic/pets | routes/clinic.js:14 | 1 | 1 | 0 |
| POST | /api/clinic/pets | routes/clinic.js:15 | 1 | 1 | 0 |
| PUT | /api/clinic/pets/:id | routes/clinic.js:16 | 1 | 1 | 0 |
| GET | /api/clinic/staff | routes/clinic.js:18 | 1 | 1 | 0 |
| POST | /api/clinic/staff | routes/clinic.js:19 | 1 | 1 | 0 |
| PUT | /api/clinic/staff/:id | routes/clinic.js:20 | 1 | 1 | 0 |
| DELETE | /api/clinic/staff/:id | routes/clinic.js:21 | 4 | 1 | 0 |
| POST | /api/clinic/bookings | routes/clinic.js:26 | 1 | 1 | 0 |
| POST | /api/clinic/urgent | routes/clinic.js:27 | 1 | 1 | 0 |
| GET | /api/my/provider | routes/my.js:13 | 1 | 1 | 0 |
| PUT | /api/my/provider | routes/my.js:14 | 1 | 1 | 0 |
| GET | /api/my/services | routes/my.js:16 | 1 | 1 | 0 |
| POST | /api/my/services | routes/my.js:17 | 1 | 1 | 0 |
| PUT | /api/my/services/:id | routes/my.js:18 | 1 | 1 | 0 |
| DELETE | /api/my/services/:id | routes/my.js:19 | 1 | 1 | 0 |
| GET | /api/my/availability | routes/my.js:21 | 1 | 1 | 0 |
| PUT | /api/my/availability | routes/my.js:22 | 1 | 1 | 0 |
| GET | /api/pets | routes/pets.js:10 | 1 | 1 | 0 |
| POST | /api/pets | routes/pets.js:11 | 1 | 1 | 0 |
| PUT | /api/pets/:id | routes/pets.js:12 | 1 | 1 | 0 |
| DELETE | /api/pets/:id | routes/pets.js:13 | 4 | 1 | 0 |
| GET | /api/providers/meta | routes/providers.js:8 | 1 | 1 | 0 |
| GET | /api/providers | routes/providers.js:9 | 1 | 1 | 0 |
| GET | /api/providers/:id | routes/providers.js:10 | 1 | 1 | 0 |
| GET | /api/providers/:id/slots | routes/providers.js:11 | 1 | 1 | 0 |

## Dependencias entre módulos

```mermaid
flowchart LR
  app_js["app.js"]
  config_js["config.js"]
  db_js["db.js"]
  domain_bookingRules_js["domain/bookingRules.js"]
  index_js["index.js"]
  middleware_js["middleware.js"]
  repositories_availabilityRepository_js["repositories/availabilityRepository.js"]
  repositories_bookingRepository_js["repositories/bookingRepository.js"]
  repositories_petRepository_js["repositories/petRepository.js"]
  repositories_providerRepository_js["repositories/providerRepository.js"]
  repositories_serviceRepository_js["repositories/serviceRepository.js"]
  repositories_staffRepository_js["repositories/staffRepository.js"]
  repositories_userRepository_js["repositories/userRepository.js"]
  routes_auth_js["routes/auth.js"]
  routes_bookings_js["routes/bookings.js"]
  routes_clinic_js["routes/clinic.js"]
  routes_my_js["routes/my.js"]
  routes_pets_js["routes/pets.js"]
  routes_providers_js["routes/providers.js"]
  seed_js["seed.js"]
  services_authService_js["services/authService.js"]
  services_bookingService_js["services/bookingService.js"]
  services_businessService_js["services/businessService.js"]
  services_catalogService_js["services/catalogService.js"]
  services_clinicService_js["services/clinicService.js"]
  services_petService_js["services/petService.js"]
  slots_js["slots.js"]
  utils_js["utils.js"]
  validators_authValidator_js["validators/authValidator.js"]
  validators_bookingValidator_js["validators/bookingValidator.js"]
  validators_businessValidator_js["validators/businessValidator.js"]
  validators_catalogValidator_js["validators/catalogValidator.js"]
  validators_petValidator_js["validators/petValidator.js"]
  validators_staffValidator_js["validators/staffValidator.js"]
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
  domain_bookingRules_js --> utils_js
  index_js --> config_js
  index_js --> app_js
  index_js --> db_js
  index_js --> seed_js
  middleware_js --> config_js
  middleware_js --> repositories_userRepository_js
  middleware_js --> utils_js
  repositories_availabilityRepository_js --> db_js
  repositories_bookingRepository_js --> db_js
  repositories_petRepository_js --> db_js
  repositories_providerRepository_js --> db_js
  repositories_serviceRepository_js --> db_js
  repositories_staffRepository_js --> db_js
  repositories_userRepository_js --> db_js
  routes_auth_js --> middleware_js
  routes_auth_js --> services_authService_js
  routes_bookings_js --> middleware_js
  routes_bookings_js --> services_bookingService_js
  routes_bookings_js --> utils_js
  routes_clinic_js --> middleware_js
  routes_clinic_js --> services_bookingService_js
  routes_clinic_js --> services_clinicService_js
  routes_clinic_js --> utils_js
  routes_my_js --> middleware_js
  routes_my_js --> services_businessService_js
  routes_my_js --> utils_js
  routes_pets_js --> middleware_js
  routes_pets_js --> services_petService_js
  routes_pets_js --> utils_js
  routes_providers_js --> services_catalogService_js
  routes_providers_js --> utils_js
  seed_js --> db_js
  seed_js --> utils_js
  services_authService_js --> db_js
  services_authService_js --> repositories_providerRepository_js
  services_authService_js --> repositories_staffRepository_js
  services_authService_js --> repositories_userRepository_js
  services_authService_js --> utils_js
  services_authService_js --> validators_authValidator_js
  services_bookingService_js --> db_js
  services_bookingService_js --> repositories_bookingRepository_js
  services_bookingService_js --> repositories_petRepository_js
  services_bookingService_js --> repositories_providerRepository_js
  services_bookingService_js --> repositories_serviceRepository_js
  services_bookingService_js --> repositories_staffRepository_js
  services_bookingService_js --> slots_js
  services_bookingService_js --> utils_js
  services_bookingService_js --> validators_bookingValidator_js
  services_bookingService_js --> domain_bookingRules_js
  services_businessService_js --> db_js
  services_businessService_js --> repositories_availabilityRepository_js
  services_businessService_js --> repositories_providerRepository_js
  services_businessService_js --> repositories_serviceRepository_js
  services_businessService_js --> utils_js
  services_businessService_js --> validators_businessValidator_js
  services_catalogService_js --> db_js
  services_catalogService_js --> repositories_availabilityRepository_js
  services_catalogService_js --> repositories_providerRepository_js
  services_catalogService_js --> repositories_serviceRepository_js
  services_catalogService_js --> slots_js
  services_catalogService_js --> utils_js
  services_catalogService_js --> validators_catalogValidator_js
  services_clinicService_js --> db_js
  services_clinicService_js --> repositories_petRepository_js
  services_clinicService_js --> repositories_staffRepository_js
  services_clinicService_js --> utils_js
  services_clinicService_js --> validators_petValidator_js
  services_clinicService_js --> validators_staffValidator_js
  services_petService_js --> repositories_petRepository_js
  services_petService_js --> utils_js
  services_petService_js --> validators_petValidator_js
  slots_js --> repositories_availabilityRepository_js
  slots_js --> repositories_bookingRepository_js
  slots_js --> utils_js
  utils_js --> config_js
  validators_authValidator_js --> utils_js
  validators_bookingValidator_js --> utils_js
  validators_bookingValidator_js --> domain_bookingRules_js
  validators_businessValidator_js --> utils_js
  validators_catalogValidator_js --> utils_js
  validators_petValidator_js --> utils_js
  validators_staffValidator_js --> utils_js
```

No hay dependencias de una ruta a otra ruta.

## SQL repetido

- `SELECT 1` → app.js:20, db.js:32

## Funciones con mayor complejidad

| Función | Archivo | CC | Líneas |
|---|---|--:|--:|
| parsePet | validators/petValidator.js:8 | 10 | 20 |
| changeStatus | services/bookingService.js:51 | 9 | 19 |
| personErrors | validators/authValidator.js:33 | 9 | 11 |
| statusChangeProblem | domain/bookingRules.js:15 | 8 | 10 |
| parseService | validators/businessValidator.js:24 | 8 | 17 |
| (anónima) | services/bookingService.js:74 | 7 | 18 |
| computeSlots | slots.js:11 | 7 | 23 |
| parseProviderProfile | validators/businessValidator.js:4 | 7 | 17 |
| blockProblem | validators/businessValidator.js:42 | 7 | 6 |
| requireAuth | middleware.js:6 | 6 | 17 |
| insert | repositories/bookingRepository.js:49 | 6 | 10 |
| insertPatient | repositories/petRepository.js:95 | 6 | 9 |
