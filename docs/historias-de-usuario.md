# Historias de usuario – PetCare

Todas las historias son mejoras de presentación y usabilidad sobre un sistema ya funcional. En la clasificación del SWEBOK corresponden a **mantenimiento perfectivo**: no corrigen un fallo ni adaptan el sistema a un cambio de entorno, sino que mejoran cómo se usa.

## HU-01. Mejorar el mensaje de cierre de sesión
**Como** usuario con sesión iniciada, **quiero** que la confirmación para cerrar sesión sea clara, **para** saber qué ocurre al salir y no cerrar la sesión por error.

Criterios de aceptación:
- El mensaje de confirmación explica que se deberá ingresar de nuevo con correo y contraseña.
- Las opciones del mensaje son fáciles de distinguir ("Continuar en PetCare" y "Sí, cerrar sesión").

Responsable: Claudia Patricia Solano Sepulveda

## HU-02. Mejorar la presentación de los estados de las citas
**Como** usuario que consulta sus citas, **quiero** distinguir cada estado a simple vista, **para** identificar rápido cuáles están pendientes, confirmadas, atendidas o canceladas.

Criterios de aceptación:
- Cada estado tiene su propio color de fondo y de texto.
- Las etiquetas de estado tienen un borde y una forma que las hacen más visibles.

Responsable: Claudia Patricia Solano Sepulveda

## HU-03. Mejorar los contadores de citas
**Como** dueño de mascota, **quiero** ver destacada la cantidad de citas en "Próximas" e "Historial", **para** saber de un vistazo cuántas tengo en cada grupo.

Criterios de aceptación:
- Junto a cada pestaña de "Mis citas" aparece un contador con diseño destacado.
- El contador refleja la cantidad real de citas de cada pestaña.

Responsable: [Claudia Patricia Solano Sepulveda]

## HU-04. Mejorar la presentación del inicio de sesión
**Como** usuario que ingresa a PetCare, **quiero** textos e indicaciones claras en el formulario de ingreso, **para** saber qué datos debo escribir.

Criterios de aceptación:
- El título y el subtítulo de la pantalla indican que se ingresa a PetCare con credenciales registradas.
- Los campos de correo y contraseña tienen una indicación debajo.
- Los textos de ejemplo de los campos fueron actualizados.
- Las pruebas del proyecto siguen pasando (25 de 25).

Responsable: Edison Daniel Jaimes Suarez

## HU-05. Mejorar la presentación del módulo de mascotas
**Como** dueño de mascota, **quiero** ver los datos de cada mascota ordenados en la tarjeta, **para** leer su información con facilidad.

Criterios de aceptación:
- En cada tarjeta, edad, peso y tamaño se muestran en una sola fila.
- El cambio no altera la lógica del módulo ni las pruebas.

Responsable: Edison Daniel Jaimes Suarez

## Trazabilidad
| Historia | Commit | Cómo se integró |
|---|---|---|
| HU-01 | 7c83bb1 | Directo en `main` |
| HU-02 | 38b1ccd | Directo en `main` |
| HU-03 | c1b1a39 | Directo en `main` |
| HU-04 | c0a8d70 | Rama de la historia → `desarrollo` → `pruebas` → `main` |
| HU-05 | c3e41b2 | Rama de la historia → `desarrollo` → `pruebas` → `main` |