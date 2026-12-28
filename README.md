# Auditoría toma de ramos

Google Apps Script (archivo único `CODE.gs`) para una planilla de Google Sheets que
audita la toma de ramos de la Facultad de Ingeniería (UANDES). Revisa si las
asignaturas inscritas cumplen los requisitos del plan de estudios de cada alumno y
si se inscribieron en el código de su plan. También valida las solicitudes
especiales, estima cupos tras las correcciones y genera el reporte de cierre.

Versión actual: **v21.4**.

## Uso

1. Pegar `CODE.gs` en el editor de Apps Script de la planilla y guardar.
2. Menú **Auditoría ▸ 1. Crear hojas necesarias**: crea las hojas de configuración y de
   reportes que falten (no modifica las existentes).
3. Pegar los reportes de Banner en sus hojas (reemplazar el contenido cada vez).
4. Menú **Auditoría ▸ 2. Ejecutar auditoría completa**.
5. Al cerrar la toma de ramos, **Auditoría ▸ 3. Generar reporte de cierre** (o se crea solo,
   ver más abajo). Si después aparecen casos nuevos o se reabren, ejecutar la auditoría y
   **Auditoría ▸ 4. Actualizar reporte de cierre**.

## Hojas de reportes

| Hoja | Reporte | Uso |
|---|---|---|
| `UG307 INSCRITOS` | UG307 Ramos inscritos del período | Obligatoria (diaria) |
| `UG307 VERANO` | UG307 del verano anterior | Solo si el período termina en 10 |
| `RA311 CUMPLIMIENTO` | RA311 Cumplimiento de malla | Obligatoria |
| `RA307 CAPP` | RA307 CAPP adicional | Opcional; también da reprobados (nota < 4,0, REP o N) |
| `UG201 NRC` | UG201 Listado de NRC | Obligatoria (cupos, horario, sala, créditos) |
| `UG101 VIGENTES` | UG101 Alumnos vigentes | Opcional (carrera, MENCION 1 y MENCION 2) |
| `UG305 PROMEDIOS` | UG305 Alumnos con promedio | Opcional (PGAG) |
| `SOLICITUDES ESPECIALES` | Export de solicitudes especiales | Opcional |
| `CAF` | Listado de Solicitudes CAF (Comunicación Alumno Facultad), formato original de Banner | Opcional; se valida junto con SOLICITUDES ESPECIALES |
| `HORARIO` | Horario de la Facultad (desde el MAESTRO) | Opcional; manda sobre el UG201 para topes |

Si una hoja estándar no existe se aceptan los nombres antiguos (RAMOS INSCRITOS,
CUMPLIMIENTO MALLA, CAPP ADICIONAL, NRC POR PERIODO, VIGENTES, etc.).

## Configuración

- `CONFIG_PLANES`: planes por carrera y rango de catálogo, hoja de catálogo y si permite CT.
- `CONFIG_GENERAL`: parámetros (período, fechas, umbrales, criterios de solicitudes, reporte de cierre, hoja HORARIO).
- `EXCLUSIONES`, `EQUIVALENCIAS`, `LISTA_FLEXIBLE`, `MENCIONES`, `ELECTIVOS`,
  `HOMOLOGACIONES NO EQUIVALENTES` y hojas `HOMOLOGACION ...`.

## Resultados

| Hoja | Contenido |
|---|---|
| `RESUMEN` | Cifras del día, alertas de insumos y enlace al reporte de cierre |
| `ALUMNOS_SIN_REQUISITOS` | Casos abiertos: requisitos faltantes, código de otro plan, mención, electivos |
| `NRC CORRECTOS` | NRC al que se debe mover cada alumno inscrito en el código de otro plan |
| `CODIGOS_NO_PRESENTES_EN_PLAN` | Cursos inscritos que no forman parte del plan |
| `VALIDADOS_CAPP_ADICIONAL` | Casos resueltos por CAPP adicional |
| `CAMBIOS_DEL_DIA`, `HISTORIAL_CASOS` | Seguimiento diario de casos |
| `CUPOS CRITICOS POR NRC`, `ESTADO NRC / CURSOS TRAS AUDITORIA` | Ocupación actual y tras corregir (escenarios A y B), alternativas y salas |
| `BAJAS INSCRIPCIONES NRC` | Cursos con baja inscripción |
| `SOLICITUDES_VALIDACION`, `SOLICITUDES_POR_NRC`, `SOLICITUDES_TOPES` | Validación de solicitudes especiales |
| `DISCREPANCIAS HORARIO` | Diferencias entre HORARIO y UG201 que pueden cambiar un tope |

## Solicitudes especiales

Cada solicitud se evalúa con la toma de ramos real del alumno y el NRC pedido (no con
la categoría ni el comentario que escribe el alumno), según los *Criterios para la
evaluación de excepciones* de la Facultad:

