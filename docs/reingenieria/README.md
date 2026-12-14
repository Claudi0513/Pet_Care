# Reingeniería del backend de PetCare

[← Volver al README](../../README.md)

Actividad de la Unidad 3 de Mantenimiento de Software (técnica: **reingeniería**). Integrantes: Claudia Patricia
Solano Sepúlveda y Edison Daniel Jaimes Suárez.

## Origen, destino y alcance

| | Descripción |
|---|---|
| **Origen** | API en Node.js + Express donde cada archivo de `src/routes/` mezcla tres responsabilidades: lee la petición HTTP, valida los datos y aplica las reglas de negocio, y escribe el SQL. `clinic.js` reutiliza código importando otras rutas (`bookings.js` y `pets.js`). |
| **Destino** | Arquitectura en capas: `routes/` (HTTP) → `services/` (casos de uso y transacciones) → `repositories/` (único lugar con SQL), con `validators/` (datos de entrada) y `domain/` (reglas puras de las citas). |
| **Alcance** | Solo `petcare-backend/src`. No cambian la API (rutas, códigos HTTP, mensajes y JSON), la base de datos, el frontend ni `seed.js` (datos de prueba). |

## Diagnóstico (ingeniería inversa)

El informe completo está en [analisis-antes.md](analisis-antes.md); se generó con `npm run analisis`.

- 57 llamadas a `query()` y 53 sentencias SQL dentro de `routes/` (754 líneas).
- 6 manejadores de endpoint con complejidad ciclomática mayor que 10; el máximo es 23 (`POST /api/auth/register`).
- 2 dependencias de una ruta a otra ruta (`clinic.js → bookings.js` y `clinic.js → pets.js`).
- 4 sentencias SQL repetidas (por ejemplo, el bloqueo `SELECT … FOR UPDATE` del proveedor, en tres lugares).

## Plan por fases

| Fase | Rama | Responsable | Criterio de aceptación |
|---|---|---|---|
| 1. Ingeniería inversa y línea base | `feature/reingenieria-01-ingenieria-inversa` | Claudia | Informe «antes», 81/81 pruebas, respuestas de la API capturadas |
| 2. Repositorios y módulos del dueño | `feature/reingenieria-02-repositorios-y-modulos-del-dueno` | Edison | 81/81 pruebas; auth, pets y providers sin SQL |
| 3. Servicios de reservas y clínica | `feature/reingenieria-03-servicios-de-reservas-y-clinica` | Claudia | 81/81 pruebas; 0 SQL en `routes/`; 0 dependencias ruta → ruta |
| 4. Pruebas nuevas y documentación | `feature/reingenieria-04-pruebas-y-documentacion` | Edison | Pruebas nuevas en verde; ninguna función con CC > 10; informe «después» |
| 5. Integración | `desarrollo` → `pruebas` → `main` | Ambos | Pull requests revisados por el otro integrante; respuestas de la API idénticas |

Cada fase se integra con un pull request hacia `desarrollo`; nada se confirma directamente en `main`.

## Herramientas

| Comando (en `petcare-backend/`) | Para qué |
|---|---|
| `npm run analisis` | Inventario de módulos y endpoints, complejidad ciclomática, grafo de dependencias y SQL repetido |
| `npm run analisis -- --md ../docs/reingenieria/analisis-antes` | Lo mismo, guardado como Markdown (con diagrama Mermaid) y DOT |
| `npm run caracterizacion > respuestas.json` | Guarda las respuestas de 36 llamadas a la API para comparar antes y después |
| `npm test` | Pruebas unitarias y de la API |

## Resultados

Informe completo: [analisis-despues.md](analisis-despues.md). Las métricas excluyen `seed.js`.

| Métrica | Antes | Después |
|---|--:|--:|
| Llamadas a `query()` en `routes/` | 57 | 0 |
| Sentencias SQL escritas en `routes/` | 53 | 0 |
| Líneas de código en `routes/` | 754 | 84 |
| Complejidad máxima de un manejador de endpoint | 23 | 2 |
| Complejidad promedio por manejador | 5,1 | 1,1 |
| Manejadores con complejidad > 10 | 6 | 0 |
| Funciones con complejidad > 10 | 3 | 0 |
| Complejidad máxima de una función | 21 | 10 |
| Dependencias de una ruta a otra ruta | 2 | 0 |
| Sentencias SQL repetidas | 4 | 1 (`SELECT 1` de la verificación de salud) |
| Módulos en `src/` | 13 | 33 |
| Líneas de código en `src/` | 992 | 1214 |
| Pruebas del backend | 81 | 101 (20 unitarias nuevas) |

- Las 81 pruebas originales pasan sin cambios en cada fase.
- Las 36 respuestas capturadas con `npm run caracterizacion` son idénticas antes y después.
- El código creció un 22 % porque cada capa vive en su propio archivo, con un comentario que explica su papel.