- Asignatura válida si está en el UG307 del período o en el catálogo de algún plan.
- Requisitos, código del plan y mención con el mismo motor de la auditoría.
- Topes: solo CLAS, AYUD y LABT (y las evaluaciones). Se aceptan AYUD-AYUD, CLAS-AYUD,
  LABT-AYUD, LABT-CLAS y LABT-LABT. CLAS-CLAS o evaluación contra evaluación → NO VÁLIDA.
- Con un tope permitido: no haber reprobado en el semestre anterior y no superar 33
  créditos, salvo PGAG ≥ 5,30.
- Más de 33 créditos: máximo 36 y haber aprobado todo el último año académico.
- NRC lleno: si otra sección del mismo curso tiene cupos y no tiene tope con su carga,
  no se acoge (se indica el NRC).
- Visión global por alumno (todas sus solicitudes y topes); no se limita a un tope.
- No se revisa plazo (también hay solicitudes por CAF) ni condición de último año.

### Solicitudes CAF

La hoja `CAF` recibe el listado tal cual sale de Banner (puede traer la fila de título).
Cada registro se valida como una solicitud especial más; `SOLICITUDES_VALIDACION` indica
el ORIGEN, la fila, el NRC informado y las notas de la depuración. Como el alumno escribe
el NRC a mano, antes se depura contra el UG201 del período:

- Varios NRC en una celda: un NRC por asignatura; el resto queda como alternativas.
- Código de curso en vez de NRC (`IOC4101`, o `3104` = ICC3104): si la asignatura tiene un
  solo NRC se usa ese (con aviso); si tiene varios, EXCLUIDA con la lista de NRC.
- Sin NRC utilizable (vacío, inexistente o código con varios NRC) pero con la asignatura
  reconocible por el código o el nombre: se asigna un **NRC de referencia** para no perder
  la demanda. Se busca la asignatura en el PE del alumno y se elige la sección en que ya
  esté inscrito; si no, la sin tope con su horario; si no, la con topes permitidos; con
  cupos libres primero. Se valida con todas las reglas y queda como máximo VÁLIDA CON
  OBSERVACIONES (confirmar la sección con el alumno).
- Sin NRC ni asignatura reconocible, o nombre que calza con varias asignaturas: EXCLUIDA.
- NRC cuyo título no coincide con el nombre escrito: se valida el NRC informado con aviso
  (como máximo VÁLIDA CON OBSERVACIONES).
- Duplicadas (mismo RUT y NRC, también contra SOLICITUDES ESPECIALES): EXCLUIDA.
- "Otro" / "Error de Proyección" se reclasifican solo si el detalle es explícito (tope,
  exceso de créditos, sin cupos). Registros de otro período se omiten.

Para corregir un caso se edita el NRC en la hoja `CAF` y se vuelve a ejecutar.

## Reglas de topes

Son las mismas del proyecto REVISION-TOPES-HORARIO. Se aplican a solicitudes
especiales, alternativas de cursos críticos y secciones compatibles.

No se comparan: el mismo NRC, el mismo curso (otra sección), la misma lista cruzada y
los **cursos homologables** (misma materia y título, distinto número de curso).

| Tipo | Condición |
|---|---|
| Clase / clase | CLAS, AYUD o LABT del mismo día, horas que se cruzan y periodos INICIO–FIN que se cruzan |
| Evaluación / evaluación | PRBA o EXAM en la misma fecha y con horas que se cruzan → NO VÁLIDA |
| Evaluación / clase | PRBA/EXAM sobre una clase, ayudantía o laboratorio de otro curso, **solo si la evaluación está fuera del horario regular de su propio curso** (si está dentro, el tope ya aparece como clase / clase). Queda como observación para revisar |

## HORARIO vs UG201

Si existe la hoja `HORARIO`, manda sobre el UG201 para calcular topes. Un NRC sin fila
propia toma el horario de su lista cruzada; `LAB/TALLER` equivale a LABT.

Las diferencias que el HORARIO explica por sus reglas de creación no se informan (solo
se cuentan en RESUMEN): fechas de CLAS/AYUD/LAB fijadas por `PARAMETROS_HORARIO` y
evaluaciones que vienen del calendario del MAESTRO. Sí se informan en
`DISCREPANCIAS HORARIO`: clases, ayudantías o laboratorios en otro día u hora, NRC que
están en una sola fuente, evaluaciones del UG201 ausentes en el HORARIO, secciones por
crear y tipos de reunión no considerados.

## Reporte de cierre

Archivo nuevo en Drive (Google Sheets y copia .xlsx) con el plan de acción para el
equipo: LÉEME, PLAN DE ACCIÓN, DESINSCRIBIR, CAMBIAR NRC, FLEXIBILIDAD, MENCIÓN Y FUERA
PE, CUPOS, SOLICITUDES, BAJA INSCRIPCIÓN y OTROS.

- Se crea solo una vez, en la primera ejecución desde `FECHA_CIERRE_TOMA_RAMOS`; el
  enlace queda en `REPORTE_CIERRE_GENERADO` y en RESUMEN. Borrar ese valor para crear otro.
- El menú 3 crea uno nuevo a pedido y también registra su enlace en `REPORTE_CIERRE_GENERADO`.
- **Actualizar** (menú 4, o en cada ejecución con `REPORTE_CIERRE_ACTUALIZAR = SI`): reescribe
  el reporte de `REPORTE_CIERRE_GENERADO` con la última ejecución, en el mismo archivo. Conserva
  lo completado por el equipo (columnas amarillas y la fecha de la hoja 1) y la columna
  **Cambios desde el corte** indica:
  - `NUEVO`: caso que no estaba en el reporte.
  - `REABIERTO`: sigue en la auditoría aunque estaba Hecho, o volvió a aparecer; el Estado vuelve
    a Pendiente y se anota en Observaciones (hojas 2 a 5).
  - `REVISAR`: lo mismo en cupos, solicitudes y baja inscripción (no se cambia el Estado).
  - `Resuelto` / `Ya no aparece en la auditoría: verificar y cerrar`: la fila se conserva.
- **Verificación en UG307** (al actualizar): las filas marcadas como hechas se contrastan con el
  UG307 cargado (debe ser posterior a los cambios en Banner):
  - Desinscribir: guarda (columna oculta) la inscripción del alumno al corte. `OK`;
    `SIGUE INSCRITO … probable desinscripción errónea` si el NRC sigue y falta otro NRC del corte
    (indica cuál, para reinscribirlo); `SIGUE INSCRITO … no se eliminó` si no falta nada; `REVISAR` si
    se eliminó el NRC pero también falta otro del corte.
  - Cambiar NRC: `OK`, `SIN EL CURSO`, `EN AMBOS NRC`, `SIGUE EN EL NRC ANTIGUO`,
    `EN OTRA SECCIÓN DEL CÓDIGO DE OTRO PLAN` o `EN OTRA SECCIÓN del código de su plan` (aviso).
  - Flexibilidad / mención (según la decisión) y solicitudes aprobadas: `OK`, `SIGUE INSCRITO`,
    `NO ESTÁ INSCRITO` / `NO INSCRITO` o `EN OTRA SECCIÓN` (aviso).
  - Un error devuelve el Estado a Pendiente (salvo en solicitudes), se anota en Observaciones y el
    mensaje se mantiene hasta que se vuelva a marcar como hecho. El total aparece en la hoja 1.
- Se arma con configuración regional en_US (fórmulas en inglés) y luego vuelve a la
  configuración de la cuenta.
- Requiere autorizar permisos de Drive y UrlFetch la primera vez.

## Historial

El detalle de cada versión está en el encabezado de `CODE.gs`.

- **v21.4**: reporte de cierre actualizable (menú 4 o `REPORTE_CIERRE_ACTUALIZAR = SI`): reescribe
  el mismo archivo con la última ejecución, conserva lo completado por el equipo y marca en
  "Cambios desde el corte" los casos NUEVO, REABIERTO (vuelve a Pendiente) y Ya no aparece /
  Resuelto (la fila se conserva); verificación de la ejecución contra el UG307. Mensaje al estudiante para requisitos en curso en verano.
- **v21.4**: NRC de referencia para CAF sin NRC utilizable (según PE y horario); hoja CAF (Comunicación Alumno Facultad) validada junto con SOLICITUDES
  ESPECIALES, con depuración del NRC contra el UG201; sección CAF en RESUMEN.
- **v21.3**: REGLA del RA311 con número de orden delante del código ("2 ICA3240") se lee
  como el código; MATERIA+CURSO del RA311 como respaldo.
- **v21.2**: topes con las reglas de REVISION-TOPES-HORARIO (cursos homologables sin
  tope; evaluación sobre clase de otro curso solo si está fuera del horario de su curso).
- **v21.1**: discrepancias HORARIO vs UG201 según las reglas de creación del HORARIO.
- **v21**: hoja HORARIO manda para topes; hoja DISCREPANCIAS HORARIO.
- **v20–v20.2**: criterios de excepciones en solicitudes; UG305; fórmulas del reporte en en_US.
- **v19–v19.1**: reporte de cierre automático; asignatura válida si está en algún PE.
- **v18–v18.1**: MENCION 1/MENCION 2 del UG101; alertas; formatos en RESUMEN.
