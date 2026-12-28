/****************************************************
 * AUDITORÍA TOMA DE RAMOS - v21.4 (script único)
 *
 * MENÚ "Auditoría":
 *   1. Crear hojas necesarias ..... crea las hojas de configuración y de
 *      reportes que falten (no modifica las existentes)
 *   2. Ejecutar auditoría completa
 *   3. Generar reporte de cierre .. archivo nuevo en Drive con el plan de acción
 *      para el equipo (usa los resultados de la última ejecución)
 *
 * HOJAS DE REPORTES (nombres estándar; reemplaza su contenido cada vez,
 * con Archivo ▸ Importar ▸ "Reemplazar hoja actual" o pegando encima):
 *   UG307 INSCRITOS ..... UG307 Ramos Inscritos del período a revisar (diario)
 *   UG307 VERANO ........ UG307 del verano anterior (solo si el período termina en 10)
 *   RA311 CUMPLIMIENTO .. RA311 Cumplimiento de Malla Pregrado
 *   RA307 CAPP .......... RA307 CAPP Adicional (opcional)
 *   UG201 NRC ........... UG201 Listado de NRC del período revisado
 *   UG101 VIGENTES ...... UG101 Alumnos Vigentes (opcional; CARRERA y MENCION)
 *   UG305 PROMEDIOS ..... UG305 Alumnos con Promedio y Catálogo (opcional; PGAG)
 *   SOLICITUDES ESPECIALES  export de Solicitudes Especiales (opcional)
 *   CAF ................. Listado de Solicitudes CAF (Comunicación Alumno
 *                         Facultad), formato original de Banner (opcional)
 *   Si una hoja estándar no existe se aceptan los nombres antiguos
 *   (RAMOS INSCRITOS, RAMOS INSCRITOS VERANO, CUMPLIMIENTO MALLA,
 *   CAPP ADICIONAL, NRC POR PERIODO, VIGENTES).
 *
 * TABLAS INTERNAS:
 *   Catálogos (los de CONFIG_PLANES), ELECTIVOS, LISTA_FLEXIBLE,
 *   EXCLUSIONES, EQUIVALENCIAS, MENCIONES, HOMOLOGACIONES NO EQUIVALENTES
 *   y las hojas cuyo nombre empieza con "HOMOLOGACION " (tablas de
 *   homologación por carrera).
 *
 * Novedades v21.4:
 *   - Hoja CAF: el Listado de Solicitudes CAF se pega tal cual sale de Banner
 *     y se valida junto con SOLICITUDES ESPECIALES (cualquiera de las dos
 *     puede faltar). Como el alumno escribe el NRC a mano, antes se depura
 *     contra el UG201: varios NRC en una celda, código de curso en vez de NRC,
 *     NRC inexistente, NRC que no coincide con el nombre del curso, campos
 *     invertidos, duplicados (también contra SOLICITUDES ESPECIALES) y
 *     categoría "Otro"/"Error de Proyección" con motivo explícito.
 *   - Reporte de cierre actualizable (menú 4, o automático con
 *     REPORTE_CIERRE_ACTUALIZAR = SI): reescribe el reporte de
 *     REPORTE_CIERRE_GENERADO con la última ejecución, conservando lo completado
 *     por el equipo. Columna "Cambios desde el corte": NUEVO, REABIERTO (sigue en
 *     la auditoría aunque estaba Hecho o había desaparecido: vuelve a Pendiente),
 *     Ya no aparece / Resuelto (la fila se conserva). El menú 3 ahora también
 *     registra su enlace en REPORTE_CIERRE_GENERADO.
 *   - Verificación de ejecución al actualizar: las filas marcadas como hechas
 *     (desinscribir, cambiar NRC, flexibilidad/mención según decisión,
 *     solicitudes aprobadas) se contrastan con el UG307 cargado. Columna
 *     "Verificación en UG307": OK, SIN EL CURSO, EN AMBOS NRC, SIGUE EN EL NRC
 *     ANTIGUO, EN OTRA SECCIÓN, etc. Un error devuelve el Estado a Pendiente.
 *     DESINSCRIBIR guarda (columna oculta) la inscripción del alumno al corte:
 *     si el NRC marcado como eliminado sigue inscrito, alerta de probable
 *     desinscripción errónea e indica qué NRC del corte desapareció.
 *   - Mensaje al estudiante también para REQUISITO_EN_VERANO y
 *     CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO (se eliminan igual): indica
 *     que, aunque cursa el requisito en verano, aún no lo ha aprobado.
 *   - CAF sin NRC utilizable con la asignatura reconocible (código o nombre):
 *     se asigna un NRC de referencia según el PE del alumno y compatible con
 *     su horario (sin tope; si no, solo topes permitidos; con cupos primero),
 *     para contar la demanda. Se valida con todas las reglas y queda como
 *     máximo VÁLIDA CON OBSERVACIONES (confirmar la sección con el alumno).
 *   - SOLICITUDES_VALIDACION: columnas ORIGEN, FILA ORIGEN, NRC INFORMADO (CAF)
 *     y NOTAS CAF. RESUMEN: sección CAF. Reporte de cierre: la categoría indica
 *     "· vía CAF" para responder por ese canal.
 *
 * Novedades v21:
 *   - Hoja HORARIO (horario de la Facultad, con evaluaciones que no están en el
 *     UG201): si existe, manda sobre el UG201 para calcular topes en solicitudes
 *     especiales y en la compatibilidad de alternativas. Un NRC sin fila propia
 *     toma el horario de otro NRC de su lista cruzada. "LAB/TALLER" = LABT.
 *   - Hoja DISCREPANCIAS HORARIO: diferencias de clases/ayudantías/laboratorios,
 *     fechas, evaluaciones, NRC que están en una fuente y no en la otra y
 *     secciones por crear, marcando las que afectan solicitudes. Resumen en RESUMEN.
 *   - Parámetro nuevo: HOJA_HORARIO (nombre de la hoja, por defecto HORARIO).
 *   - v21.1: discrepancias según las reglas de creación del HORARIO (repo
 *     REVISION-TOPES-HORARIO): las fechas de CLAS/AYUD/LAB las fija
 *     PARAMETROS_HORARIO y las PRBA/EXAM vienen del calendario del MAESTRO, así
 *     que fechas distintas y evaluaciones solo en HORARIO no son discrepancias
 *     (se cuentan en RESUMEN). Se informan: clases/ayudantías/labs en otro día u
 *     hora, NRC en una sola fuente, evaluaciones del UG201 ausentes en HORARIO,
 *     secciones por crear y tipos de reunión no considerados.
 *   - v21.2: topes con las mismas reglas del repo REVISION-TOPES-HORARIO:
 *     · Cursos homologables (misma materia y título, distinto número de curso)
 *       no generan tope entre sí.
 *     · Una prueba/examen sobre una clase/ayudantía/laboratorio de otro curso
 *       solo cuenta si está fuera del horario regular de su propio curso (si
 *       está dentro, el tope ya aparece como clase/clase).
 *     Aplica a solicitudes especiales, alternativas y secciones compatibles.
 *   - "Tope de evaluaciones" (NO VÁLIDA) es solo evaluación contra evaluación.
 *     Una prueba que coincide con una clase/ayudantía/laboratorio de otro curso
 *     queda como observación para revisar.
 *
 *   - v21.3: REGLA del RA311 con número de orden delante del código (bloques de
 *     mención/minor: "2 ICA3240", "2IOC4207", "1-ICI3102") se lee como el código
 *     de curso; antes quedaba "2ICA3240" y el ramo aprobado no se reconocía
 *     (falso positivo de requisitos). Además, MATERIA+CURSO del RA311 se usa
 *     como respaldo ("CURSO CURSADO RA311") cuando difiere de la REGLA, y
 *     ALERTAS informa las reglas prefijadas y las de formato no reconocido.
 *     El mensaje al estudiante ya no arrastra "Alt2:" en el nombre del ramo.
 *
 * Novedades v20.1:
 *   - Reporte de cierre: se crea con configuración regional en_US mientras se
 *     escriben las fórmulas (en inglés) y luego vuelve a la configuración de la
 *     cuenta (ej. es_CL), donde se muestran traducidas. Antes daban error en
 *     planillas en español. Los enlaces a hojas son texto enriquecido (sin
 *     HYPERLINK) y los colores condicionales se basan en texto. (v20.2)
 *
 * Novedades v20:
 *   - Solicitudes especiales según los "Criterios para la evaluación de
 *     excepciones" de la Facultad. Cada solicitud se evalúa con su toma de ramos
 *     real y el NRC pedido (no con la categoría ni el comentario del alumno):
 *     · Topes: solo se consideran CLAS, AYUD y LABT (y las evaluaciones). Se
 *       aceptan AYUD-AYUD, CLAS-AYUD, LABT-AYUD, LABT-CLAS y LABT-LABT; un tope
 *       CLAS-CLAS o entre evaluaciones la deja NO VÁLIDA. Con un tope permitido
 *       se exige no haber reprobado en el semestre anterior y no superar 33
 *       créditos (salvo PGAG >= 5,30, del UG305).
 *     · Créditos sobre 33: máximo 36 y haber aprobado todo el último año
 *       académico (dos semestres anteriores).
 *     · NRC lleno: si otra sección del mismo curso tiene cupos y no tiene tope
 *       con su carga, la solicitud no se acoge (se indica el NRC).
 *     · Reprobados desde RA307 (nota < 4,0, REP o N). Créditos inscritos desde
 *       UG307 y créditos del NRC desde UG201.
 *     · Visión global por alumno: n° de solicitudes, topes pedidos, créditos si
 *       se aprueban todas sus válidas y detalle (no se limita a un tope).
 *   - Ya no se rechaza por "tope no declarado": todo tope con la carga real se
 *     evalúa con las reglas anteriores.
 *   - Parámetros nuevos: SOL_TIPOS_TOPE, SOL_TOPES_PERMITIDOS, SOL_MAX_CREDITOS,
 *     SOL_MAX_CREDITOS_EXCESO, SOL_PGAG_MIN_TOPE. Hoja de reporte nueva UG305 PROMEDIOS.
 *
 * Novedades v19.1:
 *   - Solicitudes especiales: una asignatura es válida si está en el UG307 del
 *     período O en el catálogo de algún plan de estudios (antes solo UG307, y
 *     un curso de un PE sin inscritos quedaba EXCLUIDA).
 *
 * Novedades v19:
 *   - REPORTE DE CIERRE: archivo nuevo en Drive (Google Sheets + copia .xlsx) con
 *     el plan de acción para el equipo: LÉEME, PLAN DE ACCIÓN con avance,
 *     DESINSCRIBIR (con el mensaje al estudiante), CAMBIAR NRC, FLEXIBILIDAD,
 *     MENCIÓN Y FUERA PE, CUPOS (A: abrir para correcciones, B: sobre capacidad,
 *     C: NRC sin cupo para las solicitudes), SOLICITUDES (acción sugerida por
 *     solicitud según cupos tras correcciones), BAJA INSCRIPCIÓN y OTROS.
 *   - Se crea solo una vez, en la primera ejecución desde FECHA_CIERRE_TOMA_RAMOS
 *     (CONFIG_GENERAL); el enlace queda en REPORTE_CIERRE_GENERADO y en RESUMEN.
 *     Borrar REPORTE_CIERRE_GENERADO para crear otro. Menú 3 = crear uno a pedido.
 *   - Parámetros nuevos: FECHA_CIERRE_TOMA_RAMOS, REPORTE_CIERRE,
 *     REPORTE_CIERRE_CARPETA_ID, REPORTE_CIERRE_EXPORTAR_XLSX,
 *     REPORTE_CIERRE_PRIMER_ANO, REPORTE_CIERRE_GENERADO.
 *
 * Novedades v18:
 *   - Menciones: el UG101 trae ahora MENCION 1 y MENCION 2. Se leen ambas
 *     (y también MENCION / MENCIÓN si existe); antes se buscaba solo la
 *     columna MENCION, ningún alumno quedaba con mención y los cursos de
 *     mención y electivos no se validaban (y sus casos se daban por resueltos).
 *   - Alertas nuevas en RESUMEN: UG101 sin columna de mención, ninguna mención
 *     reconocida, y FECHA_LIMITE_SOLICITUDES vencida o sin definir (se cita en
 *     el mensaje al estudiante).
 *   - RESUMEN: cada celda recibe su formato (número, fecha o texto) antes de
 *     escribirse, para que los números no aparezcan como fecha (ej. "Casos
 *     abiertos" se veía como 06-09-1900). (v18.1)
 *
 * Novedades v17:
 *   - Hojas ESTADO NRC TRAS AUDITORIA y ESTADO CURSOS TRAS AUDITORIA: cómo
 *     quedarían los cursos (por NRC y por curso completo = LC o NRC sin LC) si
 *     se ejecutan las correcciones. Escenario A: solo corrección de NRC.
 *     Escenario B: corrección de NRC + desinscripción por requisitos (también
 *     requisito en verano). Luego se suman las solicitudes especiales válidas
 *     de ESTADO_CATEGORIAS_SOLICITUDES (Sección Cerrada por defecto), contando
 *     una vez al alumno que pide la misma asignatura en varios NRC.
 *   - Por curso: alternativas (sección paralela / alternativa con el N final de
 *     cada sección), sala de menor capacidad asignada (capacidad y tipo de
 *     hora), cupos que se podrían abrir según esa sala y diagnóstico final.
 *   - Compatibilidad de las alternativas con la carga inscrita de cada
 *     solicitante (topes de clases/ayudantías/labs): cuántos solicitantes se
 *     pueden reubicar y cuántos cupos se deben abrir en el curso solicitado.
 *   - UG201 normalizado incluye SALA y CAPACIDAD SALA.
 *
 * Novedades v16:
 *   - Lista flexible también con código incorrecto: si el alumno se inscribió
 *     en el código de otro plan y no cumple los requisitos del curso de SU
 *     plan, ahora se evalúa la LISTA_FLEXIBLE sobre ese curso (antes se
 *     marcaba directo CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS). Si cumple
 *     por flexibilidad queda como CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD
 *     (sin mensaje de eliminación; se cambia al NRC correcto en cupos y en
 *     solicitudes especiales). Si no cumple, el detalle incluye también la
 *     evaluación de flexibilidad.
 *   - Requisito en verano también con código incorrecto: si el requisito que
 *     falta para el curso de su plan se está cursando en verano, el caso queda
 *     como CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO (sin mensaje de
 *     eliminación) en vez de CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS.
 *   - Todos los casos de código incorrecto revisan ahora los requisitos del
 *     código esperado (antes no se revisaban cuando el código se encontraba por
 *     homologación fuera de los catálogos, por electivo homologado o por
 *     cambio de mención a electivo; quedaban como CODIGO_PLAN_INCORRECTO aunque
 *     faltaran requisitos). Si el esperado es un electivo se usa la columna
 *     REQUISITO de ELECTIVOS.
 *
 * Novedades v15:
 *   - Hoja BAJAS INSCRIPCIONES NRC: cursos con menos de UMBRAL_BAJA_INSCRIPCION
 *     inscritos (10 por defecto), contados en la LC completa si agrupa varios
 *     NRC o en el NRC único si no. Una fila por NRC, con el efecto de corregir
 *     códigos y requisitos, las solicitudes válidas y los cupos libres en otras
 *     secciones del mismo curso (o cursos equivalentes) para reubicar alumnos.
 *
 * Novedades v14:
 *   - Solicitudes especiales integradas a la auditoría: valida cada solicitud especial
 *     pendiente (asignatura en UG307, ya inscrito, NRC correcto según su PE,
 *     requisitos/mención con el motor de la auditoría, topes no declarados
 *     con su carga inscrita) y obtiene las SOLICITUDES VÁLIDAS por NRC.
 *     Hojas SOLICITUDES_VALIDACION, SOLICITUDES_POR_NRC y SOLICITUDES_TOPES.
 *   - CUPOS CRITICOS POR NRC suma las solicitudes válidas: columnas
 *     SOLICITUDES VALIDAS NRC / CURSO y OCUPACION CON SOLICITUDES VALIDAS
 *     (sobre los inscritos tras corregir), e informa los NRC que pasarían a
 *     ser críticos por las solicitudes.
 *   - UG201 normalizado incluye INICIO y FIN (fechas de cada bloque).
 *
 * Novedades v13:
 *   - OCUPACION TRAS CORREGIR CODIGOS Y REQUISITOS = ocupación del curso
 *     completo (LC si tiene varios NRC; si no, el NRC).
 *
 * Novedades v12:
 *   - Cursos completos críticos: se informan a la vez secciones paralelas y
 *     alternativas, con cupos por separado y total.
 *
 * Novedades v11:
 *   - CUPOS CRITICOS POR NRC: columna CUPOS ALTERNATIVOS DISPONIBLES (total de
 *     cupos libres en las secciones paralelas/alternativas informadas) y
 *     DETALLE ALTERNATIVA solo con el desglose de cupos por sección.
 *
 * Novedades v10:
 *   - ALUMNOS_SIN_REQUISITOS vuelve a mostrar CODIGO INSCRITO (antes de TITULO INSCRITO).
 *
 * Novedades v9:
 *   - Cursos completos críticos: SECCIÓN PARALELA = otra sección del mismo
 *     curso con exactamente el mismo horario (UG201: tipo + día + hora);
 *     SECCIÓN ALTERNATIVA = mismo curso con otro horario o curso equivalente.
 *
 * Novedades v8:
 *   - Inscritos por NRC: manda el UG307 (el UG201 solo aporta los cupos).
 *   - Salidas simplificadas: ALUMNOS_SIN_REQUISITOS y CUPOS CRITICOS POR NRC
 *     muestran solo las columnas acordadas.
 *
 * Novedades v7:
 *   - CUPOS CRITICOS POR NRC: cuando el curso completo está crítico (la LC
 *     completa o el NRC sin LC) se informa si hay sección paralela con cupos,
 *     o si no, una sección alternativa (curso equivalente) con cupos.
 *
 * Novedades v6:
 *   - Hoja CUPOS CRITICOS POR NRC: NRC con ocupación >= UMBRAL_CUPOS_CRITICOS
 *     (90% por defecto) según UG201, diagnóstico a nivel de lista cruzada y
 *     efecto de corregir a los alumnos inscritos en un código incorrecto.
 *
 * Novedades v5:
 *   - HOMOLOGACIONES NO EQUIVALENTES: pares homologables que NO son
 *     equivalentes académicamente; no se usan para el código esperado ni
 *     para acreditar requisitos.
 *   - Las homologaciones restantes sí acreditan requisitos.
 *   - LISTA_FLEXIBLE: la flexibilidad se evalúa con las columnas
 *     REQUISITOS PE20xx del propio documento de flexibilidad.
 *   - Menú "Crear hojas necesarias".
 *
 * Novedades v4:
 *   - Nombres estándar para las hojas de reportes.
 *   - CONFIG_PLANES acepta varias carreras en una celda ("INGI, INGO").
 *   - Homologaciones: si un alumno se inscribe en un código de otro plan,
 *     el código esperado se busca primero en las homologaciones.
 *   - Menciones (MENCIONES + UG101): cursos de mención y electivos se
 *     validan contra la mención del alumno.
 *   - Requisitos de electivos (columna REQUISITO de ELECTIVOS).
 *   - LISTA_FLEXIBLE con REQUISITO MINIMO; casos aceptados por
 *     flexibilidad quedan visibles como CUMPLE_POR_FLEXIBILIDAD.
 *   - Requisitos que se están cursando en verano: REQUISITO_EN_VERANO.
 *   - Fechas de CONFIG_GENERAL se escriben en el mensaje como texto
 *     ("jueves 04 de marzo") aunque la celda tenga formato de fecha.
 ****************************************************/

/* =========================
   NOMBRES DE HOJAS
========================= */
const SH = {
  // Reportes (nombres estándar)
  R_INSCRITOS: 'UG307 INSCRITOS',
  R_VERANO: 'UG307 VERANO',
  R_CUMPLIMIENTO: 'RA311 CUMPLIMIENTO',
  R_CAPP: 'RA307 CAPP',
  R_NRC: 'UG201 NRC',
  R_VIGENTES: 'UG101 VIGENTES',
  R_PROMEDIOS: 'UG305 PROMEDIOS',
  R_SOLICITUDES: 'SOLICITUDES ESPECIALES',
  R_CAF: 'CAF',

  // Nombres antiguos (respaldo)
  CUMPLIMIENTO: 'CUMPLIMIENTO MALLA',
  CAPP_ADICIONAL: 'CAPP ADICIONAL',
  RAMOS: 'RAMOS INSCRITOS',
  VERANO: 'RAMOS INSCRITOS VERANO',
  NRC: 'NRC POR PERIODO',
  VIGENTES_OLD: 'VIGENTES',

  ELECTIVOS: 'ELECTIVOS',

  CFG_PLANES: 'CONFIG_PLANES',
  CFG_GENERAL: 'CONFIG_GENERAL',
  CFG_EXCL: 'EXCLUSIONES',
  CFG_EQUIV: 'EQUIVALENCIAS',
  CFG_FLEX: 'LISTA_FLEXIBLE',
  CFG_MENC: 'MENCIONES',
  CFG_NOEQ: 'HOMOLOGACIONES NO EQUIVALENTES',

  OUT_MAIN: 'ALUMNOS_SIN_REQUISITOS',
  OUT_NOPLAN: 'CODIGOS_NO_PRESENTES_EN_PLAN',
  OUT_NRC: 'NRC CORRECTOS',
  OUT_CAMBIOS: 'CAMBIOS_DEL_DIA',
  OUT_RESUMEN: 'RESUMEN',
  OUT_CAPP: 'VALIDADOS_CAPP_ADICIONAL',
  OUT_SCT: 'CONTROL_SCT',
  OUT_CUPOS: 'CUPOS CRITICOS POR NRC',
  OUT_BAJAS: 'BAJAS INSCRIPCIONES NRC',
  OUT_SOL_VALID: 'SOLICITUDES_VALIDACION',
  OUT_SOL_NRC: 'SOLICITUDES_POR_NRC',
  OUT_SOL_TOPES: 'SOLICITUDES_TOPES',
  OUT_HORARIO_DISC: 'DISCREPANCIAS HORARIO',
  OUT_ESTADO_NRC: 'ESTADO NRC TRAS AUDITORIA',
  OUT_ESTADO_CURSOS: 'ESTADO CURSOS TRAS AUDITORIA',

  HISTORIAL: 'HISTORIAL_CASOS',
  SNAP_ACTUAL: 'SNAPSHOT_INSCRITOS',
  SNAP_BASE: 'SNAPSHOT_INSCRITOS_BASE'
};

/* Columnas manuales que siempre existen en ALUMNOS_SIN_REQUISITOS.
   Cualquier otra columna que agregues a mano también se conserva. */
const MANUAL_COLS_DEFAULT = ['CAF/OBSERVACION', 'ESTADO'];

/* Carrera Banner -> columna de major en los catálogos */
const CARRERA_TO_MAJOR = {
  INGC: 'ICC', INGI: 'ICI', INGO: 'IOC', INGA: 'ICA', INGE: 'ICE', INGQ: 'ICQ'
};
const MAJOR_COLUMNS = ['ICC', 'ICI', 'IOC', 'ICA', 'ICE', 'ICQ'];

const CODE_RE_G = /\b([A-Z]{3})\s?(\d{4})\b/g;

/* =========================
   CONFIGURACIÓN POR DEFECTO
   (solo se usa para crear las hojas si no existen;
    después se edita directamente en las hojas)
========================= */
const DEFAULT_CFG = {};

DEFAULT_CFG[SH.CFG_PLANES] = [
  ['CARRERA', 'CATALOGO_DESDE', 'CATALOGO_HASTA', 'PLAN_ID', 'FAMILIA', 'ETIQUETA_MENSAJE', 'HOJA_CATALOGO', 'PERMITE_CT', 'COMENTARIO'],
  ['INGI, INGO, INGA', 202710, 999999, 'PE2027',      'PE2027', 'PE 2027',                   'CATALOGO PE2027', 'NO', ''],
  ['INGQ, INGE, INGC', 202610, 999999, 'PE2026',      'PE2026', 'PE 2026',                   'CATALOGO PE2026', 'NO', ''],
  ['INGI, INGO, INGA', 202610, 202709, 'PE2026',      'PE2026', 'PE 2026',                   'CATALOGO PE2026', 'NO', ''],
  ['INGC',             202210, 202420, 'PE2022_ICC',  'OLD',    'PE 2022',                   'CATALOGO OLD',    'SI', ''],
  ['INGC',             202510, 202520, 'PE2025_ICC',  'OLD',    'PE 2025/2026',              'CATALOGO OLD',    'SI', ''],
  ['INGA',             202210, 202520, 'PE2022_ICA',  'OLD',    'PE 2022',                   'CATALOGO OLD',    'SI', ''],
  ['INGO',             202210, 202520, 'PE2022_IOC',  'OLD',    'PE 2022',                   'CATALOGO OLD',    'SI', ''],
  ['INGI',             202310, 202520, 'PE2023_ICI',  'OLD',    'PE 2023',                   'CATALOGO OLD',    'SI', ''],
  ['INGE',             202010, 202520, 'PE2020_ICE',  'OLD',    'PE 2020',                   'CATALOGO OLD',    'SI', ''],
  ['ING',              202610, 999999, 'PC_ACTUAL',   'PE2027', 'Plan Común (plan nuevo)',   'CATALOGO PE2027', 'NO', ''],
  ['ING',              0,      202520, 'PC_ANTERIOR', 'OLD',    'Plan Común (plan anterior)', 'CATALOGO OLD',   'SI', '']
];

DEFAULT_CFG[SH.CFG_GENERAL] = [
  ['PARAMETRO', 'VALOR', 'DESCRIPCION'],
  ['PERIODO_REVISION', '', 'Período de toma de ramos a revisar (ej. 202710). Vacío = el más reciente de UG307 INSCRITOS. Si termina en 10 se exige el verano anterior (año-1 + 65).'],
  ['CATEGORIA_SOLICITUDES', 'Toma de Ramos', 'Categoría de Banner (Comunicación Alumno Facultad) citada en el mensaje al estudiante'],
  ['FECHA_LIMITE_SOLICITUDES', '', 'Plazo para solicitudes por canal alternativo. Puede ser texto ("jueves 04 de marzo") o una fecha.'],
  ['HOJAS_SOLO_EQUIVALENCIA', 'CATALOGO OLDER', 'Catálogos usados solo para reconocer equivalencias por título (separados por coma)'],
  ['PREFIJOS_INGENIERIA', 'ING,ICI,ICC,ICE,IOC,ICA,ICQ', 'Prefijos de cursos propios de la Facultad (para clasificar códigos no presentes)'],
  ['PREFIJO_HOMOLOGACION', 'HOMOLOGACION', 'Las hojas cuyo nombre empieza con este texto se leen como tablas de homologación'],
  ['HOMOLOGACIONES_EN_REQUISITOS', 'SI', 'SI = un curso homologado (excepto los de HOMOLOGACIONES NO EQUIVALENTES) también acredita requisitos'],
  ['REPORTAR_FLEXIBLES', 'SI', 'SI = los casos aceptados por LISTA_FLEXIBLE se informan como CUMPLE_POR_FLEXIBILIDAD (sin mensaje al estudiante)'],
  ['VALIDAR_MENCION', 'SI', 'SI = cursos de mención y electivos se validan contra la mención del alumno (UG101 + MENCIONES)'],
  ['UMBRAL_CUPOS_CRITICOS', '90%', 'Un NRC o una lista cruzada es crítico si inscritos / cupos >= este valor (hoja CUPOS CRITICOS POR NRC)'],
  ['UMBRAL_BAJA_INSCRIPCION', 10, 'Un curso (la LC completa si agrupa varios NRC; si no, el NRC) tiene baja inscripción si tiene MENOS inscritos que este valor (hoja BAJAS INSCRIPCIONES NRC)'],
  ['SOL_UMBRAL_DEMANDA', 2, 'Solicitudes especiales: N° de solicitudes válidas en un NRC desde el cual se destaca con color fuerte (si además queda sobre UMBRAL_CUPOS_CRITICOS)'],
  ['SOL_UMBRAL_TOPES', 2, 'Solicitudes especiales: N° de estudiantes con solicitud válida de tope entre un mismo par de asignaturas desde el cual se destaca'],
  ['SOL_RESUELTA_POR_ASIGNATURA', 'NO', 'SI = una solicitud también se da por resuelta si el alumno está inscrito en otro NRC de la misma asignatura (otra sección o lista cruzada)'],
  ['SOL_TIPOS_EVALUACION', 'EXAM,PRBA,EXON', 'Tipos de reunión del UG201 que se tratan como evaluaciones al calcular topes'],
  ['ESTADO_CATEGORIAS_SOLICITUDES', 'Sección Cerrada', 'Categorías de solicitudes especiales (separadas por coma) cuyas solicitudes válidas se suman en ESTADO NRC / CURSOS TRAS AUDITORIA'],
  ['FECHA_CIERRE_TOMA_RAMOS', '', 'Fecha de término de la toma de ramos. Desde esa fecha, la primera ejecución crea automáticamente el REPORTE DE CIERRE (archivo nuevo en Drive). Vacío = no se crea solo (usar el menú 3).'],
  ['REPORTE_CIERRE', 'SI', 'SI = crear el reporte de cierre automáticamente al llegar FECHA_CIERRE_TOMA_RAMOS. NO = solo con el menú 3.'],
  ['REPORTE_CIERRE_CARPETA_ID', '', 'ID o enlace de la carpeta de Drive donde guardar el reporte. Vacío = la carpeta del archivo de auditoría.'],
  ['REPORTE_CIERRE_EXPORTAR_XLSX', 'SI', 'SI = además del Google Sheets, guardar una copia .xlsx en la misma carpeta.'],
  ['REPORTE_CIERRE_PRIMER_ANO', 'ING1102, ING1103, ING1105, ING1106, ING1107, ING1108, ING1400', 'Códigos de primer año: en BAJA INSCRIPCIÓN se informan sin acción (se completan con los novatos).'],
  ['REPORTE_CIERRE_GENERADO', '', 'Lo completa el script con el enlace del reporte creado (automático o menú 3). Es el reporte que actualiza el menú 4. Borrar para que se cree otro en la próxima ejecución.'],
  ['REPORTE_CIERRE_ACTUALIZAR', 'NO', 'SI = cada ejecución posterior al cierre actualiza el reporte de REPORTE_CIERRE_GENERADO (casos nuevos, reabiertos y resueltos), conservando lo completado por el equipo. NO = solo con el menú 4.'],
  ['SOL_TIPOS_IGNORADOS', 'SOBR', 'Tipos de reunión del UG201 que no se consideran al calcular topes'],
  ['HOJA_HORARIO', 'HORARIO', 'Hoja con el horario de la Facultad (incluye evaluaciones). Si existe, manda sobre el UG201 para calcular topes; las diferencias se informan en DISCREPANCIAS HORARIO'],
  ['SOL_TIPOS_TOPE', 'CLAS,AYUD,LABT', 'Tipos de reunión regulares que cuentan para topes (los demás, salvo evaluaciones, se ignoran)'],
  ['SOL_TOPES_PERMITIDOS', 'AYUD-AYUD,CLAS-AYUD,LABT-AYUD,LABT-CLAS,LABT-LABT', 'Combinaciones de tope que se pueden autorizar (en cualquier orden). Las demás (ej. CLAS-CLAS) y los topes de evaluaciones dejan la solicitud NO VÁLIDA'],
  ['SOL_MAX_CREDITOS', 33, 'Máximo regular de créditos inscritos'],
  ['SOL_MAX_CREDITOS_EXCESO', 36, 'Máximo de créditos con solicitud de exceso (requiere haber aprobado todo el último año académico)'],
  ['SOL_PGAG_MIN_TOPE', '5,3', 'PGAG mínimo (UG305) para autorizar un tope superando SOL_MAX_CREDITOS']
];

DEFAULT_CFG[SH.CFG_EXCL] = [
  ['TIPO', 'VALOR', 'CATEGORIA', 'COMENTARIO'],
  ['PREFIJO', 'CEG', 'Formación general', ''],
  ['PREFIJO', 'FRM', 'Formación general', ''],
  ['PREFIJO', 'ASM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'EAM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'PBM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'CAM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'MEM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'NUM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'PSM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'KIM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'TOM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'PDM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'DEM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'ENM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'HIM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'EAD', 'Otra facultad / minor', ''],
  ['PREFIJO', 'CEM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'ADM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'FIM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'LIM', 'Otra facultad / minor', ''],
  ['PREFIJO', 'ECN', 'Otra facultad / minor', ''],
  ['CODIGO',  'ING9000', 'Ramo matrícula', ''],
  ['CODIGO',  'ING9001', 'Ramo matrícula', '']
];

DEFAULT_CFG[SH.CFG_EQUIV] = [
  ['CODIGO_A', 'CODIGO_B', 'COMENTARIO']
];

DEFAULT_CFG[SH.CFG_FLEX] = [
  ['TITULO', 'CARRERA', 'REQUISITOS PE2026', 'REQUISITOS PE2027', 'REQUISITO MINIMO PARA AUTORIZACION', 'SEMESTRE PE2026', 'SEMESTRE PE2027']
];

DEFAULT_CFG[SH.CFG_NOEQ] = [
  ['CODIGOS A', 'CODIGOS B', 'DESCRIPCION'],
  ['ING1100/ING1101', 'ING1107/ING1108', 'Álgebra e Introducción al Cálculo ≠ Introducción al Cálculo / Introducción al Álgebra y Geometría'],
  ['ING2201', 'ING2206', 'Probabilidades y Estadística ≠ Estadística Aplicada'],
  ['ING1204', 'ING2106', 'Biología de los Microorganismos ≠ Teoría de Probabilidades']
];

/* Plantillas de hojas de datos que se crean vacías con "Crear hojas necesarias" */
const TEMPLATE_HEADERS = {
  ELECTIVOS: ['TIPO', 'ESPECIALIDAD', 'PE', 'CUPOS TOTALES', 'CUPOS DISPONIBLES PERIODO DE AJUSTE', 'NRC', 'CODIGO', 'TITULO', 'REQUISITO', 'MENCION', 'PLAN SEGUN DOCUMENTO (referencia)'],
  CATALOGO: ['CODIGO', 'MATERIA', 'CURSO', 'TITULO', 'Plan Común', 'ICI', 'IOC', 'ICE', 'ICC', 'ICA', 'ICQ', 'Requisitos'],
  HOMOLOGACION: ['PE 2027', '', 'PE 2026', '', 'PE 2022', '', 'PE 2016', '']
};

DEFAULT_CFG[SH.CFG_MENC] = [
  ['CARRERA', 'MENCION', 'IDENTIFICADOR', 'NOMBRES EN UG101 (separados por ;)'],
  ['INGI', 'GOP',  'g', 'Gestion de Operaciones; Gestión de Operaciones'],
  ['INGI', 'FIN',  'f', 'Ingeniería Financiera; Finanzas'],
  ['INGI', 'ADAT', 'a', 'Analítica de Datos'],
  ['INGO', 'DPI',  'i', 'Des. Proyec de Infraestructura; Desarrollo de Proyectos de Infraestructura'],
  ['INGO', 'ESTR', 'e', 'Estructuras']
];

/* =========================
   TIPOS DE CASO
========================= */
const ISSUE_ORDER = {
  REQUISITOS_FALTANTES: 1,
  CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS: 2,
  CODIGO_PLAN_INCORRECTO: 3,
  CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO: 4,
  CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD: 5,
  CURSO_NO_PERTENECE_A_SU_PLAN: 6,
  CURSO_DE_OTRA_MENCION: 7,
  ELECTIVO_NO_PERMITIDO: 8,
  REQUISITO_EN_VERANO: 9,
  CUMPLE_POR_FLEXIBILIDAD: 10
};
/* Código incorrecto pero el alumno puede quedar en el código correcto:
   se cambia al NRC correcto (cupos, solicitudes especiales). */
const CODIGO_INCORRECTO_FACTIBLE_ = new Set([
  'CODIGO_PLAN_INCORRECTO',
  'CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD',
  'CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO'
]);
const ISSUES_WITH_MESSAGE = new Set(['REQUISITOS_FALTANTES', 'CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS',
  'REQUISITO_EN_VERANO', 'CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO']);
/* Requisito que se está cursando en verano: se elimina igual, con un mensaje que lo explica */
const ISSUES_VERANO_ = new Set(['REQUISITO_EN_VERANO', 'CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO']);

/* =========================
   ENCABEZADOS DE SALIDA
========================= */
const MAIN_HEADERS_GENERATED = [
  'SEGUIMIENTO', 'PRIMERA DETECCION',
  'CARRERA', 'MENCION', 'CATALOGO', 'PLAN DEL ALUMNO', 'NRC INSCRITO', 'NRC CORRECTO',
  'CODIGO INSCRITO', 'TITULO INSCRITO', 'ISSUE_TYPE', 'CODIGO_ESPERADO_PLAN',
  'EN LISTA FLEXIBLE', 'SCT APROBADOS',
  'REQUISITOS PLAN ALUMNO', 'REQUISITOS PLAN ALTERNO',
  'DETALLE INCUMPLIMIENTO FINAL', 'INFO VERANO', 'REQUISITOS FALTANTES (CODIGOS)',
  'CASO_ID', 'MENSAJE PARA ESTUDIANTE'
];

/* Columnas generadas por versiones anteriores: no se tratan como manuales. */
const LEGACY_GENERATED_HEADERS = [
  'MISSING_CODES_JSON', 'MISSING_TITLES_JSON', 'MISSING_CODES_ALT_JSON', 'MISSING_TITLES_ALT_JSON',
  'PASO2_CAPP_APROBADO', 'PASO2_CODIGO_ALTERNATIVO_APROBADO', 'PASO2_NOTAS', 'PRIMERA DETECCIÓN',
  // columnas de v3-v7 que ya no se muestran
  'NRC', 'TITULO_ESPERADO_PLAN', 'ELECTIVO_EN_POOL', 'ELECTIVO_PE',
  'ELECTIVO_ESPECIALIDAD_OK', 'REQUISITOS PLAN ALUMNO (RAW)', 'REQUISITOS PLAN ALTERNO (RAW)',
  'NOTAS EQUIVALENCIAS'
];

const HIST_HEADERS_FIXED = [
  'CASO_ID', 'RUT', 'CARRERA', 'PLAN DEL ALUMNO', 'NRC', 'CODIGO INSCRITO', 'TITULO INSCRITO',
  'ISSUE_TYPE', 'NRC CORRECTO', 'CODIGO_ESPERADO_PLAN',
  'ESTADO_CASO', 'PRIMERA_DETECCION', 'ULTIMA_DETECCION',
  'FECHA_RESOLUCION', 'MOTIVO_RESOLUCION', 'FECHA_REAPERTURA', 'CAMBIOS_ISSUE'
];

/* =========================
   MENÚ
========================= */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Auditoría')
    .addItem('1. Crear hojas necesarias', 'crearHojasNecesarias')
    .addItem('2. ▶ Ejecutar auditoría completa', 'ejecutarAuditoria')
    .addItem('3. Generar reporte de cierre (archivo nuevo)', 'generarReporteCierre')
    .addItem('4. Actualizar reporte de cierre (mantiene lo completado)', 'actualizarReporteCierre')
    .addToUi();
}

/**
 * Crea las hojas que el script necesita y que aún no existen. Nunca
 * modifica ni borra una hoja existente.
 *   - Configuración con valores por defecto: CONFIG_PLANES, CONFIG_GENERAL,
 *     EXCLUSIONES, EQUIVALENCIAS, LISTA_FLEXIBLE, MENCIONES,
 *     HOMOLOGACIONES NO EQUIVALENTES.
 *   - Tablas de datos vacías con encabezado: ELECTIVOS, las hojas de
 *     catálogo de CONFIG_PLANES y una plantilla de homologación.
 *   - Hojas de reportes vacías con su nombre estándar.
 */
function crearHojasNecesarias() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = ensureConfigSheets_(ss);

  const addSheet = (name, header) => {
    if (ss.getSheetByName(name)) return;
    const sh = ss.insertSheet(name);
    if (header && header.length) {
      sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    created.push(`se creó ${name}`);
  };

  addSheet(SH.ELECTIVOS, TEMPLATE_HEADERS.ELECTIVOS);
  for (const p of readPlansConfig_(ss)) addSheet(p.hoja, TEMPLATE_HEADERS.CATALOGO);
  for (const name of general_equivalenceSheets_(ss)) addSheet(name, TEMPLATE_HEADERS.CATALOGO);

  const prefix = readGeneralConfig_(ss).prefijoHomologacion;
  const hasHomolog = ss.getSheets().some(sh => normalizeTitle_(sh.getName()).startsWith(normalizeTitle_(prefix) + ' '));
  if (!hasHomolog) addSheet(`${prefix} (CARRERA)`, TEMPLATE_HEADERS.HOMOLOGACION);

  for (const name of [SH.R_INSCRITOS, SH.R_VERANO, SH.R_CUMPLIMIENTO, SH.R_CAPP, SH.R_NRC, SH.R_VIGENTES, SH.R_PROMEDIOS]) {
    const legacy = Object.values(REPORTS).find(r => r.names[0] === name);
    const hasLegacy = legacy && legacy.names.slice(1).some(n => ss.getSheetByName(n));
    if (!hasLegacy) addSheet(name, null);
  }
  addSheet(SH.R_SOLICITUDES, null);
  addSheet(SH.R_CAF, CAF_HEADERS_);

  const msg = created.length
    ? 'Hojas creadas o completadas:\n• ' + created.join('\n• ')
    : 'No faltaba ninguna hoja.';
  try {
    SpreadsheetApp.getUi().alert('Crear hojas necesarias', msg, SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (e) {
    ss.toast(msg, 'Crear hojas necesarias', 10);
  }
  return created;
}

function general_equivalenceSheets_(ss) {
  return readGeneralConfig_(ss).hojasSoloEquivalencia;
}

/* =========================
   PUNTO DE ENTRADA ÚNICO
========================= */
function ejecutarAuditoria() {
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(30000)) {
    throw new Error('Ya hay una auditoría en ejecución. Intenta nuevamente en unos minutos.');
  }

  try {
    const t0 = Date.now();
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const createdCfg = ensureConfigSheets_(ss);
    const ctx = loadContext_(ss);
    const result = analyze_(ctx);
    result.alerts.push(...controlAlerts_(ctx));
    result.solicitudes = analyzeSolicitudes_(ss, ctx, result);
    if (result.solicitudes.disponible) result.alerts.push(...result.solicitudes.alerts);
    const tracking = applyTracking_(ss, ctx, result);

    writeMainOutput_(ss, result, tracking);
    writeNoPlanOutput_(ss, result);
    writeNrcCorrectosOutput_(ss, result);
    writeCambiosOutput_(ss, ctx, tracking);
    writeCappOutput_(ss, result);
    writeSctControlOutput_(ss, ctx);
    const cupos = analyzeCupos_(ctx, result, result.solicitudes.validasPorNrc);
    writeCuposOutput_(ss, ctx, cupos);
    const bajas = analyzeBajas_(ctx, cupos);
    writeBajasOutput_(ss, bajas);
    completarSolicitudesConCupos_(result.solicitudes, cupos, ctx);
    writeSolicitudesOutputs_(ss, result.solicitudes);
    writeDiscrepanciasHorario_(ss, result.solicitudes);
    const estado = analyzeEstadoTrasAuditoria_(ctx, result);
    writeEstadoOutputs_(ss, estado);

    const secs = Math.round((Date.now() - t0) / 1000);
    writeResumenOutput_(ss, ctx, result, tracking, createdCfg, secs, cupos, bajas, estado);

    // Reporte de cierre (una vez, desde FECHA_CIERRE_TOMA_RAMOS)
    SpreadsheetApp.flush();
    const rc = reporteCierreAutomatico_(ss, ctx);
    if (rc) {
      const shR = ss.getSheetByName(SH.OUT_RESUMEN);
      shR.insertRowsBefore(2, 1);
      shR.getRange(2, 1, 1, 2).setNumberFormat('@').setValues([rc]).setFontWeight('bold');
    }

    ss.toast(
      `Casos abiertos: ${result.cases.length} · nuevos hoy: ${tracking.newToday} · ` +
      `resueltos hoy: ${tracking.resolvedToday} · ${solicitudesToastText_(result.solicitudes)} · ${secs}s`,
      'Auditoría completada',
      10
    );
  } finally {
    lock.releaseLock();
  }
}

/**
 * Controles previos que deben revisarse antes de actuar sobre los resultados:
 * lectura de menciones del UG101 y fecha límite citada en el mensaje.
 */
function controlAlerts_(ctx) {
  const alerts = [];
  const g = ctx.general;

  // Menciones
  if (g.validarMencion && ctx.hasAlumnos) {
    if (!ctx.mencionCols || !ctx.mencionCols.length) {
      alerts.push(['UG101 SIN COLUMNA DE MENCION', SH.R_VIGENTES,
        'No se encontró MENCION, MENCION 1 ni MENCION 2: no se validan cursos de mención ni electivos por mención, ' +
        'y los casos de mención abiertos se darán por resueltos. Revisar el formato del UG101 antes de actuar.']);
    } else if (ctx.mencionByRut.size === 0) {
      alerts.push(['MENCIONES NO RECONOCIDAS', `columnas: ${ctx.mencionCols.join(', ')}`,
        'El UG101 trae columnas de mención, pero ninguna coincide con la hoja MENCIONES: revisar los nombres en MENCIONES.']);
    }
  }

  // Fecha límite del mensaje al estudiante
  if (!g.fechaLimiteDefinida) {
    alerts.push(['FECHA LIMITE SIN DEFINIR', 'FECHA_LIMITE_SOLICITUDES',
      'El mensaje al estudiante dirá "(fecha por definir)". Completar el parámetro en CONFIG_GENERAL.']);
  } else if (g.fechaLimiteDate) {
    const lim = dateKey_(g.fechaLimiteDate);
    if (lim < ctx.todayKey) {
      alerts.push(['FECHA LIMITE VENCIDA', lim,
        `FECHA_LIMITE_SOLICITUDES (${g.fechaLimite}) es anterior a hoy y se cita en el mensaje al estudiante. Actualizarla en CONFIG_GENERAL antes de enviar mensajes.`]);
    }
  }
  return alerts;
}

/* =========================
   CONFIGURACIÓN
========================= */
function ensureConfigSheets_(ss) {
  const created = [];
  for (const name of [SH.CFG_PLANES, SH.CFG_GENERAL, SH.CFG_EXCL, SH.CFG_EQUIV, SH.CFG_FLEX, SH.CFG_MENC, SH.CFG_NOEQ]) {
    if (ss.getSheetByName(name)) continue;
    const values = DEFAULT_CFG[name];
    const sh = ss.insertSheet(name);
    sh.getRange(1, 1, values.length, values[0].length).setValues(values);
    sh.getRange(1, 1, 1, values[0].length).setFontWeight('bold');
    sh.setFrozenRows(1);
    created.push(`se creó ${name}`);
  }
  const added = ensureGeneralParams_(ss);
  return created.concat(added);
}

/** Agrega a CONFIG_GENERAL los parámetros nuevos que aún no existan. */
function ensureGeneralParams_(ss) {
  const sh = ss.getSheetByName(SH.CFG_GENERAL);
  const data = sh.getDataRange().getValues();
  const have = new Set(data.map(r => asText_(r[0]).trim().toUpperCase()));
  const missing = DEFAULT_CFG[SH.CFG_GENERAL].slice(1).filter(r => !have.has(r[0]));
  if (missing.length) sh.getRange(data.length + 1, 1, missing.length, 3).setValues(missing);
  return missing.map(r => `${SH.CFG_GENERAL}: se agregó ${r[0]}`);
}

function readGeneralConfig_(ss) {
  const data = mustGetSheet_(ss, SH.CFG_GENERAL).getDataRange().getValues();
  const map = new Map();
  const dates = new Map();
  for (let i = 1; i < data.length; i++) {
    const k = asText_(data[i][0]).trim().toUpperCase();
    if (!k) continue;
    const v = data[i][1];
    if (v instanceof Date) dates.set(k, v);
    map.set(k, v instanceof Date ? formatFechaEs_(v) : asText_(v).trim());
  }
  const get = (k, def) => (map.has(k) && map.get(k) !== '') ? map.get(k) : def;
  const yes = (k, def) => /^S/i.test(get(k, def));

  return {
    raw: map,
    periodoRevision: get('PERIODO_REVISION', ''),
    categoriaSolicitudes: get('CATEGORIA_SOLICITUDES', 'Toma de Ramos'),
    fechaLimite: get('FECHA_LIMITE_SOLICITUDES', '(fecha por definir)'),
    fechaLimiteDate: dates.get('FECHA_LIMITE_SOLICITUDES') || null,
    fechaLimiteDefinida: get('FECHA_LIMITE_SOLICITUDES', '') !== '',
    fechaCierreDate: dates.get('FECHA_CIERRE_TOMA_RAMOS') || parseFechaTexto_(get('FECHA_CIERRE_TOMA_RAMOS', '')),
    reporteCierre: yes('REPORTE_CIERRE', 'SI'),
    reporteCarpetaId: (m => m ? m[1] : get('REPORTE_CIERRE_CARPETA_ID', ''))(get('REPORTE_CIERRE_CARPETA_ID', '').match(/folders\/([\w-]+)/)),
    reporteXlsx: yes('REPORTE_CIERRE_EXPORTAR_XLSX', 'SI'),
    reportePrimerAno: get('REPORTE_CIERRE_PRIMER_ANO', 'ING1102, ING1103, ING1105, ING1106, ING1107, ING1108, ING1400'),
    reporteGenerado: get('REPORTE_CIERRE_GENERADO', ''),
    reporteActualizar: yes('REPORTE_CIERRE_ACTUALIZAR', 'NO'),
    hojasSoloEquivalencia: splitList_(get('HOJAS_SOLO_EQUIVALENCIA', '')),
    prefijosIngenieria: new Set(splitList_(get('PREFIJOS_INGENIERIA', 'ING,ICI,ICC,ICE,IOC,ICA,ICQ')).map(x => x.toUpperCase())),
    prefijoHomologacion: get('PREFIJO_HOMOLOGACION', 'HOMOLOGACION'),
    homologacionesEnRequisitos: yes('HOMOLOGACIONES_EN_REQUISITOS', 'SI'),
    reportarFlexibles: yes('REPORTAR_FLEXIBLES', 'SI'),
    validarMencion: yes('VALIDAR_MENCION', 'SI'),
    umbralCupos: parsePercent_(get('UMBRAL_CUPOS_CRITICOS', '90%'), 0.9),
    umbralBajas: (() => { const n = toNumberStrict_(get('UMBRAL_BAJA_INSCRIPCION', '10')); return isNaN(n) || n <= 0 ? 10 : n; })()
  };
}

/** "2026-12-17", "17-12-2026" o "17/12/2026" -> Date (o null). */
function parseFechaTexto_(s) {
  const t = asText_(s).trim();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = t.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  return null;
}

/** "jueves 04 de marzo" */
function formatFechaEs_(d) {
  const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
    'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const tz = Session.getScriptTimeZone();
  const y = Number(Utilities.formatDate(d, tz, 'yyyy'));
  const m = Number(Utilities.formatDate(d, tz, 'MM'));
  const day = Number(Utilities.formatDate(d, tz, 'dd'));
  const dow = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
  return `${dias[dow]} ${String(day).padStart(2, '0')} de ${meses[m - 1]}`;
}

/** "90%", "90", "0,9" o 0.9 -> 0.9 */
function parsePercent_(v, def) {
  const n = toNumberStrict_(asText_(v).replace('%', ''));
  if (isNaN(n) || n <= 0) return def;
  return n > 1 ? n / 100 : n;
}

function readPlansConfig_(ss) {
  const data = mustGetSheet_(ss, SH.CFG_PLANES).getDataRange().getValues();
  const h = headerIndex_(data[0]);
  const c = {
    carrera: mustCol_(h, 'CARRERA'),
    desde: mustCol_(h, 'CATALOGO_DESDE'),
    hasta: mustCol_(h, 'CATALOGO_HASTA'),
    id: mustCol_(h, 'PLAN_ID'),
    familia: mustCol_(h, 'FAMILIA'),
    etiqueta: mustCol_(h, 'ETIQUETA_MENSAJE'),
    hoja: mustCol_(h, 'HOJA_CATALOGO'),
    ct: findColOneOf_(h, ['PERMITE_CT'])
  };

  const rows = [];
  for (let i = 1; i < data.length; i++) {
    const r = data[i];
    const id = asText_(r[c.id]).trim().replace(/\s+/g, '');
    if (!id) continue;
    const hoja = asText_(r[c.hoja]).trim();
    if (!hoja) throw new Error(`${SH.CFG_PLANES}: el plan ${id} no tiene HOJA_CATALOGO.`);
    const familia = asText_(r[c.familia]).trim().toUpperCase().replace(/\s+/g, '');
    const ctRaw = c.ct === null ? '' : asText_(r[c.ct]).trim();
    const carreras = splitList_(asText_(r[c.carrera])).map(x => x.toUpperCase());
    for (const carrera of (carreras.length ? carreras : ['*'])) {
      rows.push({
        carrera,
        desde: toNumberStrict_(r[c.desde]),
        hasta: toNumberStrict_(r[c.hasta]),
        id,
        familia,
        etiqueta: asText_(r[c.etiqueta]).trim() || id,
        hoja,
        permiteCt: ctRaw ? /^S/i.test(ctRaw) : familia === 'OLD'
      });
    }
  }
  if (!rows.length) throw new Error(`${SH.CFG_PLANES} no tiene planes configurados.`);
  return rows;
}

/** Plan de un alumno: primero reglas de su carrera, luego reglas "*". */
function resolvePlan_(plans, carrera, catalog) {
  const car = asText_(carrera).trim().toUpperCase();
  const cat = catalogNumber_(catalog);
  if (isNaN(cat)) return null;

  const fits = p =>
    (isNaN(p.desde) || cat >= p.desde) &&
    (isNaN(p.hasta) || cat <= p.hasta);

  for (const p of plans) if (p.carrera !== '*' && p.carrera === car && fits(p)) return p;
  for (const p of plans) if (p.carrera === '*' && fits(p)) return p;
  return null;
}

function readExclusions_(ss) {
  const data = mustGetSheet_(ss, SH.CFG_EXCL).getDataRange().getValues();
  const byCode = new Map();
  const byPrefix = [];
  for (let i = 1; i < data.length; i++) {
    const tipo = asText_(data[i][0]).trim().toUpperCase();
    const valor = cleanCode_(data[i][1]);
    const cat = asText_(data[i][2]).trim() || 'Excluido';
    if (!valor) continue;
    if (tipo.startsWith('COD')) byCode.set(valor, cat);
    else byPrefix.push({ prefix: valor, cat });
  }
  byPrefix.sort((a, b) => b.prefix.length - a.prefix.length);
  return { byCode, byPrefix };
}

function exclusionCategory_(excl, code) {
  if (excl.byCode.has(code)) return excl.byCode.get(code);
  for (const p of excl.byPrefix) if (code.startsWith(p.prefix)) return p.cat;
  return null;
}

function readEquivalencias_(ss) {
  const data = mustGetSheet_(ss, SH.CFG_EQUIV).getDataRange().getValues();
  const pairs = [];
  for (let i = 1; i < data.length; i++) {
    const a = cleanCode_(data[i][0]);
    const b = cleanCode_(data[i][1]);
    if (a && b && a !== b) pairs.push([a, b]);
  }
  return pairs;
}

/**
 * LISTA_FLEXIBLE: columna TITULO (o la columna A si no hay encabezado
 * TITULO) y, opcional, una columna cuyo encabezado contenga "MINIMO".
 */
function readFlexRows_(ss) {
  const data = mustGetSheet_(ss, SH.CFG_FLEX).getDataRange().getValues();
  if (!data.length) return [];
  const hdr = data[0].map(x => normalizeTitle_(x));
  let cTit = hdr.indexOf('TITULO');
  if (cTit < 0) cTit = 0;
  const cMin = hdr.findIndex(x => x.indexOf('MINIMO') !== -1);
  // Columnas "REQUISITOS PE2026", "REQUISITOS PE2027"... -> familia del plan
  const reqCols = [];
  hdr.forEach((x, j) => {
    const m = x.match(/^REQUISITOS?\s+(PE\s*\d{4})$/);
    if (m) reqCols.push({ col: j, familia: m[1].replace(/\s+/g, '') });
  });
  const out = [];
  for (let i = 1; i < data.length; i++) {
    const t = asText_(data[i][cTit]).trim();
    if (!t) continue;
    const reqs = reqCols
      .map(rc => ({ familia: rc.familia, req: asText_(data[i][rc.col]).trim() }))
      .filter(x => x.req);
    out.push({ title: t, minimo: cMin >= 0 ? asText_(data[i][cMin]).trim() : '', reqs });
  }
  return out;
}

/** HOMOLOGACIONES NO EQUIVALENTES: pares (a, b) que no se consideran equivalentes. */
function readNoEquivalentes_(ss) {
  const pairs = new Set();
  const sh = ss.getSheetByName(SH.CFG_NOEQ);
  if (!sh) return pairs;
  const data = sh.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    const a = extractCodes_(data[i][0]);
    const b = extractCodes_(data[i][1]);
    for (const x of a) for (const y of b) {
      if (x === y) continue;
      pairs.add(`${x}|${y}`);
      pairs.add(`${y}|${x}`);
    }
  }
  return pairs;
}

/** MENCIONES: carrera -> identificadores y nombres en UG101. */
function readMenciones_(ss) {
  const sh = ss.getSheetByName(SH.CFG_MENC);
  const byCarrera = new Map();
  if (!sh) return { byCarrera };
  const data = sh.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    const car = asText_(data[i][0]).trim().toUpperCase();
    const men = asText_(data[i][1]).trim().toUpperCase();
    const id = asText_(data[i][2]).trim().toLowerCase();
    if (!car || !men) continue;
    let e = byCarrera.get(car);
    if (!e) { e = { ids: new Map(), byName: new Map() }; byCarrera.set(car, e); }
    if (id) e.ids.set(id, men);
    e.byName.set(normalizeTitle_(men), men);
    for (const alias of asText_(data[i][3]).split(/[;|]+/)) {
      const a = normalizeTitle_(alias);
      if (a) e.byName.set(a, men);
    }
  }
  return { byCarrera };
}

/** Mención de un alumno a partir del texto de UG101 (puede traer varias separadas por coma). */
function resolveMencion_(menciones, carrera, raw) {
  const e = menciones.byCarrera.get(asText_(carrera).trim().toUpperCase());
  if (!e) return '';
  for (const part of asText_(raw).split(/[,;|]+/)) {
    const m = e.byName.get(normalizeTitle_(part));
    if (m) return m;
  }
  return '';
}

/**
 * Hojas de homologación: cada fila relaciona los códigos que aparecen en
 * ella (una columna por plan). Relación de un paso: un código queda
 * homologado con los códigos de sus mismas filas.
 */
function readHomologaciones_(ss, prefix, noEq) {
  const index = new Map();
  const sheets = [];
  const p = normalizeTitle_(prefix);
  if (!p) return { index, sheets };
  for (const sh of ss.getSheets()) {
    const nm = normalizeTitle_(sh.getName());
    if (!nm.startsWith(p) || nm === normalizeTitle_(SH.CFG_NOEQ)) continue;
    sheets.push(sh.getName());
    const data = sh.getDataRange().getValues();
    for (const row of data) {
      const codes = new Set();
      for (const cell of row) for (const c of extractCodes_(cell)) codes.add(c);
      if (codes.size < 2) continue;
      for (const a of codes) {
        let s = index.get(a);
        if (!s) { s = new Set(); index.set(a, s); }
        for (const b of codes) if (b !== a && !(noEq && noEq.has(`${a}|${b}`))) s.add(b);
      }
    }
  }
  return { index, sheets };
}

function extractCodes_(v) {
  const out = [];
  const s = asText_(v).toUpperCase().replace(/ /g, ' ');
  CODE_RE_G.lastIndex = 0;
  let m;
  while ((m = CODE_RE_G.exec(s)) !== null) out.push(m[1] + m[2]);
  return out;
}

/* =========================
   CARGA DE DATOS
========================= */
function loadContext_(ss) {
  const now = runDate_();
  const todayKey = dateKey_(now);

  const general = readGeneralConfig_(ss);
  const plans = readPlansConfig_(ss);
  const excl = readExclusions_(ss);
  const menciones = readMenciones_(ss);
  const noEq = readNoEquivalentes_(ss);
  const homolog = readHomologaciones_(ss, general.prefijoHomologacion, noEq);

  // Reportes de Banner
  const inputs = loadInputs_(ss, general);

  // Catálogos de los planes (uno por hoja, aunque varios planes la compartan)
  const catalogs = new Map();
  const missingCatalogs = new Map();   // hoja -> [PLAN_ID]
  for (const p of plans) {
    if (catalogs.has(p.hoja)) continue;
    const sh = ss.getSheetByName(p.hoja);
    if (!sh) {
      if (!missingCatalogs.has(p.hoja)) missingCatalogs.set(p.hoja, new Set());
      missingCatalogs.get(p.hoja).add(p.id);
      continue;
    }
    catalogs.set(p.hoja, buildCatalogIndex_(sh, p.hoja));
  }
  if (!catalogs.size) throw new Error(`${SH.CFG_PLANES}: no existe ninguna de las hojas de catálogo configuradas.`);
  for (const [hoja, ids] of missingCatalogs.entries()) {
    inputs.alerts.push(['CATALOGO NO CARGADO', hoja,
      `No existe la hoja "${hoja}" (plan ${Array.from(ids).join(', ')}). Los alumnos de ese plan no se validan hasta agregarla.`]);
  }
  const planCatalogs = Array.from(catalogs.values());

  const equivOnly = [];
  for (const name of general.hojasSoloEquivalencia) {
    if (catalogs.has(name)) continue;
    const sh = ss.getSheetByName(name);
    if (sh) equivOnly.push(buildCatalogIndex_(sh, name));
  }

  const courseEquivalence = buildCourseEquivalenceIndex_(
    planCatalogs.concat(equivOnly),
    readEquivalencias_(ss),
    general.homologacionesEnRequisitos ? homolog.index : null,
    noEq
  );

  const flex = buildFlexIndex_(readFlexRows_(ss), planCatalogs);

  const electivos = buildElectivosIndex_(mustGetSheet_(ss, SH.ELECTIVOS), menciones);
  const nrcIndex = buildNrcPorPeriodoIndex_(inputs.nrc, inputs.period);
  const cum = buildCumplimientoIndex_(inputs.cumplimiento);

  const extraApproved = inputs.capp ? buildCappApprovedIndex_(inputs.capp) : new Map();
  // CODIGO ALTERNATIVO (si la columna existe en el cumplimiento de malla)
  for (const [rut, codes] of cum.altApprovedByRut.entries()) {
    let m = extraApproved.get(rut);
    if (!m) { m = new Map(); extraApproved.set(rut, m); }
    for (const c of codes) if (!m.has(c)) m.set(c, 'CODIGO ALTERNATIVO');
  }
  // Curso efectivamente cursado y aprobado (MATERIA+CURSO del RA311) cuando
  // difiere de la REGLA: respaldo ante reglas con formatos no previstos.
  for (const [rut, codes] of cum.cursadoApprovedByRut.entries()) {
    let m = extraApproved.get(rut);
    if (!m) { m = new Map(); extraApproved.set(rut, m); }
    for (const c of codes) if (!m.has(c)) m.set(c, 'CURSO CURSADO RA311');
  }

  // Carrera y mención: UG101 (alumnos vigentes) si está disponible; si no, RA311.
  const carreraByRut = new Map(cum.carreraByRut);
  const mencionByRut = new Map();
  const mencionCols = inputs.alumnos ? (inputs.alumnos.mencionCols || []) : [];
  if (inputs.alumnos) {
    const h = headerIndex_(inputs.alumnos[0]);
    for (let i = 1; i < inputs.alumnos.length; i++) {
      const r = inputs.alumnos[i];
      const rut = cleanRut_(r[h.get('RUT')]);
      const car = asText_(r[h.get('CARRERA')]).trim();
      if (!rut) continue;
      if (car) carreraByRut.set(rut, car);
      const men = resolveMencion_(menciones, car || carreraByRut.get(rut), r[h.get('MENCION')]);
      if (men) mencionByRut.set(rut, men);
    }
  }

  const ramos = readEnrollments_(inputs.ramos);
  const verano = inputs.verano
    ? readEnrollments_(inputs.verano)
    : { rows: [], codesByRut: new Map(), nrcsByRut: new Map(), creditosByRut: new Map() };

  // PGAG (UG305) y reprobados por período (RA307)
  const pgagByRut = new Map();
  if (inputs.promedios) {
    for (let i = 1; i < inputs.promedios.length; i++) {
      const rut = cleanRut_(inputs.promedios[i][0]);
      const v = toNumberStrict_(inputs.promedios[i][1]);
      if (rut && !isNaN(v)) pgagByRut.set(rut, v);
    }
  }
  const reprobadosByRut = new Map();   // rut -> [{ per, code, nota }]
  if (inputs.capp) {
    const hc = headerIndex_(inputs.capp[0]);
    for (let i = 1; i < inputs.capp.length; i++) {
      const r = inputs.capp[i];
      const nota = asText_(r[hc.get('NOTA')]).trim().toUpperCase();
      const n = toNumberStrict_(nota.replace(',', '.'));
      const rep = (/^\d/.test(nota) && !isNaN(n) && n < 4) || nota === 'REP' || nota === 'N';
      if (!rep) continue;
      const rut = cleanRut_(r[hc.get('RUT')]);
      if (!reprobadosByRut.has(rut)) reprobadosByRut.set(rut, []);
      reprobadosByRut.get(rut).push({ per: cleanCatalog_(r[hc.get('PERIODO CURSADO')]), code: cleanCode_(r[hc.get('CODIGO')]), nota });
    }
  }

  return {
    now, todayKey, general, plans, excl, menciones, homolog, noEqCount: noEq.size / 2,
    catalogs, planCatalogs, courseEquivalence, flex,
    electivos, nrcIndex, nrcData: inputs.nrc, cum, extraApproved, carreraByRut, mencionByRut,
    ramos, verano,
    period: inputs.period,
    summerPeriod: inputs.summerPeriod,
    sources: inputs.sources,
    inputAlerts: inputs.alerts,
    hasAlumnos: !!inputs.alumnos,
    mencionCols,
    pgagByRut, hasPromedios: !!inputs.promedios, reprobadosByRut, hasCapp: !!inputs.capp
  };
}

/** data: tabla canónica [encabezado, ...filas] (ver normalizeRamos_). */
function readEnrollments_(data) {
  const out = { rows: [], codesByRut: new Map(), nrcsByRut: new Map(), creditosByRut: new Map() };
  if (!data || data.length < 2) return out;

  const h = headerIndex_(data[0]);
  const cRut = h.get('RUT'), cCod = h.get('CODIGO'), cCat = h.get('CATALOGO');
  const cTit = h.get('TITULO'), cNrc = h.get('NRC'), cCred = h.get('CREDITOS');
  const credVisto = new Set();

  for (let i = 1; i < data.length; i++) {
    const r = data[i];
    const rut = cleanRut_(r[cRut]);
    const code = cleanCode_(r[cCod]);
    if (!rut || !code) continue;

    const row = {
      rut,
      code,
      catalog: cleanCatalog_(r[cCat]),
      title: asText_(r[cTit]).trim(),
      nrc: cleanNrc_(r[cNrc])
    };
    out.rows.push(row);

    let s = out.codesByRut.get(rut);
    if (!s) { s = new Set(); out.codesByRut.set(rut, s); }
    s.add(code);

    let n = out.nrcsByRut.get(rut);
    if (!n) { n = new Set(); out.nrcsByRut.set(rut, n); }
    if (row.nrc) n.add(row.nrc);

    // Créditos inscritos (un NRC una vez)
    const cr = cCred === undefined ? NaN : toNumberStrict_(r[cCred]);
    const kc = `${rut}|${row.nrc || code}`;
    if (!isNaN(cr) && !credVisto.has(kc)) { credVisto.add(kc); out.creditosByRut.set(rut, (out.creditosByRut.get(rut) || 0) + cr); }
  }
  return out;
}

/* =========================
   REPORTES DE ENTRADA
   Se buscan, en orden: la hoja con nombre estándar, la hoja con nombre
   antiguo y, por último, cualquier hoja cuyo título (primeras filas)
   contenga el código del reporte.
========================= */
const REPORTS = {
  UG307: { label: 'UG307 - Ramos Inscritos por Periodo', key: ['RUT', 'NRC'], names: [SH.R_INSCRITOS, SH.RAMOS] },
  UG307V: { label: 'UG307 - Ramos Inscritos (verano)', key: ['RUT', 'NRC'], names: [SH.R_VERANO, SH.VERANO] },
  RA311: { label: 'RA311 - Cumplimiento de Malla', key: ['RUT', 'CREDITOS'], names: [SH.R_CUMPLIMIENTO, SH.CUMPLIMIENTO] },
  RA307: { label: 'RA307 - CAPP Adicional', key: ['RUT', 'NOTA'], names: [SH.R_CAPP, SH.CAPP_ADICIONAL] },
  UG201: { label: 'UG201 - Listado de NRC por Periodo', key: ['NRC', 'PERIODO'], names: [SH.R_NRC, SH.NRC] },
  UG101: { label: 'UG101 - Listado Alumnos Vigentes', key: ['RUT', 'CARRERA'], names: [SH.R_VIGENTES, SH.VIGENTES_OLD] },
  UG305: { label: 'UG305 - Reporte Alumnos con Promedio y Catálogo', key: ['RUT', 'PROMEDIO RAMOS APROBADOS'], names: [SH.R_PROMEDIOS] }
};

function loadInputs_(ss, general) {
  const alerts = [];
  const sources = [];
  let titled = null;   // hojas detectadas por título (se calcula solo si hace falta)

  const find = code => {
    const def = REPORTS[code];
    for (const name of def.names) {
      const sh = ss.getSheetByName(name);
      if (sh && sh.getLastRow() > 1) {
        return { sheet: sh, tsText: name === def.names[0] ? '' : 'nombre antiguo' };
      }
    }
    if (code === 'UG307V') return null;
    if (!titled) titled = findReportSheets_(ss);
    const list = titled.filter(c => c.code === code).sort((a, b) => b.ts - a.ts);
    return list.length ? { sheet: list[0].sheet, tsText: `detectado por título: ${list[0].tsText}` } : null;
  };

  const readSrc = (code, normalizer) => {
    const src = find(code);
    if (!src) return null;
    const t = readReportTable_(src.sheet, REPORTS[code].key);
    const data = normalizer(t);
    src.timestamp = reportTimestamp_(src.sheet);
    return { src, data };
  };

  const describe = (code, src, rows) => {
    const extra = [src.timestamp, src.tsText].filter(Boolean).join(' · ');
    sources.push([code, src.sheet.getName(), extra || '(sin fecha en el reporte)', rows]);
  };

  /* --- UG307: período a revisar --- */
  const ins = readSrc('UG307', normalizeRamos_);
  if (!ins) throw new Error(`Falta la hoja "${SH.R_INSCRITOS}" (${REPORTS.UG307.label}).`);
  const byPeriodIns = splitByPeriod_(ins.data);

  let period = cleanCatalog_(general.periodoRevision);
  if (!period) {
    const regular = Array.from(byPeriodIns.keys()).filter(p => /^\d{6}$/.test(p) && !p.endsWith('65')).sort();
    period = regular.length ? regular[regular.length - 1] : '';
  }
  if (!/^\d{6}$/.test(period)) {
    throw new Error('No fue posible determinar el período a revisar. Indícalo en CONFIG_GENERAL (PERIODO_REVISION).');
  }
  const mainRows = byPeriodIns.get(period);
  if (!mainRows || !mainRows.length) {
    throw new Error(`"${ins.src.sheet.getName()}" no tiene inscripciones del período ${period} ` +
      `(períodos encontrados: ${Array.from(byPeriodIns.keys()).join(', ') || 'ninguno'}).`);
  }
  for (const p of byPeriodIns.keys()) {
    if (p !== period && !p.endsWith('65')) {
      alerts.push(['UG307 CON OTRO PERIODO', p, `"${ins.src.sheet.getName()}" trae ${byPeriodIns.get(p).length} inscripciones de ${p}; se ignoran.`]);
    }
  }
  const ramos = [ins.data[0]].concat(mainRows);
  describe(`UG307 (${period})`, ins.src, mainRows.length);

  /* --- Verano: solo para primer semestre (período terminado en 10) --- */
  let verano = null;
  let summerPeriod = '';
  if (period.endsWith('10')) {
    summerPeriod = `${Number(period.slice(0, 4)) - 1}65`;
    let rows = (byPeriodIns.get(summerPeriod) || []).slice();
    const ver = readSrc('UG307V', normalizeRamos_);
    if (ver) {
      const byP = splitByPeriod_(ver.data);
      const sRows = byP.get(summerPeriod) || [];
      for (const p of byP.keys()) {
        if (p !== summerPeriod) {
          alerts.push(['UG307 VERANO CON OTRO PERIODO', p, `"${ver.src.sheet.getName()}" trae ${byP.get(p).length} inscripciones de ${p}; se esperaba ${summerPeriod}.`]);
        }
      }
      rows = rows.concat(sRows);
      describe(`UG307 (${summerPeriod}, verano)`, ver.src, sRows.length);
    }
    if (!rows.length) {
      throw new Error(`El período ${period} es de primer semestre y requiere las inscripciones del verano ${summerPeriod}. ` +
        `Pega el UG307 del verano en la hoja "${SH.R_VERANO}" y vuelve a ejecutar.`);
    }
    verano = [ins.data[0]].concat(dedupeRows_(rows));
  }

  /* --- Resto de reportes --- */
  const loadOne = (code, required, normalizer) => {
    const r = readSrc(code, normalizer);
    if (!r) {
      if (required) throw new Error(`Falta la hoja "${REPORTS[code].names[0]}" (${REPORTS[code].label}).`);
      sources.push([code, '(no disponible)', '', 0]);
      return null;
    }
    describe(code, r.src, r.data.length - 1);
    return r.data;
  };

  const cumplimiento = loadOne('RA311', true, normalizeCumplimiento_);
  if (cumplimiento && cumplimiento.reglasPrefijadas && cumplimiento.reglasPrefijadas.size) {
    const ej = Array.from(cumplimiento.reglasPrefijadas.entries()).slice(0, 8).map(([a, b]) => `"${a}"→${b}`).join(', ');
    alerts.push(['RA311 REGLAS CON PREFIJO', cumplimiento.reglasPrefijadas.size,
      `Reglas de mención/minor con número de orden delante del código; se leen como el código de curso. Ej.: ${ej}.`]);
  }
  if (cumplimiento && cumplimiento.reglasNoReconocidas && cumplimiento.reglasNoReconocidas.size) {
    alerts.push(['RA311 REGLAS NO RECONOCIDAS', cumplimiento.reglasNoReconocidas.size,
      `Reglas que contienen un código de curso con un formato no reconocido (se usa MATERIA+CURSO como respaldo): ` +
      Array.from(cumplimiento.reglasNoReconocidas).slice(0, 10).map(x => `"${x}"`).join(', ') + '.']);
  }
  const capp = loadOne('RA307', false, normalizeCapp_);
  const nrc = loadOne('UG201', true, normalizeNrc_);
  const alumnos = loadOne('UG101', false, normalizeAlumnos_);
  const promedios = loadOne('UG305', false, normalizePromedios_);
  if (promedios && !promedios.pgagEncontrado) alerts.push(['UG305 SIN PGAG', SH.R_PROMEDIOS, 'No se encontró la columna PROMEDIO GENERAL ACUMULADO: no se evalúa la excepción de créditos por PGAG en topes.']);

  // UG201 debe corresponder al período revisado.
  const nrcPeriods = new Set();
  for (let i = 1; i < nrc.length; i++) { const p = cleanCatalog_(nrc[i][5]); if (p) nrcPeriods.add(p); }
  if (nrcPeriods.size && !nrcPeriods.has(period)) {
    alerts.push(['UG201 DE OTRO PERIODO', Array.from(nrcPeriods).join(', '),
      `El listado de NRC corresponde a ${Array.from(nrcPeriods).join(', ')} y se revisa ${period}: no se calculará NRC CORRECTO hasta pegar el UG201 de ${period}.`]);
  }

  return { period, summerPeriod, ramos, verano, cumplimiento, capp, nrc, alumnos, promedios, sources, alerts };
}

function splitByPeriod_(data) {
  const parts = new Map();
  for (let i = 1; i < data.length; i++) {
    const p = cleanCatalog_(data[i][5]);
    if (!parts.has(p)) parts.set(p, []);
    parts.get(p).push(data[i]);
  }
  return parts;
}

function dedupeRows_(rows) {
  const seen = new Set();
  return rows.filter(r => {
    const k = `${cleanRut_(r[0])}|${cleanNrc_(r[4])}|${cleanCode_(r[1])}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Texto "Información obtenida al ..." de las primeras filas, si existe. */
function reportTimestamp_(sheet) {
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 1 || lastCol < 1) return '';
  const top = sheet.getRange(1, 1, Math.min(10, lastRow), Math.min(5, lastCol)).getValues();
  for (const row of top) {
    for (const cell of row) {
      const t = asText_(cell).match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
      if (t && /obtenid/i.test(asText_(cell))) return t[0];
    }
  }
  return '';
}

/** Busca hojas cuyo título (primeras filas) contiene el código de un reporte. */
function findReportSheets_(ss) {
  const skip = new Set(Object.values(SH));
  const out = [];
  for (const sh of ss.getSheets()) {
    const name = sh.getName();
    if (skip.has(name)) continue;
    const lastRow = sh.getLastRow();
    const lastCol = sh.getLastColumn();
    if (lastRow < 2 || lastCol < 1) continue;

    const top = sh.getRange(1, 1, Math.min(10, lastRow), Math.min(5, lastCol)).getValues();
    let code = '';
    let tsText = '';
    for (const row of top) {
      for (const cell of row) {
        const txt = asText_(cell);
        const m = txt.match(/\b(UG307|RA311|RA307|UG201|UG101|UG305)\b/);
        if (m && !code) {
          code = m[1];
          const t = txt.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
          if (t) tsText = t[0];
        }
      }
    }
    if (!code) continue;

    let ts = 0;
    const t = tsText.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (t) ts = new Date(+t[3], +t[2] - 1, +t[1], +t[4], +t[5], +(t[6] || 0)).getTime();
    out.push({ sheet: sh, code, ts, tsText: tsText || '(sin fecha)' });
  }
  return out;
}

/** Lee una hoja y ubica la fila de encabezado (la primera que contiene todas las columnas clave). */
function readReportTable_(sheet, keyHeaders) {
  const values = sheet.getDataRange().getValues();
  const keys = keyHeaders.map(k => k.toUpperCase());
  let hr = -1;
  for (let i = 0; i < Math.min(30, values.length); i++) {
    const set = new Set(values[i].map(x => asText_(x).trim().toUpperCase()));
    if (keys.every(k => set.has(k))) { hr = i; break; }
  }
  if (hr < 0) throw new Error(`Hoja "${sheet.getName()}": no se encontró la fila de encabezado (${keyHeaders.join(', ')}).`);
  return { name: sheet.getName(), header: values[hr].map(x => asText_(x).trim()), rows: values.slice(hr + 1) };
}

/* ---- Normalizadores: llevan cada reporte a columnas canónicas ---- */
function colGetter_(t) {
  const h = headerIndex_(t.header);
  return {
    has: (...names) => findColOneOf_(h, names) !== null,
    idx: (...names) => findColOneOf_(h, names),
    get: (row, ...names) => {
      const i = findColOneOf_(h, names);
      return i === null ? '' : row[i];
    }
  };
}

function codeFromMateriaCurso_(materia, curso) {
  const m = asText_(materia).trim().toUpperCase();
  let c = asText_(curso).trim().toUpperCase();
  if (c.endsWith('.0')) c = c.slice(0, -2);
  if (/^\d{1,3}$/.test(c)) c = c.padStart(4, '0');   // conserva ceros (ICI0230)
  return m && c ? m + c : '';
}

function isRowEmpty_(row) {
  return !row.some(v => asText_(v).trim() !== '');
}

/** UG307 -> RUT, CODIGO, CATALOGO, TITULO, NRC, PERIODO INSCRIPCION */
function normalizeRamos_(t) {
  const g = colGetter_(t);
  const out = [['RUT', 'CODIGO', 'CATALOGO', 'TITULO', 'NRC', 'PERIODO INSCRIPCION', 'CREDITOS']];
  for (const r of t.rows) {
    if (isRowEmpty_(r)) continue;
    const code = g.has('CODIGO') ? g.get(r, 'CODIGO') : codeFromMateriaCurso_(g.get(r, 'MATERIA'), g.get(r, 'CURSO'));
    out.push([
      g.get(r, 'RUT'),
      cleanCode_(code),
      g.get(r, 'CATALOGO', 'PER. CATALOGO', 'PERIODO CATALOGO'),
      g.get(r, 'TITULO', 'ASIGNATURA'),
      g.get(r, 'NRC'),
      cleanCatalog_(g.get(r, 'PERIODO INSCRIPCION')),
      g.get(r, 'CREDITOS', 'CRÉDITOS', 'CREDITO')
    ]);
  }
  return out;
}

/**
 * RA311 -> RUT, CODIGO, ESTADO CURSO, CREDITOS, CARRERA, PERIODO CURSADO,
 *          NRC, TITULO ALTERNATIVO, CODIGO ALTERNATIVO
 * Formato original: CODIGO = REGLA; ESTADO CURSO = APROBADO si la regla tiene
 * un curso aplicado (período/NRC/nota/origen), DEBE si está vacía;
 * TITULO = título del curso efectivamente cursado.
 */
function normalizeCumplimiento_(t) {
  const g = colGetter_(t);
  const original = g.has('DESCRIPCION REGLA');
  const out = [['RUT', 'CODIGO', 'ESTADO CURSO', 'CREDITOS', 'CARRERA', 'PERIODO CURSADO', 'NRC', 'TITULO ALTERNATIVO', 'CODIGO ALTERNATIVO', 'CODIGO CURSADO']];
  const prefijadas = new Map();      // regla original -> código canónico ("2 ICA3240" -> ICA3240)
  const noReconocidas = new Set();   // reglas con un código adentro que no se pudo aislar

  for (const r of t.rows) {
    if (isRowEmpty_(r)) continue;
    const rawCode = g.has('CODIGO') ? g.get(r, 'CODIGO') : g.get(r, 'REGLA');
    const rc = canonicalRuleCode_(rawCode);
    const code = rc.code;
    if (rc.prefixed) prefijadas.set(asText_(rawCode).trim(), code);
    else if (rc.unrecognized) noReconocidas.add(asText_(rawCode).trim());

    // Curso efectivamente cursado (MATERIA+CURSO). Sirve de respaldo cuando la
    // REGLA no es un código de curso limpio o la regla se cumplió con otro curso.
    const cursado = original ? codeFromMateriaCurso_(g.get(r, 'MATERIA'), g.get(r, 'CURSO')) : '';

    let estado;
    if (g.has('ESTADO CURSO')) {
      estado = g.get(r, 'ESTADO CURSO');
    } else {
      const per = asText_(g.get(r, 'PERIODO CURSADO')).trim();
      const nrc = asText_(g.get(r, 'NRC')).trim();
      const nota = asText_(g.get(r, 'NOTA')).trim();
      const origen = asText_(g.get(r, 'ORIGEN')).trim();
      if (!per && !nrc && !nota && !origen) estado = 'DEBE';
      else {
        const n = toNumberStrict_(nota.replace(',', '.'));
        estado = (!isNaN(n) && n < 4) ? 'REPROBADO' : 'APROBADO';
      }
    }

    out.push([
      g.get(r, 'RUT'),
      code,
      asText_(estado).trim().toUpperCase(),
      g.get(r, 'CREDITOS', 'CRÉDITOS', 'CREDITO', 'CRÉDITO'),
      g.get(r, 'CARRERA', 'CARRERA BANNER 2026', 'CARRERA BANNER'),
      g.get(r, 'PERIODO CURSADO'),
      g.get(r, 'NRC'),
      original ? g.get(r, 'TITULO') : g.get(r, 'TITULO ALTERNATIVO'),
      g.get(r, 'CODIGO ALTERNATIVO', 'CÓDIGO ALTERNATIVO', 'CODIGO_ALTERNATIVO'),
      cursado && cursado !== code ? cursado : ''
    ]);
  }
  out.reglasPrefijadas = prefijadas;
  out.reglasNoReconocidas = noReconocidas;
  return out;
}

/**
 * REGLA del RA311 -> código de curso canónico.
 * Los bloques de mención/minor numeran sus reglas con un prefijo de orden:
 * "2 ICA3240", "2IOC4207", "1-ICI3102". Se quita el prefijo solo cuando lo que
 * queda es un código de curso válido; las reglas genéricas ("2ELEC ESP",
 * "2CEG", "OPT PEG 1", "CEG02") quedan intactas.
 * unrecognized = la regla contiene un código de curso pero tiene otra forma
 * (p. ej. "MEN-ICA3240"): se informa en ALERTAS para revisarla.
 */
const COURSE_CODE_RE_ = /^[A-Z]{2,4}\d{3,4}[A-Z]?$/;
const RULE_ORDER_PREFIX_RE_ = /^\d{1,2}\s*[-_.:)]?\s*([A-Z]{2,4}\s*\d{3,4}[A-Z]?)$/;
function canonicalRuleCode_(v) {
  const s = asText_(v).replace(/\u00A0/g, ' ').trim().toUpperCase();
  const plain = cleanCode_(s);
  if (!plain || COURSE_CODE_RE_.test(plain)) return { code: plain, prefixed: false, unrecognized: false };
  const m = s.match(RULE_ORDER_PREFIX_RE_);
  if (m) return { code: cleanCode_(m[1]), prefixed: true, unrecognized: false };
  return { code: plain, prefixed: false, unrecognized: /[A-Z]{2,4}\s*\d{4}/.test(s) };
}

/** RA307 -> RUT, CODIGO, ESTADO CURSO (APROBADO si nota >= 4,0 o APR). */
function normalizeCapp_(t) {
  const g = colGetter_(t);
  const out = [['RUT', 'CODIGO', 'ESTADO CURSO', 'PERIODO CURSADO', 'NOTA']];
  for (const r of t.rows) {
    if (isRowEmpty_(r)) continue;
    const code = g.has('CODIGO') ? g.get(r, 'CODIGO') : codeFromMateriaCurso_(g.get(r, 'MATERIA'), g.get(r, 'CURSO'));
    let estado = g.has('ESTADO CURSO') ? asText_(g.get(r, 'ESTADO CURSO')).trim().toUpperCase() : '';
    if (!estado) {
      const nota = asText_(g.get(r, 'NOTA')).trim().toUpperCase();
      const n = toNumberStrict_(nota.replace(',', '.'));
      estado = (nota === 'APR' || (!isNaN(n) && n >= 4)) ? 'APROBADO' : 'REPROBADO';
    }
    out.push([g.get(r, 'RUT'), cleanCode_(code), estado, cleanCatalog_(g.get(r, 'PERIODO CURSADO')), asText_(g.get(r, 'NOTA')).trim()]);
  }
  return out;
}

/** UG201 -> NRC, CODIGO, LISTA CRUZADA, SECC., TIPO, PERIODO */
function normalizeNrc_(t) {
  const g = colGetter_(t);
  const out = [['NRC', 'CODIGO', 'LISTA CRUZADA', 'SECC.', 'TIPO', 'PERIODO', 'CUPOS', 'INSCRITOS', 'TITULO', 'HORARIO', 'INICIO', 'FIN', 'SALA', 'CAPACIDAD SALA', 'CREDITOS']];
  const hasCupos = g.has('CUPOS') && g.has('INSCRITOS');
  const DAYS = [['LUNES', 'LU'], ['MARTES', 'MA'], ['MIERCOLES', 'MI'], ['MIÉRCOLES', 'MI'], ['JUEVES', 'JU'], ['VIERNES', 'VI'], ['SABADO', 'SA'], ['SÁBADO', 'SA']]
    .filter(([name]) => g.has(name));
  for (const r of t.rows) {
    if (isRowEmpty_(r)) continue;
    const code = g.has('CODIGO') ? g.get(r, 'CODIGO') : codeFromMateriaCurso_(g.get(r, 'MATERIA'), g.get(r, 'CURSO'));
    out.push([
      g.get(r, 'NRC'),
      cleanCode_(code),
      g.get(r, 'LISTA CRUZADA', 'LC'),
      g.get(r, 'SECC.', 'SECC', 'SECCION', 'SECCIÓN'),
      g.get(r, 'TIPO', 'TIPO DE REUNION', 'TIPO DE REUNIÓN'),
      cleanCatalog_(g.get(r, 'PERIODO')),
      hasCupos ? g.get(r, 'CUPOS') : '',
      hasCupos ? g.get(r, 'INSCRITOS') : '',
      g.get(r, 'TITULO', 'ASIGNATURA'),
      scheduleSlots_(r, g, DAYS),
      g.get(r, 'INICIO', 'FECHA INICIO'),
      g.get(r, 'FIN', 'FECHA FIN'),
      g.get(r, 'SALA'),
      g.get(r, 'CAPACIDAD SALA', 'CAPACIDAD'),
      g.get(r, 'CREDITO', 'CREDITOS', 'CRÉDITOS')
    ]);
  }
  return out;
}

/** Bloques de horario de una fila del UG201: "CLAS LU 08:30-10:20; ..." */
function scheduleSlots_(r, g, days) {
  const tipo = asText_(g.get(r, 'TIPO', 'TIPO DE REUNION', 'TIPO DE REUNIÓN')).trim().toUpperCase();
  const out = [];
  for (const [name, abbr] of days) {
    const t = asText_(g.get(r, name)).replace(/\s+/g, '');
    if (t) out.push(`${tipo} ${abbr} ${t}`);
  }
  return out.join('; ');
}

/** UG305 -> RUT, PGAG (columna "PROMEDIO GENERAL ACUMULADO"; se ignoran espacios dobles). */
function normalizePromedios_(t) {
  const norm = x => asText_(x).trim().toUpperCase().replace(/\s+/g, ' ');
  const hdr = t.header.map(norm);
  const cRut = hdr.indexOf('RUT');
  const cPga = hdr.indexOf('PROMEDIO GENERAL ACUMULADO');
  const out = [['RUT', 'PGAG']];
  out.pgagEncontrado = cPga >= 0;
  if (cRut < 0 || cPga < 0) return out;
  for (const r of t.rows) {
    if (isRowEmpty_(r)) continue;
    out.push([r[cRut], r[cPga]]);
  }
  return out;
}

/**
 * UG101 -> RUT, CARRERA, PERIODO CATALOGO, MENCION
 * MENCION junta, en este orden, las columnas MENCION / MENCIÓN, MENCION 1 y
 * MENCION 2 (separadas por coma); resolveMencion_ toma la primera que
 * corresponda a una mención de la carrera del alumno.
 * out.mencionCols = encabezados de mención encontrados (vacío = ninguno).
 */
function normalizeAlumnos_(t) {
  const g = colGetter_(t);
  const MENC_COLS = [['MENCION', 'MENCIÓN'], ['MENCION 1', 'MENCIÓN 1', 'MENCION1'], ['MENCION 2', 'MENCIÓN 2', 'MENCION2']];
  const found = MENC_COLS.filter(names => g.has(...names));
  const out = [['RUT', 'CARRERA', 'PERIODO CATALOGO', 'MENCION']];
  for (const r of t.rows) {
    if (isRowEmpty_(r)) continue;
    const men = found
      .map(names => asText_(g.get(r, ...names)).trim())
      .filter(Boolean)
      .join(', ');
    out.push([g.get(r, 'RUT'), g.get(r, 'CARRERA'), g.get(r, 'PERIODO CATALOGO'), men]);
  }
  out.mencionCols = found.map(names => names[0]);
  return out;
}

/* =========================
   ANÁLISIS PRINCIPAL
========================= */
function analyze_(ctx) {
  const cases = [];          // ALUMNOS_SIN_REQUISITOS
  const noPlan = [];         // CODIGOS_NO_PRESENTES_EN_PLAN
  const nrcRows = [];        // NRC CORRECTOS
  const cappValidated = [];  // VALIDADOS_CAPP_ADICIONAL
  const excludedCount = new Map();
  const alerts = ctx.inputAlerts.slice();
  const alertedRuts = new Set();
  const seenCase = new Set();

  const { plans, catalogs, planCatalogs, cum, general } = ctx;
  const useMencion = general.validarMencion && ctx.hasAlumnos;

  for (const en of ctx.ramos.rows) {
    const rut = en.rut;
    const code = en.code;
    const carrera = (ctx.carreraByRut.get(rut) || '').trim();
    const mencion = useMencion ? (ctx.mencionByRut.get(rut) || '') : '';

    if (!cum.statusByRut.has(rut) && !alertedRuts.has(rut + '|CUM')) {
      alertedRuts.add(rut + '|CUM');
      alerts.push(['ALUMNO SIN CUMPLIMIENTO MALLA', rut, `Catálogo ${en.catalog}. Sus requisitos se evalúan sin historial académico.`]);
    }

    const plan = resolvePlan_(plans, carrera, en.catalog);
    const exclCat = exclusionCategory_(ctx.excl, code);

    if (!plan) {
      if (!alertedRuts.has(rut + '|PLAN')) {
        alertedRuts.add(rut + '|PLAN');
        alerts.push(['PLAN NO CONFIGURADO', rut, `CARRERA="${carrera || '(vacía)'}", CATALOGO=${en.catalog || '(vacío)'}. Agregar regla en ${SH.CFG_PLANES}.`]);
      }
      if (exclCat) { incMap_(excludedCount, exclCat); continue; }
      noPlan.push(noPlanRow_(en, carrera, '(sin plan)', `Plan de estudios no configurado (CARRERA=${carrera || '(vacía)'}, CATALOGO=${en.catalog})`));
      continue;
    }

    const planCatalog = catalogs.get(plan.hoja);
    if (!planCatalog) {
      if (exclCat) { incMap_(excludedCount, exclCat); continue; }
      noPlan.push(noPlanRow_(en, carrera, plan.id, `Catálogo "${plan.hoja}" no cargado: no se validó la inscripción`));
      continue;
    }
    const otherCatalogs = planCatalogs.filter(c => c !== planCatalog);

    const student = {
      rut, carrera, plan, mencion,
      status: cum.statusByRut.get(rut) || new Map(),
      extra: ctx.extraApproved.get(rut) || new Map(),
      enrolled: ctx.ramos.codesByRut.get(rut) || new Set(),
      verano: ctx.verano.codesByRut.get(rut) || new Set(),
      summerAsApproved: false,
      sct: cum.sctByRut.get(rut) || 0
    };
    const studentV = Object.assign({}, student, { summerAsApproved: true });

    const inFlex = isFlexibleCourse_(code, en.title, ctx.flex);
    const existsInAny = planCatalogs.some(c => c.codeToReq.has(code));

    const base = {
      rut, carrera, mencion, catalogo: en.catalog, plan: plan.id, planObj: plan,
      nrc: en.nrc, nrcCorrecto: '', codigo: code, titulo: en.title,
      issue: '', codEsperado: '', titEsperado: '',
      elecPool: 'NO', elecPe: '', elecEspOk: '',
      flex: inFlex ? 'SI' : 'NO', sct: Math.floor(student.sct),
      reqAlumno: '', reqAlterno: '', detalle: '', infoVerano: '',
      faltantes: '', notas: ''
    };

    const pushCase = c => {
      c.id = caseId_(c.rut, c.nrc, c.codigo);
      if (seenCase.has(c.id)) return;   // filas duplicadas en UG307
      seenCase.add(c.id);
      cases.push(c);
    };

    /**
     * Código inscrito incorrecto: el alumno debe estar en `expected` (curso de su
     * plan o electivo). Evalúa los requisitos de `expected` con el mismo criterio
     * que una inscripción normal: requisitos de su plan -> lista flexible ->
     * requisito cursándose en verano -> faltan requisitos.
     *   kind: 'plan' (curso del catálogo de su plan) o 'electivo' (hoja ELECTIVOS)
     *   detalleBase: explicación de por qué el código esperado es `expected`
     */
    const pushCodigoIncorrecto = (expected, expectedTitle, kind, detalleBase, extra) => {
      const nrcInfo = findEquivalentNrc_(en.nrc, expected, ctx.nrcIndex);
      const expTitle = expectedTitle || en.title;
      const push = fields => {
        const c = Object.assign({}, base, {
          codEsperado: expected,
          titEsperado: expTitle,
          nrcCorrecto: nrcInfo.nrc || nrcInfo.status
        }, extra || {}, fields);
        pushCase(c);
        nrcRows.push(nrcRow_(c, nrcInfo));
      };

      // Requisitos del código esperado
      let reqRaw = '';
      if (kind === 'electivo') {
        const chk = electiveCheck_(ctx.electivos.byCode.get(expected), plan, carrera, mencion, ctx.plans);
        reqRaw = chk.row ? asText_(chk.row.req).trim() : '';
      } else {
        reqRaw = asText_(planCatalog.codeToReq.get(expected)).trim();
      }
      if (!reqRaw) {
        push({ issue: 'CODIGO_PLAN_INCORRECTO', detalle: `${detalleBase} (${expected} sin requisitos registrados).` });
        return;
      }

      const evalWith = st => kind === 'electivo'
        ? evaluateElectiveReq_(reqRaw, st, ctx.courseEquivalence)
        : evaluatePrereqs_({
          courseCode: expected, reqRaw, student: st,
          mainCatalog: planCatalog, fallbackCatalogs: otherCatalogs,
          courseEquivalence: ctx.courseEquivalence
        });

      // 1) Cumple los requisitos del código esperado
      const ev = evalWith(student);
      if (ev.cumple) {
        if (ev.extraSources.length) cappValidated.push(cappRow_(en, carrera, plan, expected, ev.extraSources));
        const notes = ev.equivalenceNotes.length ? ` Equivalencias utilizadas: ${ev.equivalenceNotes.join(' | ')}` : '';
        push({
          issue: 'CODIGO_PLAN_INCORRECTO', reqAlumno: reqRaw,
          detalle: `${detalleBase} Cumple requisitos para ${expected}.${notes}`,
          notas: ev.equivalenceNotes.join(' | ')
        });
        return;
      }

      // 2) Lista flexible, evaluada sobre el curso de SU plan (no sobre el
      //    código inscrito), para no perderla por estar en el código de otro plan.
      const expInFlex = kind === 'plan' && (inFlex || isFlexibleCourse_(expected, expTitle, ctx.flex));
      let flexRes = null;
      if (expInFlex) {
        flexRes = evaluateFlex_(expected, expTitle, student, planCatalog, otherCatalogs, ctx);
        if (flexRes.ok) {
          const evF = flexRes.ev;
          if (evF && evF.extraSources.length) cappValidated.push(cappRow_(en, carrera, plan, expected, evF.extraSources));
          push({
            issue: general.reportarFlexibles ? 'CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD' : 'CODIGO_PLAN_INCORRECTO',
            flex: 'SI', reqAlumno: reqRaw, reqAlterno: flexRes.reqRaw,
            detalle: `${detalleBase} No cumple los requisitos de ${expected} en su plan (${ev.detalle}), pero cumple ${flexRes.how}. ` +
              'Corregir al código de su plan; la flexibilidad requiere solicitud del alumno (carta por Banner) y autorización de la Facultad.',
            faltantes: extractMissingCodes_(ev.missingByAlt).join(', '),
            notas: ev.equivalenceNotes.join(' | ')
          });
          return;
        }
      }
      const evAlt = flexRes ? flexRes.ev : null;
      const infoVerano = combineInfo_(
        buildVeranoInfo_(ev.missingByAlt, student.verano),
        evAlt ? buildVeranoInfo_(evAlt.missingByAlt, student.verano) : '',
        'Alterno'
      );

      // 3) Requisito que se está cursando en verano
      const evV = evalWith(studentV);
      if (evV.cumple) {
        push({
          issue: 'CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO',
          flex: expInFlex ? 'SI' : base.flex,
          reqAlumno: reqRaw, reqAlterno: flexRes ? flexRes.reqRaw : '',
          detalle: `${detalleBase} Para ${expected} le falta(n) requisito(s) que está cursando en verano (${ev.detalle}): ` +
            'corregir al código de su plan; válido si aprueba el verano.',
          detalleReq: ev.detalle,
          infoVerano,
          faltantes: extractMissingCodes_(ev.missingByAlt).join(', '),
          notas: ev.equivalenceNotes.join(' | ')
        });
        return;
      }

      // 4) Faltan requisitos (formato que entiende el mensaje al estudiante)
      push({
        issue: 'CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS',
        flex: expInFlex ? 'SI' : base.flex,
        reqAlumno: reqRaw, reqAlterno: flexRes ? flexRes.reqRaw : '',
        detalle: evAlt
          ? `Su plan sugiere ${expected} pero se inscribió en ${code}. Faltan requisitos para ${expected}: Plan alumno: ${ev.detalle} ; Flexibilidad: ${evAlt.detalle}`
          : `Su plan sugiere ${expected} pero se inscribió en ${code}. Faltan requisitos para ${expected}: ${ev.detalle}`,
        infoVerano,
        faltantes: extractMissingCodes_(ev.missingByAlt).join(', '),
        notas: ev.equivalenceNotes.join(' | ')
      });
    };

    /* ---- Caso 0: código fuera de todos los catálogos de plan ---- */
    if (!existsInAny) {
      const elec = ctx.electivos.byCode.get(code);
      if (elec) {
        const chk = electiveCheck_(elec, plan, carrera, mencion, ctx.plans);
        if (chk.allowed) {
          // Requisitos del electivo
          const reqRaw = chk.row.req;
          if (!reqRaw) continue;
          const ev = evaluateElectiveReq_(reqRaw, student, ctx.courseEquivalence);
          if (ev.cumple) {
            if (ev.extraSources.length) cappValidated.push(cappRow_(en, carrera, plan, code, ev.extraSources));
            continue;
          }
          const evV = evaluateElectiveReq_(reqRaw, studentV, ctx.courseEquivalence);
          pushCase(Object.assign({}, base, {
            issue: evV.cumple ? 'REQUISITO_EN_VERANO' : 'REQUISITOS_FALTANTES',
            elecPool: 'SI',
            elecPe: Array.from(chk.row.pe).join(','),
            elecEspOk: 'SI',
            reqAlumno: reqRaw,
            detalle: `Electivo: ${ev.detalle}`,
            infoVerano: buildVeranoInfo_(ev.missingByAlt, student.verano),
            faltantes: extractMissingCodes_(ev.missingByAlt).join(', ')
          }));
          continue;
        }

        // No permitido: ¿hay un curso de su plan con el mismo título? (ej. el mismo
        // curso dictado con código de plan para otra mención)
        const alt = findPlanCourseByTitle_(en.title, planCatalog, carrera, plan, mencion, ctx);
        if (alt) {
          pushCodigoIncorrecto(alt, planCatalog.codeToTitle.get(alt), 'plan',
            `Electivo ${code} no corresponde a su plan/mención (${chk.reason}); en su plan ${plan.id} el curso es ${alt}.`,
            { elecPool: 'SI', elecPe: Array.from(elec.pe).join(',') });
          continue;
        }

        pushCase(Object.assign({}, base, {
          issue: 'ELECTIVO_NO_PERMITIDO',
          elecPool: 'SI',
          elecPe: Array.from(elec.pe).join(','),
          elecEspOk: chk.espOk ? 'SI' : 'NO',
          detalle: `Electivo ${code} encontrado en ELECTIVOS, pero NO permitido: ${chk.reason}`
        }));
        continue;
      }

      if (exclCat) { incMap_(excludedCount, exclCat); continue; }

      // ¿Código homologado con un curso de su plan?
      const hom = findHomologatedInPlan_(code, en.title, planCatalog, carrera, plan, mencion, ctx);
      if (hom) {
        pushCodigoIncorrecto(hom, planCatalog.codeToTitle.get(hom), 'plan',
          `Se inscribió en ${code}; según las homologaciones, en su plan ${plan.id} corresponde ${hom}.`);
        continue;
      }

      noPlan.push(noPlanRow_(en, carrera, plan.id, classifyUnknownCode_(code, ctx.general)));
      continue;
    }

    /* ---- Código no existe en el catálogo del plan del alumno ---- */
    if (!planCatalog.codeToReq.has(code)) {
      // 1) Homologaciones  2) mismo título en su plan  3) electivo homologado
      let eqCode = findHomologatedInPlan_(code, en.title, planCatalog, carrera, plan, mencion, ctx);
      let eqSource = eqCode ? 'homologación' : '';
      let firstRejected = null;

      if (!eqCode) {
        const eqCandidates = findEquivalentCandidatesInPlanByTitle_(en.title, planCatalog);
        for (const cand of eqCandidates) {
          const chk = courseAllowedForCarrera_(planCatalog, cand, carrera, plan);
          if (chk.allowed) { eqCode = cand; eqSource = 'título'; break; }
          if (!firstRejected) firstRejected = { code: cand, chk };
        }
      }

      if (!eqCode) {
        const elecCode = findHomologatedElective_(code, en.title, plan, carrera, mencion, ctx);
        if (elecCode) {
          const e = ctx.electivos.byCode.get(elecCode);
          pushCodigoIncorrecto(elecCode, e ? e.title : '', 'electivo',
            `Se inscribió en ${code}; para su plan ${plan.id}${mencion ? ` y mención ${mencion}` : ''} el curso corresponde al electivo ${elecCode}.`,
            { elecPool: 'SI' });
          continue;
        }
      }

      if (!eqCode) {
        if (firstRejected) {
          pushCase(Object.assign({}, base, {
            issue: 'CURSO_NO_PERTENECE_A_SU_PLAN',
            codEsperado: firstRejected.code,
            titEsperado: planCatalog.codeToTitle.get(firstRejected.code) || en.title,
            detalle: `El código inscrito ${code} no existe en el plan ${plan.id}. ` +
              `Se encontró el equivalente ${firstRejected.code} por título, pero ${firstRejected.chk.reason}`
          }));
          continue;
        }
        if (exclCat) { incMap_(excludedCount, exclCat); continue; }
        noPlan.push(noPlanRow_(en, carrera, plan.id, 'Código no existe en su plan y no se encontró equivalente (homologación ni título)'));
        continue;
      }

      pushCodigoIncorrecto(eqCode, planCatalog.codeToTitle.get(eqCode), 'plan',
        `Se inscribió en ${code}; su plan ${plan.id} usa ${eqCode} (equivalente por ${eqSource}).`);
      continue;
    }

    /* ---- Código existe en su plan: validar major ---- */
    const majorChk = courseAllowedForCarrera_(planCatalog, code, carrera, plan);
    if (!majorChk.allowed) {
      pushCase(Object.assign({}, base, {
        issue: 'CURSO_NO_PERTENECE_A_SU_PLAN',
        detalle: majorChk.reason
      }));
      continue;
    }

    /* ---- Curso de mención: validar contra la mención del alumno ---- */
    if (mencion) {
      const mChk = courseMencionCheck_(planCatalog, code, carrera, mencion, ctx.menciones);
      if (!mChk.allowed) {
        const elecCode = findElectiveByTitle_(en.title, plan, carrera, mencion, ctx);
        if (elecCode) {
          const e = ctx.electivos.byCode.get(elecCode);
          pushCodigoIncorrecto(elecCode, e ? e.title : '', 'electivo',
            `${code} es un curso de la mención ${mChk.mencionCurso}; para la mención ${mencion} se dicta como electivo ${elecCode}.`,
            { elecPool: 'SI' });
        } else {
          pushCase(Object.assign({}, base, {
            issue: 'CURSO_DE_OTRA_MENCION',
            detalle: `${code} es un curso de la mención ${mChk.mencionCurso} y el alumno es de la mención ${mencion}; no se encontró un electivo equivalente permitido para su mención.`
          }));
        }
        continue;
      }
    }

    /* ---- Caso normal: requisitos ---- */
    const reqRaw = asText_(planCatalog.codeToReq.get(code)).trim();
    if (!reqRaw) continue;

    const ev = evaluatePrereqs_({
      courseCode: code, reqRaw, student,
      mainCatalog: planCatalog, fallbackCatalogs: otherCatalogs,
      courseEquivalence: ctx.courseEquivalence
    });

    if (ev.cumple) {
      if (ev.extraSources.length) cappValidated.push(cappRow_(en, carrera, plan, code, ev.extraSources));
      continue;
    }

    // Lista flexible
    let reqAltRaw = '';
    let evAlt = null;
    if (inFlex) {
      const flexRes = evaluateFlex_(code, en.title, student, planCatalog, otherCatalogs, ctx);
      reqAltRaw = flexRes.reqRaw;
      evAlt = flexRes.ev;
      if (flexRes.ok) {
        if (evAlt && evAlt.extraSources.length) cappValidated.push(cappRow_(en, carrera, plan, code, evAlt.extraSources));
        if (general.reportarFlexibles) {
          pushCase(Object.assign({}, base, {
            issue: 'CUMPLE_POR_FLEXIBILIDAD',
            reqAlumno: reqRaw,
            reqAlterno: reqAltRaw,
            detalle: `No cumple los requisitos de su plan (${ev.detalle}), pero cumple ${flexRes.how}. ` +
              'Requiere solicitud del alumno (carta por Banner) y autorización de la Facultad.',
            faltantes: extractMissingCodes_(ev.missingByAlt).join(', '),
            notas: ev.equivalenceNotes.join(' | ')
          }));
        }
        continue;
      }
    }

    // Requisitos que se están cursando en verano
    const evV = evaluatePrereqs_({
      courseCode: code, reqRaw, student: studentV,
      mainCatalog: planCatalog, fallbackCatalogs: otherCatalogs,
      courseEquivalence: ctx.courseEquivalence
    });

    const infoVerano = combineInfo_(
      buildVeranoInfo_(ev.missingByAlt, student.verano),
      evAlt ? buildVeranoInfo_(evAlt.missingByAlt, student.verano) : '',
      'Alterno'
    );

    pushCase(Object.assign({}, base, {
      issue: evV.cumple ? 'REQUISITO_EN_VERANO' : 'REQUISITOS_FALTANTES',
      reqAlumno: reqRaw,
      reqAlterno: reqAltRaw,
      detalle: evAlt
        ? `Plan alumno: ${ev.detalle} ; Flexibilidad: ${evAlt.detalle}`
        : `Plan alumno: ${ev.detalle}`,
      infoVerano,
      faltantes: extractMissingCodes_(ev.missingByAlt).join(', '),
      notas: ev.equivalenceNotes.join(' | ')
    }));
  }

  // Mensaje al estudiante
  for (const c of cases) {
    c.mensaje = ISSUES_WITH_MESSAGE.has(c.issue) ? buildStudentMissingPrereqsMessage_(c, ctx.general) : '';
  }

  // Alumnos con mención esperada pero sin dato en UG101
  if (useMencion) {
    let sinMencion = 0;
    for (const rut of ctx.ramos.codesByRut.keys()) {
      const car = (ctx.carreraByRut.get(rut) || '').toUpperCase();
      if (ctx.menciones.byCarrera.has(car) && !ctx.mencionByRut.has(rut)) sinMencion++;
    }
    if (sinMencion) {
      alerts.push(['ALUMNOS SIN MENCION', sinMencion,
        'Alumnos inscritos de carreras con mención sin mención reconocida en UG101: sus cursos de mención y electivos no se validan por mención.']);
    }
  } else if (general.validarMencion && !ctx.hasAlumnos) {
    alerts.push(['MENCION NO VALIDADA', SH.R_VIGENTES, 'No hay UG101: no se validan cursos de mención ni electivos por mención.']);
  }

  return { cases, noPlan, nrcRows, cappValidated, excludedCount, alerts };
}

function caseId_(rut, nrc, code) {
  return `${cleanRut_(rut)}|${cleanNrc_(nrc)}|${cleanCode_(code)}`;
}

function noPlanRow_(en, carrera, planId, motivo) {
  return { rut: en.rut, carrera, catalogo: en.catalog, plan: planId, nrc: en.nrc, codigo: en.code, titulo: en.title, motivo };
}

function cappRow_(en, carrera, plan, code, sources) {
  return [en.rut, carrera, plan.id, en.nrc, code, en.title, unique_(sources).join(' | ')];
}

function classifyUnknownCode_(code, general) {
  const m = code.match(/^([A-Z]+)(\d+)/);
  const prefix = m ? m[1] : code.slice(0, 3);
  const num = m ? m[2] : '';
  if (general.prefijosIngenieria.has(prefix)) {
    return num.startsWith('0')
      ? 'ELECTIVO NO REGISTRADO EN ELECTIVOS'
      : 'CODIGO DE INGENIERIA NO PRESENTE EN CATALOGOS';
  }
  return `Prefijo ${prefix} sin clasificar (agregar a ${SH.CFG_EXCL} si corresponde)`;
}

/* =========================
   HOMOLOGACIONES / BÚSQUEDA DEL CÓDIGO ESPERADO
========================= */
/** Curso de su plan homologado con el código inscrito (permitido para su carrera y mención). */
function findHomologatedInPlan_(code, title, planCatalog, carrera, plan, mencion, ctx) {
  const hom = ctx.homolog.index.get(code);
  if (!hom || !hom.size) return '';
  const cands = Array.from(hom).filter(c => planCatalog.codeToReq.has(c));
  if (!cands.length) return '';
  const ok = cands.filter(c =>
    courseAllowedForCarrera_(planCatalog, c, carrera, plan).allowed &&
    (!mencion || courseMencionCheck_(planCatalog, c, carrera, mencion, ctx.menciones).allowed));
  const pool = ok.length ? ok : [];
  if (!pool.length) return '';
  return pickByTitle_(pool, title, planCatalog.codeToTitle);
}

/** Electivo permitido al alumno homologado con el código inscrito (o con el mismo título). */
function findHomologatedElective_(code, title, plan, carrera, mencion, ctx) {
  const hom = ctx.homolog.index.get(code) || new Set();
  for (const c of hom) {
    const e = ctx.electivos.byCode.get(c);
    if (e && electiveCheck_(e, plan, carrera, mencion, ctx.plans).allowed) return c;
  }
  return findElectiveByTitle_(title, plan, carrera, mencion, ctx);
}

function findElectiveByTitle_(title, plan, carrera, mencion, ctx) {
  const codes = ctx.electivos.byTitle.get(normalizeTitle_(title)) || [];
  for (const c of codes) {
    if (electiveCheck_(ctx.electivos.byCode.get(c), plan, carrera, mencion, ctx.plans).allowed) return c;
  }
  return '';
}

/** Curso del plan del alumno con el mismo título, permitido para su carrera y mención. */
function findPlanCourseByTitle_(title, planCatalog, carrera, plan, mencion, ctx) {
  for (const c of findEquivalentCandidatesInPlanByTitle_(title, planCatalog)) {
    if (!courseAllowedForCarrera_(planCatalog, c, carrera, plan).allowed) continue;
    if (mencion && !courseMencionCheck_(planCatalog, c, carrera, mencion, ctx.menciones).allowed) continue;
    return c;
  }
  return '';
}

function pickByTitle_(codes, title, codeToTitle) {
  if (codes.length === 1) return codes[0];
  const t = normalizeTitle_(title);
  let best = codes[0];
  let bestScore = -1;
  for (const c of codes) {
    const s = levenshteinSimilarity_(t, normalizeTitle_(codeToTitle.get(c)));
    if (s > bestScore) { bestScore = s; best = c; }
  }
  return best;
}

/* =========================
   MENSAJES
========================= */
function buildStudentMissingPrereqsMessage_(c, general) {
  const planLabel = `${c.planObj.etiqueta}${c.catalogo ? ` (catálogo ${c.catalogo})` : ''}`;
  const enrolledTitle = c.titulo || '(sin título informado)';
  const enrolledCode = c.codigo || '(sin código informado)';
  const enrolledNrc = c.nrc || '(sin NRC informado)';
  const reqMain = c.reqAlumno || '(sin detalle de requisitos en catálogo)';
  const verano = ISSUES_VERANO_.has(c.issue);
  const opts = { verano, cursos: 0 };
  const why = buildNaturalMissingPrereqsExplanation_(c.detalleReq || c.detalle, opts);
  const veranoTxt = !verano ? '' : (opts.cursos > 1
    ? ' Si bien usted se encuentra cursando estas asignaturas en el período de verano, aún no han sido aprobadas, por lo que no cumple con los requisitos al día de hoy.'
    : ' Si bien usted se encuentra cursando la asignatura en el período de verano, esta misma aún no ha sido aprobada, por lo que no cumple con el requisito al día de hoy.');

  return [
    'Estimado/a estudiante:',
    '',
    'Junto con saludar, le informamos que, durante la revisión de su toma de ramos, se detectó que inscribió una asignatura sin contar con sus requisitos. A continuación, se entrega el detalle del incumplimiento:',
    '',
    `• Carrera del alumno: ${c.carrera || '(sin información)'}`,
    `• Plan de estudios del alumno: ${planLabel}`,
    `• Asignatura inscrita: ${enrolledTitle} (${enrolledCode})`,
    `• NRC inscrito: ${enrolledNrc}`,
    `• Requisitos: ${ensureFinalPeriod_(reqMain)}`,
    '',
    `La revisión determinó que estos requisitos no se encuentran cumplidos, ya que ${why}.${veranoTxt}`,
    '',
    `Por lo anterior, la asignatura ${enrolledTitle} (${enrolledCode}) ha sido eliminada de su toma de ramos.`,
    '',
    `Le recordamos que, si lo estima necesario, cualquier solicitud de toma de ramos a estas alturas, debe ser presentada a través del canal alternativo (Banner, Comunicación Alumno Facultad, categoría "${general.categoriaSolicitudes}") a más tardar el ${general.fechaLimite}. Estas solicitudes se evaluarán de acuerdo a disponibilidad de cupos.`,
    '',
    'Saludos cordiales.'
  ].join('\n');
}

function ensureFinalPeriod_(value) {
  const s = asText_(value).trim();
  if (!s) return '';
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

function buildNaturalMissingPrereqsExplanation_(detailRaw, opts) {
  opts = opts || {};
  let detail = asText_(detailRaw).trim();
  if (!detail) return 'no fue posible acreditar el cumplimiento de los requisitos académicos exigidos';

  detail = detail.replace(
    /^Su plan sugiere\s+\S+\s+pero se inscribió en\s+\S+\.\s*Faltan requisitos para\s+\S+:\s*/i, ''
  );
  detail = detail.replace(/^Electivo:\s*/i, '');

  const planAlumnoMatch = detail.match(/Plan alumno:\s*([\s\S]*?)(?:\s*;\s*(?:Plan alterno|Flexibilidad):|$)/i);
  if (planAlumnoMatch) detail = planAlumnoMatch[1].trim();

  const reasons = [];
  const veranoCursos = [];   // modo verano: asignaturas que se están cursando y falta aprobar

  const sctMatch = detail.match(/SCT:\s*requiere\s*[≥>=]*\s*(\d+(?:[.,]\d+)?)\s*,\s*tiene\s*(\d+(?:[.,]\d+)?)/i);
  if (sctMatch) {
    reasons.push(`usted no cuenta con los ${sctMatch[1]} SCT aprobados exigidos (registra ${sctMatch[2]} SCT)`);
  }

  const coursePattern = /([^|;]+?)\s*\[([^\]]+)\]\s*→\s*([^|;]+)/g;
  let match;
  while ((match = coursePattern.exec(detail)) !== null) {
    let title = cleanTechnicalRequirementTitle_(match[1]);
    const codes = asText_(match[2]).trim();
    const reason = asText_(match[3]).trim().toUpperCase();
    if (!title) title = 'la asignatura requerida';

    if (opts.verano && (reason.indexOf('NO INSCRITO CONCURRENTE') !== -1 || reason.indexOf('DEBE') !== -1)) {
      // Requisito en curso en verano: lo que falta es aprobarlo (el texto que sigue lo explica)
      veranoCursos.push(`${title} [${codes}]`);
    } else if (reason.indexOf('NO INSCRITO CONCURRENTE') !== -1) {
      reasons.push(`usted no ha aprobado ni se encuentra inscrito/a concurrentemente en la asignatura ${title} [${codes}]`);
    } else if (reason.indexOf('DEBE') !== -1) {
      reasons.push(`usted no ha aprobado la asignatura ${title} [${codes}]`);
    } else if (reason.indexOf('NO MAPEADO') !== -1) {
      reasons.push(`no fue posible acreditar el requisito ${title}`);
    }
  }

  const vc = unique_(veranoCursos);
  if (vc.length) { reasons.unshift(`usted no ha aprobado ${joinSpanishList_(vc)}`); opts.cursos = vc.length; }

  const unmappedPattern = /No mapeado:\s*"([^"]+)"/gi;
  while ((match = unmappedPattern.exec(detail)) !== null) {
    reasons.push(`no fue posible acreditar el requisito ${asText_(match[1]).trim()}`);
  }

  const uniqueReasons = unique_(reasons.map(x => x.trim()).filter(Boolean));

  if (uniqueReasons.length === 0) {
    const fallback = detail
      .replace(/^OR:\s*no cumple ninguna alternativa\s*→\s*/i, '')
      .replace(/\bAlt\d+:\s*/gi, '')
      .replace(/\s*\|\|\s*/g, '; ')
      .replace(/\s*\|\s*/g, '; ')
      .replace(/\s*→\s*/g, ': ')
      .replace(/\s+/g, ' ')
      .replace(/[.;:\s]+$/, '')
      .trim();
    return fallback
      ? `no fue posible acreditar lo siguiente: ${fallback}`
      : 'no fue posible acreditar el cumplimiento de los requisitos académicos exigidos';
  }

  const joined = joinSpanishList_(uniqueReasons);
  if (/^OR:\s*no cumple ninguna alternativa/i.test(detail)) {
    return `no cumple ninguna de las alternativas establecidas, dado que ${joined}`;
  }
  return joined;
}

function cleanTechnicalRequirementTitle_(value) {
  return asText_(value).trim()
    .replace(/^OR:\s*no cumple ninguna alternativa\s*→\s*/i, '')
    .replace(/^Alt\d+:\s*/i, '')
    .replace(/^Plan alumno:\s*/i, '')
    .trim();
}

function joinSpanishList_(items) {
  const arr = unique_((items || []).map(x => asText_(x).trim()).filter(Boolean));
  if (arr.length === 0) return '';
  if (arr.length === 1) return arr[0];
  if (arr.length === 2) return `${arr[0]} y ${arr[1]}`;
  return `${arr.slice(0, -1).join(', ')} y ${arr[arr.length - 1]}`;
}

function buildCodigoIncorrectoCumpleMsg_(expectedCode, planId, enrolledCode, equivalenceNotes) {
  let msg = `Cumple requisitos para ${expectedCode} (su plan ${planId}), pero se inscribió en ${enrolledCode}.`;
  const notes = unique_((equivalenceNotes || []).map(x => asText_(x).trim()).filter(Boolean));
  if (notes.length) msg += ` Equivalencias utilizadas: ${notes.join(' | ')}`;
  return msg;
}

/* =========================
   NRC CORRECTO
========================= */
function findEquivalentNrc_(nrcIncorrecto, codigoEsperado, nrcIndex) {
  if (!nrcIncorrecto || !codigoEsperado) return { nrc: '', status: '', obs: 'Sin NRC o sin código esperado.' };
  if (!nrcIndex.periodOk) {
    return { nrc: '', status: 'SIN UG201 DEL PERIODO', obs: `Falta el listado de NRC (UG201) del período ${nrcIndex.period}.` };
  }

  const infoInc = nrcIndex.byNrc.get(nrcIncorrecto);
  if (!infoInc) return { nrc: '', status: 'NO ENCONTRADO', obs: `NRC no encontrado en el listado de NRC (UG201) del período ${nrcIndex.period}.` };

  const lcNorm = normalizeNrcKey_(infoInc.lc);
  if (!lcNorm) return { nrc: '', status: 'LC VACIO', obs: 'LC/LISTA CRUZADA vacío: no es posible identificar el NRC equivalente.' };

  const candidates = nrcIndex.byCodeLc.get(`${codigoEsperado}||${lcNorm}`) || [];
  if (!candidates.length) {
    return { nrc: '', status: 'NO ENCONTRADO', obs: `LC=${infoInc.lc} existe, pero no se encontró NRC para el código esperado ${codigoEsperado}.` };
  }

  const ranked = candidates
    .map(n => ({ nrc: n, score: scoreEquivalentNrc_(infoInc, nrcIndex.byNrc.get(n)) }))
    .sort((a, b) => b.score - a.score);

  return { nrc: cleanNrc_(ranked[0].nrc), status: '', obs: '' };
}

function nrcRow_(c, nrcInfo) {
  let obs = nrcInfo.obs ||
    `Alumno ${c.plan} inscrito en código de otro plan (inscrito ${c.codigo}, esperado ${c.codEsperado}).`;
  if (c.issue === 'CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS') {
    obs += ' Además, presenta requisitos faltantes para el código esperado.';
  } else if (c.issue === 'CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD') {
    obs += ' Cumple el código esperado solo por lista flexible: requiere autorización de la Facultad.';
  } else if (c.issue === 'CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO') {
    obs += ' Le falta un requisito del código esperado que está cursando en verano.';
  }
  return [c.rut, c.titulo, c.nrc, nrcInfo.nrc || '', obs];
}

function buildNrcPorPeriodoIndex_(data, period) {
  if (!data || data.length < 2) throw new Error('El listado de NRC (UG201) no tiene datos.');

  const h = headerIndex_(data[0]);
  const cPer = findColOneOf_(h, ['PERIODO']);
  const cNrc = mustColOneOf_(h, ['NRC']);
  const cCod = mustColOneOf_(h, ['CODIGO']);
  const cLc = mustColOneOf_(h, ['LC', 'LISTA CRUZADA']);
  const cSecc = findColOneOf_(h, ['SECC.', 'SECC', 'SECCION', 'SECCIÓN']);
  const cTipo = findColOneOf_(h, ['TIPO', 'TIPO HORARIO', 'TIPO DE REUNION', 'TIPO DE REUNIÓN']);

  const byNrc = new Map();
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const nrc = cleanNrc_(row[cNrc]);
    const codigo = cleanCode_(row[cCod]);
    if (!nrc || !codigo) continue;
    if (period && cPer !== null && cleanCatalog_(row[cPer]) && cleanCatalog_(row[cPer]) !== period) continue;
    const lc = asText_(row[cLc]).trim();
    const secc = cSecc === null ? '' : asText_(row[cSecc]).trim();
    const tipo = cTipo === null ? '' : normalizeNrcKey_(row[cTipo]);

    let rec = byNrc.get(nrc);
    if (!rec) { rec = { nrc, codigo, lc, secc, tipos: new Set() }; byNrc.set(nrc, rec); }
    if (!rec.lc && lc) rec.lc = lc;
    if (!rec.secc && secc) rec.secc = secc;
    if (tipo) rec.tipos.add(tipo);
  }

  const byCodeLc = new Map();
  for (const rec of byNrc.values()) {
    const lcNorm = normalizeNrcKey_(rec.lc);
    if (!lcNorm) continue;
    const key = `${rec.codigo}||${lcNorm}`;
    let arr = byCodeLc.get(key);
    if (!arr) { arr = []; byCodeLc.set(key, arr); }
    if (!arr.includes(rec.nrc)) arr.push(rec.nrc);
  }
  return { byNrc, byCodeLc, periodOk: byNrc.size > 0, period };
}

function scoreEquivalentNrc_(actual, cand) {
  if (!cand) return -1;
  let score = 0;
  const a = normalizeNrcKey_(actual && actual.secc);
  const b = normalizeNrcKey_(cand.secc);
  if (a && b && a === b) score += 1000;

  const at = (actual && actual.tipos) || new Set();
  const ct = cand.tipos || new Set();
  let overlap = 0;
  for (const t of at) if (ct.has(t)) overlap++;
  score += overlap * 20;
  if (at.size > 0 && at.size === ct.size && overlap === at.size) score += 5;
  return score;
}

function normalizeNrcKey_(v) {
  return asText_(v).trim().toUpperCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/* =========================
   ELECTIVOS
   Columnas: CODIGO, TITULO, PE, ESPECIALIDAD y, opcionales, MENCION y
   REQUISITO. Cada fila es una combinación carrera / plan / mención.
========================= */
function buildElectivosIndex_(sheet, menciones) {
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) throw new Error(`No hay datos en "${sheet.getName()}"`);

  const h = headerIndex_(data[0]);
  const cCod = mustCol_(h, 'CODIGO');
  const cTit = mustCol_(h, 'TITULO');
  const cPe = mustColOneOf_(h, ['PE']);
  const cEsp = mustColOneOf_(h, ['ESPECIALIDAD']);
  let cMen = findColOneOf_(h, ['MENCION', 'MENCIÓN']);
  if (cMen === null) {
    for (const [k, i] of h.entries()) if (normalizeTitle_(k).startsWith('MENCION')) { cMen = i; break; }
  }
  const cReq = findColOneOf_(h, ['REQUISITO', 'REQUISITOS']);

  const byCode = new Map();
  const byTitle = new Map();
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const code = cleanCode_(row[cCod]);
    if (!code) continue;
    const title = asText_(row[cTit]).trim();
    const esp = parseListSet_(row[cEsp]);
    const menc = new Set();
    if (cMen !== null) {
      for (const part of splitList_(asText_(row[cMen]))) {
        const p = part.trim().toUpperCase();
        if (!p) continue;
        // Acepta el código de mención (GOP) o un nombre registrado en MENCIONES
        let resolved = p;
        for (const car of esp) {
          const r = resolveMencion_(menciones, car, p);
          if (r) { resolved = r; break; }
        }
        menc.add(resolved);
      }
    }
    const r = {
      title,
      pe: parsePeTokens_(row[cPe]),
      esp,
      menc,
      req: cReq === null ? '' : asText_(row[cReq]).trim()
    };

    let e = byCode.get(code);
    if (!e) { e = { title, rows: [], pe: new Set(), especialidades: new Set() }; byCode.set(code, e); }
    e.title = e.title || title;
    e.rows.push(r);
    for (const x of r.pe) e.pe.add(x);
    for (const x of r.esp) e.especialidades.add(x);

    const tn = normalizeTitle_(title);
    if (tn) {
      const arr = byTitle.get(tn) || [];
      if (!arr.includes(code)) arr.push(code);
      byTitle.set(tn, arr);
    }
  }
  return { byCode, byTitle };
}

/**
 * ¿El electivo está permitido para el alumno? Basta una fila que coincida
 * en carrera (ESPECIALIDAD), plan (PE) y mención (si la fila la indica y
 * se conoce la mención del alumno).
 */
function electiveCheck_(elec, plan, carrera, mencion, plans) {
  if (!elec) return { allowed: false, espOk: false, reason: 'no está en ELECTIVOS', row: null };
  const car = asText_(carrera).trim().toUpperCase();
  let espOk = false, peOk = false, mencOk = false;
  for (const r of elec.rows) {
    const e = !r.esp.size || (!!car && r.esp.has(car));
    const p = electivePeAllows_(r.pe, plan, plans);
    const m = !r.menc.size || !mencion || r.menc.has(mencion);
    if (e) espOk = true;
    if (e && p) peOk = true;
    if (e && p && m) mencOk = true;
    if (e && p && m) return { allowed: true, espOk: true, reason: '', row: r };
  }
  let reason;
  if (!espOk) reason = `ESPECIALIDAD=${Array.from(elec.especialidades).join(',') || '(TODAS)'} no incluye CARRERA=${car || '(VACIO)'}`;
  else if (!peOk) reason = `PE=${Array.from(elec.pe).join(',')} no permite el plan ${plan.id}`;
  else {
    const mens = unique_(elec.rows
      .filter(r => (!r.esp.size || r.esp.has(car)) && electivePeAllows_(r.pe, plan, plans))
      .flatMap(r => Array.from(r.menc)));
    reason = `para el plan ${plan.id} solo está abierto a la(s) mención(es) ${mens.join(', ')} y el alumno es de ${mencion}`;
  }
  return { allowed: false, espOk, reason, row: null };
}

/**
 * PE puede ser BOTH, una familia (OLD, PE2026, PE2027...), un PLAN_ID o un
 * período de catálogo (202610, 202710...). Los períodos se traducen a familia
 * con las reglas globales "*" de CONFIG_PLANES (ver electivePeAllows_).
 */
function parsePeTokens_(v) {
  const out = new Set();
  for (const raw of splitList_(asText_(v))) {
    const s = raw.trim().toUpperCase().replace(/\s+/g, '');
    if (!s) continue;
    if (s === 'AMBOS' || s === 'TODOS') out.add('BOTH');
    else out.add(s);
  }
  return out;
}

/** Familia de un período de catálogo según las reglas globales; si ninguna aplica, OLD. */
function familyForCatalog_(plans, catalog) {
  const p = resolvePlan_(plans, '', catalog);
  return p && p.familia ? p.familia : 'OLD';
}

function electivePeAllows_(peSet, plan, plans) {
  if (!peSet || peSet.size === 0 || peSet.has('BOTH')) return true;

  const tokens = new Set();
  for (const t of peSet) tokens.add(/^\d{6}$/.test(t) ? familyForCatalog_(plans, t) : t);

  const known = new Set(['OLD']);
  for (const p of plans) { known.add(p.id.toUpperCase()); if (p.familia) known.add(p.familia); }

  let anyKnown = false;
  for (const t of tokens) if (known.has(t)) anyKnown = true;
  if (!anyKnown) return true;   // valor no reconocido: no se rechaza

  return tokens.has(plan.id.toUpperCase()) || (plan.familia && tokens.has(plan.familia));
}

/**
 * Requisitos de electivos, formato del documento de electivos:
 *   MICROECONOMIA (ICI3204) "Y" FINANZAS II (ICI4230) "O" INSTRUMENTOS FINANCIEROS (ICI5102)
 *   FINANZAS I (ICI4120) "O" FINANZAS (ICI4103) CONCURRENCIA FINANZAS II (ICI4230)
 * Cada ítem = título + códigos entre paréntesis (cualquiera sirve).
 * "O" une más fuerte que "Y"; sin conector (o con CONCURRENCIA) = "Y".
 * CONCURRENTE / CONCURRENCIA: el ítem se acepta también si está inscrito.
 */
const ELECTIVE_PARSE_CACHE_ = new Map();
function parseElectiveReq_(raw) {
  const s0 = asText_(raw).replace(/[“”]/g, '"').trim();
  if (ELECTIVE_PARSE_CACHE_.has(s0)) return ELECTIVE_PARSE_CACHE_.get(s0);

  let sct = null;
  const reS = /(\d+)\s*SCT/ig;
  let m;
  while ((m = reS.exec(s0)) !== null) sct = Math.max(sct || 0, parseInt(m[1], 10));

  const clauses = [];
  let current = null;
  let pos = 0;
  const reG = /\(([^()]*)\)/g;
  while ((m = reG.exec(s0)) !== null) {
    const codes = extractCodes_(m[1]);
    const before = s0.slice(pos, m.index);
    pos = reG.lastIndex;
    if (!codes.length) continue;
    const up = before.toUpperCase();
    const isOr = /"\s*O\s*"/.test(up) || /^\s*O\s+/.test(up);
    const concurrent = /CONCURREN/.test(up);
    const title = before
      .replace(/"\s*[YO]\s*"/gi, ' ')
      .replace(/\bCONCURREN\w*/gi, ' ')
      .replace(/^\s*[YO]\s+/i, ' ')
      .replace(/[()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const item = { title: title || codes.join('/'), codes, concurrent };
    // Un "O" dentro de un ítem concurrente sigue siendo concurrente
    if (current && isOr && current[0].concurrent) item.concurrent = true;
    if (current && isOr) current.push(item);
    else { current = [item]; clauses.push(current); }
  }
  const out = { sct, clauses };
  ELECTIVE_PARSE_CACHE_.set(s0, out);
  return out;
}

function evaluateElectiveReq_(raw, student, courseEquivalence) {
  const parsed = parseElectiveReq_(raw);
  const issues = [];
  const missingItems = [];
  const extraSources = [];
  const notes = [];

  if (parsed.sct !== null && (student.sct + 1e-9) < parsed.sct) {
    issues.push(`SCT: requiere ≥ ${parsed.sct}, tiene ${Math.floor(student.sct)}`);
  }
  for (const clause of parsed.clauses) {
    let ok = false;
    for (const it of clause) {
      const met = isAnyCodeSatisfied_(it.codes, student, it.concurrent, courseEquivalence);
      if (met.ok) {
        ok = true;
        if (met.source) extraSources.push(`${it.title} → ${met.matchedCode} aprobado en ${met.source}`);
        if (met.matchedBy.indexOf('EQUIVALENTE') !== -1 || met.source) {
          notes.push(`${it.title}: requisito ${it.codes.join('/')} cumplido con ${met.matchedCode}`);
        }
        break;
      }
    }
    if (ok) continue;
    const title = clause.map(it => it.title).join(' o ');
    const codes = unique_(clause.flatMap(it => it.codes));
    const conc = clause.every(it => it.concurrent);
    const reason = conc ? 'DEBE y no inscrito concurrente (ni código equivalente)' : 'DEBE (sin código equivalente aprobado)';
    issues.push(`${title} [${codes.join('/')}] → ${reason}`);
    missingItems.push({ title, codes: expandEquivalentCodes_(codes, courseEquivalence), isConcurrent: conc, reason });
  }
  return {
    cumple: issues.length === 0,
    detalle: issues.join(' | '),
    missingByAlt: [{ altIndex: 1, missingItems }],
    equivalenceNotes: unique_(notes),
    extraSources: unique_(extraSources)
  };
}

/* =========================
   LISTA FLEXIBLE
========================= */
function buildFlexIndex_(rows, catalogs) {
  const titleNormSet = new Set();
  const codeSet = new Set();
  const minByCode = new Map();
  const minByTitle = new Map();
  const rowByCode = new Map();
  const rowByTitle = new Map();
  for (const r of rows) {
    const tn = normalizeTitle_(r.title);
    if (!tn) continue;
    titleNormSet.add(tn);
    rowByTitle.set(tn, r);
    if (r.minimo) minByTitle.set(tn, r.minimo);
    for (const c of resolveAnyCodesByTitle_Multi_(r.title, catalogs)) {
      codeSet.add(c);
      if (!rowByCode.has(c)) rowByCode.set(c, r);
      if (r.minimo) minByCode.set(c, r.minimo);
    }
  }
  return { titleNormSet, codeSet, minByCode, minByTitle, rowByCode, rowByTitle };
}

function isFlexibleCourse_(code, title, flex) {
  if (flex.codeSet.has(cleanCode_(code))) return true;
  const tn = normalizeTitle_(title);
  return tn ? flex.titleNormSet.has(tn) : false;
}

/** Vacío o "cualquiera de los sets" = basta cumplir los requisitos de otro plan. */
function isAnySetMin_(minimo) {
  const s = normalizeTitle_(minimo);
  return !s || s.indexOf('CUALQUIER') !== -1 || s.indexOf('AL MENOS UNO') !== -1;
}

/**
 * Evalúa la flexibilidad (alumno que no cumple los requisitos de su plan):
 *   1. Si la fila de LISTA_FLEXIBLE tiene REQUISITO MINIMO, se evalúa ese texto.
 *   2. Si no (o dice "cualquiera de los sets"), se evalúan los requisitos de
 *      los OTROS planes escritos en la propia fila (REQUISITOS PE2026,
 *      REQUISITOS PE2027...): basta cumplir uno de ellos.
 *   3. Si la fila no trae esas columnas, se buscan los requisitos del mismo
 *      curso en los otros catálogos (por código, homologación o título).
 */
function evaluateFlex_(code, title, student, planCatalog, otherCatalogs, ctx) {
  const minimo = ctx.flex.minByCode.get(code) || ctx.flex.minByTitle.get(normalizeTitle_(title)) || '';
  if (minimo && !isAnySetMin_(minimo)) {
    const ev = evaluatePrereqs_({
      courseCode: code, reqRaw: minimo, student,
      mainCatalog: planCatalog, fallbackCatalogs: otherCatalogs,
      courseEquivalence: ctx.courseEquivalence
    });
    return { ok: ev.cumple, ev, reqRaw: `Mínimo: ${minimo}`, how: `el requisito mínimo de la lista flexible (${minimo})` };
  }

  const row = ctx.flex.rowByCode.get(code) || ctx.flex.rowByTitle.get(normalizeTitle_(title));
  if (row && row.reqs && row.reqs.length) {
    const own = new Set([student.plan.familia, student.plan.id.toUpperCase()]);
    const others = row.reqs.filter(x => !own.has(x.familia));
    let firstRow = null;
    for (const x of others) {
      const e = evaluatePrereqs_({
        courseCode: code, reqRaw: x.req, student,
        mainCatalog: planCatalog, fallbackCatalogs: otherCatalogs,
        courseEquivalence: ctx.courseEquivalence
      });
      if (!firstRow) firstRow = { e, raw: `${x.familia}: ${x.req}` };
      if (e.cumple) {
        return { ok: true, ev: e, reqRaw: `${x.familia}: ${x.req}`, how: `los requisitos del ${x.familia} según la lista flexible (${x.req})` };
      }
    }
    if (firstRow) return { ok: false, ev: firstRow.e, reqRaw: firstRow.raw, how: '' };
  }

  let first = null;
  for (const altCat of otherCatalogs) {
    const look = getAltPlanRequisitos_(code, title, altCat, ctx.homolog);
    const raw = asText_(look.reqRaw).trim();
    if (!raw) continue;
    const e = evaluatePrereqs_({
      courseCode: look.altCodeForDisplay || code, reqRaw: raw, student,
      mainCatalog: altCat, fallbackCatalogs: ctx.planCatalogs.filter(c => c !== altCat),
      courseEquivalence: ctx.courseEquivalence
    });
    if (!first) first = { raw, e, cat: altCat, code: look.altCodeForDisplay };
    if (e.cumple) {
      return { ok: true, ev: e, reqRaw: raw, how: `los requisitos de ${look.altCodeForDisplay} en ${altCat.name} (${raw})` };
    }
  }
  return first
    ? { ok: false, ev: first.e, reqRaw: first.raw, how: '' }
    : { ok: false, ev: null, reqRaw: '', how: '' };
}

/* =========================
   REQUISITOS: PARSER Y EVALUACIÓN
========================= */
function parseRequisitos_(reqRaw) {
  const s0 = asText_(reqRaw).trim();
  if (!s0) return { sctRequired: null, groups: [] };

  const re = /(\d+)\s*SCT/ig;
  let m;
  let sctMax = null;
  while ((m = re.exec(s0)) !== null) {
    const n = parseInt(m[1], 10);
    if (!isNaN(n)) sctMax = sctMax === null ? n : Math.max(sctMax, n);
  }

  const groups = [];
  for (let part of splitTopLevelOr_(s0)) {
    part = trimOuterParens_(part.trim());
    const group = [];
    for (let it of splitTopLevel_(part, ',')) {
      it = asText_(it).trim();
      if (!it) continue;
      if (/\bSCT\b/i.test(it) && /\d/.test(it)) continue;
      const concurrent = /\(p\)/i.test(it);
      it = it.replace(/\(p\)/ig, ' ').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!it) continue;
      group.push({ title: it, concurrent });
    }
    if (group.length) groups.push(mergeCommaTitles_(group));
  }
  return { sctRequired: sctMax, groups };
}

/**
 * Une ítems separados por coma que en realidad forman un solo título de
 * catálogo (ej.: "Ecología, Medio Ambiente y Energía").
 */
function mergeCommaTitles_(group) {
  const titles = getAllCatalogTitleNorms_();
  if (!titles || !titles.size) return group;

  const out = [];
  for (let i = 0; i < group.length; i++) {
    let merged = null;
    for (let j = group.length - 1; j > i; j--) {
      const candidate = group.slice(i, j + 1).map(x => x.title).join(', ');
      if (titles.has(normalizeTitle_(candidate))) {
        merged = { title: candidate, concurrent: group.slice(i, j + 1).some(x => x.concurrent), span: j };
        break;
      }
    }
    if (merged) { out.push({ title: merged.title, concurrent: merged.concurrent }); i = merged.span; }
    else out.push(group[i]);
  }
  return out;
}

let ALL_TITLE_NORMS_ = null;
function getAllCatalogTitleNorms_() { return ALL_TITLE_NORMS_; }

const PARSE_CACHE_ = new Map();
function parseRequisitosCached_(reqRaw) {
  const k = asText_(reqRaw);
  if (!PARSE_CACHE_.has(k)) PARSE_CACHE_.set(k, parseRequisitos_(k));
  return PARSE_CACHE_.get(k);
}

function evaluatePrereqs_(args) {
  const { courseCode, reqRaw, student, mainCatalog, fallbackCatalogs, courseEquivalence } = args;
  const parsed = parseRequisitosCached_(reqRaw);

  const issues = [];
  const missingByAlt = [];
  const equivalenceNotes = [];
  const extraSources = [];

  if (parsed.sctRequired !== null && (student.sct + 1e-9) < parsed.sctRequired) {
    issues.push(`SCT: requiere ≥ ${parsed.sctRequired}, tiene ${Math.floor(student.sct)}`);
  }

  if (parsed.groups.length) {
    let anyGroupOk = false;
    const altDetails = [];
    const groupExtra = [];

    for (let g = 0; g < parsed.groups.length; g++) {
      const missTexts = [];
      const missItems = [];
      const extraHere = [];
      const notesHere = [];

      for (const reqItem of parsed.groups[g]) {
        const expanded = expandRequirementItem_(reqItem.title, courseCode, mainCatalog, fallbackCatalogs, courseEquivalence);

        for (const ex of expanded) {
          if (!ex.codes.length) {
            missTexts.push(`No mapeado: "${ex.title}"`);
            missItems.push({ title: ex.title, codes: [], isConcurrent: !!reqItem.concurrent, reason: 'NO MAPEADO' });
            continue;
          }

          const met = isAnyCodeSatisfied_(
            ex.baseCodes.length ? ex.baseCodes : ex.codes,
            student, reqItem.concurrent, courseEquivalence
          );

          if (!met.ok) {
            missTexts.push(`${ex.title} [${met.checkedCodes.join('/')}] → ${met.reason}`);
            missItems.push({ title: ex.title, codes: met.checkedCodes, isConcurrent: !!reqItem.concurrent, reason: met.reason });
          } else {
            if (met.matchedBy.indexOf('EQUIVALENTE') !== -1 || met.source) {
              notesHere.push(
                `${ex.title}: requisito ${ex.baseCodes.join('/') || ex.codes[0]} cumplido con ${met.matchedCode}` +
                ` (${met.source ? met.source : met.matchedBy}).`
              );
            }
            if (met.source) extraHere.push(`${ex.title} → ${met.matchedCode} aprobado en ${met.source}`);
          }
        }
      }

      missingByAlt.push({ altIndex: g + 1, missingItems: missItems });

      if (!missTexts.length) {
        anyGroupOk = true;
        equivalenceNotes.push(...notesHere);
        groupExtra.push(...extraHere);
        break;
      }
      equivalenceNotes.push(...notesHere);
      altDetails.push(`Alt${g + 1}: ${missTexts.join(' | ')}`);
    }

    if (!anyGroupOk) {
      issues.push(parsed.groups.length === 1
        ? altDetails[0].replace(/^Alt1:\s*/, '')
        : `OR: no cumple ninguna alternativa → ${altDetails.join(' || ')}`);
    } else {
      extraSources.push(...groupExtra);
    }
  }

  return {
    cumple: issues.length === 0,
    detalle: issues.join(' ; '),
    missingByAlt,
    equivalenceNotes: unique_(equivalenceNotes),
    extraSources: unique_(extraSources)
  };
}

function isAnyCodeSatisfied_(codes, student, concurrent, courseEquivalence) {
  const baseCodes = unique_((codes || []).map(cleanCode_).filter(Boolean));
  const checkedCodes = expandEquivalentCodes_(baseCodes, courseEquivalence);
  const baseSet = new Set(baseCodes);
  const by = (c, kind) => `${kind}_${baseSet.has(c) ? 'DIRECTO' : 'EQUIVALENTE'}`;

  // 1) Aprobado en el cumplimiento de malla (directo o equivalente)
  for (const c of checkedCodes) {
    if ((student.status.get(c) || '') === 'APROBADO') {
      return { ok: true, reason: '', matchedCode: c, matchedBy: by(c, 'APROBADO'), source: '', checkedCodes };
    }
  }
  // 2) Concurrente inscrito
  if (concurrent) {
    for (const c of checkedCodes) {
      if (student.enrolled.has(c)) {
        return { ok: true, reason: '', matchedCode: c, matchedBy: by(c, 'CONCURRENTE'), source: '', checkedCodes };
      }
    }
  }
  // 3) Aprobado en CAPP ADICIONAL / CODIGO ALTERNATIVO
  for (const c of checkedCodes) {
    if (student.extra.has(c)) {
      return { ok: true, reason: '', matchedCode: c, matchedBy: by(c, 'APROBADO'), source: student.extra.get(c), checkedCodes };
    }
  }
  // 4) Solo en la re-evaluación de verano: cursando el requisito en verano
  if (student.summerAsApproved) {
    for (const c of checkedCodes) {
      if (student.verano.has(c)) {
        return { ok: true, reason: '', matchedCode: c, matchedBy: by(c, 'VERANO'), source: '', checkedCodes };
      }
    }
  }

  return {
    ok: false,
    reason: concurrent ? 'DEBE y no inscrito concurrente (ni código equivalente)' : 'DEBE (sin código equivalente aprobado)',
    checkedCodes
  };
}

function expandRequirementItem_(title, parentCode, mainCatalog, fallbackCatalogs, courseEquivalence) {
  const t = asText_(title).trim();
  if (!t) return [{ title: t, codes: [], baseCodes: [] }];

  const whole = resolveCodesByTitleWithScore_(t, parentCode, mainCatalog, fallbackCatalogs);
  if (whole.codes.length) {
    const baseCodes = unique_(whole.codes.map(cleanCode_).filter(Boolean));
    return [{ title: t, baseCodes, codes: expandEquivalentCodes_(baseCodes, courseEquivalence) }];
  }

  if (/\sY\s/.test(normalizeTitle_(t))) {
    const parts = t.split(/\s+y\s+/i).map(x => x.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const expanded = [];
      for (const p of parts) {
        const res = resolveCodesByTitleWithScore_(p, parentCode, mainCatalog, fallbackCatalogs);
        if (!res.codes.length || res.score < 0.78) return [{ title: t, codes: [], baseCodes: [] }];
        const baseCodes = unique_(res.codes.map(cleanCode_).filter(Boolean));
        expanded.push({ title: p, baseCodes, codes: expandEquivalentCodes_(baseCodes, courseEquivalence) });
      }
      return expanded;
    }
  }
  return [{ title: t, codes: [], baseCodes: [] }];
}

const RESOLVE_CACHE_ = new Map();
function resolveCodesByTitleWithScore_(title, parentCode, mainCatalog, fallbackCatalogs) {
  const tNorm = normalizeTitle_(title);
  if (!tNorm) return { codes: [], score: 0 };

  const key = [tNorm, cleanCode_(parentCode).slice(0, 3), mainCatalog.name]
    .concat(fallbackCatalogs.map(c => c.name)).join('§');
  if (RESOLVE_CACHE_.has(key)) return RESOLVE_CACHE_.get(key);

  let result = null;
  for (const cat of [mainCatalog].concat(fallbackCatalogs)) {
    const exact = cat.titleToCodes.get(tNorm);
    if (exact) { result = { codes: normalizeCodesPick_(exact, parentCode), score: 1 }; break; }
    const best = bestTitleKeyWithScore_(tNorm, cat);
    if (best.key && best.score >= 0.72) {
      result = { codes: normalizeCodesPick_(cat.titleToCodes.get(best.key), parentCode), score: best.score };
      break;
    }
  }
  if (!result) {
    let s = 0;
    for (const cat of [mainCatalog].concat(fallbackCatalogs)) s = Math.max(s, bestTitleKeyWithScore_(tNorm, cat).score);
    result = { codes: [], score: s };
  }
  RESOLVE_CACHE_.set(key, result);
  return result;
}

function normalizeCodesPick_(codes, parentCode) {
  const arr = (Array.isArray(codes) ? codes : [codes]).map(cleanCode_);
  if (arr.length <= 1) return arr;
  const pref = cleanCode_(parentCode).slice(0, 3);
  if (pref) {
    const filtered = arr.filter(c => c.startsWith(pref));
    if (filtered.length) return filtered;
  }
  return [arr[0]];
}

/* =========================
   CUMPLIMIENTO / CAPP
========================= */
function buildCumplimientoIndex_(data) {
  if (!data || data.length < 2) throw new Error('El cumplimiento de malla (RA311) no tiene datos.');

  const h = headerIndex_(data[0]);
  const cRut = mustCol_(h, 'RUT');
  const cCod = mustCol_(h, 'CODIGO');
  const cEst = mustCol_(h, 'ESTADO CURSO');
  const cCred = mustColOneOf_(h, ['CREDITOS', 'CRÉDITOS', 'CREDITO', 'CRÉDITO']);
  const cCarr = findColOneOf_(h, ['CARRERA', 'CARRERA BANNER 2026', 'CARRERA BANNER', 'CARRERA_BANNER', 'CARRERA_BANNER_2026']);
  const cPer = findColOneOf_(h, ['PERIODO CURSADO']);
  const cNrc = findColOneOf_(h, ['NRC']);
  const cTitAlt = findColOneOf_(h, ['TITULO ALTERNATIVO']);
  const cAlt = findColOneOf_(h, ['CODIGO ALTERNATIVO', 'CÓDIGO ALTERNATIVO', 'CODIGO_ALTERNATIVO']);
  const cCursado = findColOneOf_(h, ['CODIGO CURSADO']);

  const statusByRut = new Map();
  const cursadoApprovedByRut = new Map();
  const carreraByRut = new Map();
  const sctRawByRut = new Map();
  const sctUnitsByRut = new Map();   // rut -> Map(llaveCurso -> créditos)
  const altApprovedByRut = new Map();

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const rut = cleanRut_(row[cRut]);
    const code = cleanCode_(row[cCod]);
    if (!rut || !code) continue;

    const estado = asText_(row[cEst]).trim().toUpperCase();

    let m = statusByRut.get(rut);
    if (!m) { m = new Map(); statusByRut.set(rut, m); }
    if (m.get(code) !== 'APROBADO') m.set(code, estado);

    if (cCarr !== null && !carreraByRut.has(rut)) {
      const carr = asText_(row[cCarr]).trim();
      if (carr) carreraByRut.set(rut, carr);
    }

    if (estado !== 'APROBADO') continue;

    const cred = toNumberStrict_(row[cCred]);
    const add = isNaN(cred) ? 0 : cred;
    sctRawByRut.set(rut, (sctRawByRut.get(rut) || 0) + add);

    // SCT: un curso cursado se cuenta una sola vez aunque cubra varias reglas
    const per = cPer === null ? '' : cleanCatalog_(row[cPer]);
    const nrc = cNrc === null ? '' : cleanNrc_(row[cNrc]);
    const titAlt = cTitAlt === null ? '' : normalizeTitle_(row[cTitAlt]);
    const unitKey = nrc
      ? `P${per}|N${nrc}`
      : (titAlt ? `P${per}|T${titAlt}` : `P${per}|C${code}|R${i}`);

    let u = sctUnitsByRut.get(rut);
    if (!u) { u = new Map(); sctUnitsByRut.set(rut, u); }
    u.set(unitKey, Math.max(u.get(unitKey) || 0, add));

    if (cCursado !== null) {
      const cc = cleanCode_(row[cCursado]);
      if (cc) {
        let s = cursadoApprovedByRut.get(rut);
        if (!s) { s = new Set(); cursadoApprovedByRut.set(rut, s); }
        s.add(cc);
      }
    }

    if (cAlt !== null) {
      const parts = asText_(row[cAlt]).split(/[,;|/]+/).map(cleanCode_).filter(Boolean);
      if (parts.length) {
        let s = altApprovedByRut.get(rut);
        if (!s) { s = new Set(); altApprovedByRut.set(rut, s); }
        for (const p of parts) s.add(p);
      }
    }
  }

  const sctByRut = new Map();
  for (const [rut, units] of sctUnitsByRut.entries()) {
    let s = 0;
    for (const v of units.values()) s += v;
    sctByRut.set(rut, s);
  }

  return { statusByRut, carreraByRut, sctByRut, sctRawByRut, altApprovedByRut, cursadoApprovedByRut };
}

function buildCappApprovedIndex_(data) {
  const out = new Map();
  if (!data || data.length < 2) return out;

  const h = headerIndex_(data[0]);
  const cRut = mustCol_(h, 'RUT');
  const cCod = mustCol_(h, 'CODIGO');
  const cEst = mustCol_(h, 'ESTADO CURSO');

  for (let i = 1; i < data.length; i++) {
    const rut = cleanRut_(data[i][cRut]);
    const code = cleanCode_(data[i][cCod]);
    if (!rut || !code) continue;
    if (asText_(data[i][cEst]).trim().toUpperCase() !== 'APROBADO') continue;
    let m = out.get(rut);
    if (!m) { m = new Map(); out.set(rut, m); }
    m.set(code, 'CAPP ADICIONAL');
  }
  return out;
}

/* =========================
   CATÁLOGOS
========================= */
function buildCatalogIndex_(sheet, name) {
  const all = sheet.getDataRange().getValues();
  // El encabezado puede no estar en la fila 1 (ej. fila "Especialidades" encima)
  let hr = 0;
  for (let i = 0; i < Math.min(5, all.length); i++) {
    const set = new Set(all[i].map(x => asText_(x).trim().toUpperCase()));
    if (set.has('CODIGO') && set.has('TITULO')) { hr = i; break; }
  }
  const data = all.slice(hr);
  if (data.length < 2) throw new Error(`No hay datos en "${sheet.getName()}"`);

  const h = headerIndex_(data[0]);
  const cCode = mustCol_(h, 'CODIGO');
  const cTit = mustCol_(h, 'TITULO');
  const cReq = mustCol_(h, 'Requisitos');
  const cConc = findColOneOf_(h, ['CONCENTRACION', 'CONCENTRACIÓN', 'COCENTRACIÓN', 'COCENTRACION']);

  const majorCols = [];
  for (let j = 0; j < data[0].length; j++) {
    const t = normalizeHeaderToken_(data[0][j]);
    if (MAJOR_COLUMNS.includes(t)) majorCols.push({ major: t, col: j });
  }

  const codeToReq = new Map();
  const codeToTitle = new Map();
  const titleToCodes = new Map();
  const codeToMajorFlags = new Map();
  const codeToMajorRaw = new Map();
  const codeToConcentracion = new Map();

  for (let i = 1; i < data.length; i++) {
    const code = cleanCode_(data[i][cCode]);
    if (!code) continue;

    const title = asText_(data[i][cTit]).trim();
    const titleNorm = normalizeTitle_(title);
    codeToReq.set(code, asText_(data[i][cReq]));
    codeToTitle.set(code, title);

    if (titleNorm) {
      const arr = titleToCodes.get(titleNorm) || [];
      arr.push(code);
      titleToCodes.set(titleNorm, arr);
      if (!ALL_TITLE_NORMS_) ALL_TITLE_NORMS_ = new Set();
      ALL_TITLE_NORMS_.add(titleNorm);
    }

    const flags = new Map();
    const raws = new Map();
    for (const mc of majorCols) {
      const raw = asText_(data[i][mc.col]).replace(/ /g, ' ').trim();
      flags.set(mc.major, !!raw);
      raws.set(mc.major, raw);
    }
    codeToMajorFlags.set(code, flags);
    codeToMajorRaw.set(code, raws);
    codeToConcentracion.set(code, cConc === null ? '' : asText_(data[i][cConc]).trim());
  }

  const stop = stopwordsSet_();
  const keysMeta = [];
  for (const key of titleToCodes.keys()) {
    keysMeta.push({
      key,
      tokens: new Set(key.split(' ').filter(t => t && !stop.has(t))),
      compact: key.replace(/\s+/g, '')
    });
  }

  return {
    name: name || sheet.getName(),
    codeToReq, codeToTitle, titleToCodes, keysMeta,
    codeToMajorFlags, codeToMajorRaw, codeToConcentracion,
    bestCache: new Map()
  };
}

/**
 * Equivalencia académica (para acreditar requisitos): códigos con el mismo
 * título normalizado en cualquier catálogo cargado + pares de la hoja
 * EQUIVALENCIAS + (opcional) homologaciones.
 */
function buildCourseEquivalenceIndex_(catalogIndexes, explicitPairs, homologIndex, noEq) {
  const codeToEquivalentCodes = new Map();
  const addAll = (codes) => {
    for (const c of codes) {
      let s = codeToEquivalentCodes.get(c);
      if (!s) { s = new Set(); codeToEquivalentCodes.set(c, s); }
      for (const d of codes) s.add(d);
    }
  };

  const byTitle = new Map();
  for (const cat of catalogIndexes) {
    for (const [titleNorm, codes] of cat.titleToCodes.entries()) {
      let s = byTitle.get(titleNorm);
      if (!s) { s = new Set(); byTitle.set(titleNorm, s); }
      for (const c of codes) s.add(cleanCode_(c));
    }
  }
  for (const s of byTitle.values()) addAll(Array.from(s));
  for (const [a, b] of (explicitPairs || [])) addAll([a, b]);
  if (homologIndex) {
    for (const [a, set] of homologIndex.entries()) for (const b of set) addAll([a, b]);
  }
  // Pares declarados como NO equivalentes (aunque compartan título o fila)
  if (noEq && noEq.size) {
    for (const [a, set] of codeToEquivalentCodes.entries()) {
      for (const b of Array.from(set)) if (noEq.has(`${a}|${b}`)) set.delete(b);
    }
  }

  return { codeToEquivalentCodes };
}

function expandEquivalentCodes_(codes, courseEquivalence) {
  const out = [];
  const seen = new Set();
  for (const raw of codes || []) {
    const code = cleanCode_(raw);
    if (!code) continue;
    if (!seen.has(code)) { seen.add(code); out.push(code); }
    const eq = courseEquivalence.codeToEquivalentCodes.get(code);
    if (eq) for (const e of eq) if (!seen.has(e)) { seen.add(e); out.push(e); }
  }
  return out;
}

function bestTitleKeyWithScore_(titleNorm, catalog) {
  if (catalog.bestCache.has(titleNorm)) return catalog.bestCache.get(titleNorm);

  const stop = stopwordsSet_();
  const tSet = new Set(titleNorm.split(' ').filter(t => t && !stop.has(t)));
  const tCompact = titleNorm.replace(/\s+/g, '');

  let bestKey = null;
  let bestScore = 0;
  for (const meta of catalog.keysMeta) {
    let inter = 0;
    for (const t of tSet) if (meta.tokens.has(t)) inter++;
    const tokScore = inter / Math.max(1, tSet.size);
    const bonus = meta.key.indexOf(titleNorm) !== -1 ? 0.25 : 0;
    const score = Math.max(tokScore + bonus, levenshteinSimilarity_(tCompact, meta.compact));
    if (score > bestScore) { bestScore = score; bestKey = meta.key; }
  }
  const res = { key: bestKey, score: bestScore };
  catalog.bestCache.set(titleNorm, res);
  return res;
}

function resolveAnyCodesByTitle_Multi_(title, catalogs) {
  const out = new Set();
  const tNorm = normalizeTitle_(title);
  if (!tNorm) return [];
  for (const cat of catalogs) for (const c of (cat.titleToCodes.get(tNorm) || [])) out.add(cleanCode_(c));
  if (!out.size) {
    for (const cat of catalogs) {
      const best = bestTitleKeyWithScore_(tNorm, cat);
      if (best.key && best.score >= 0.72) for (const c of cat.titleToCodes.get(best.key) || []) out.add(cleanCode_(c));
    }
  }
  return Array.from(out);
}

/** Requisitos del mismo curso en otro catálogo: por código, homologación o título. */
function getAltPlanRequisitos_(enrolledCode, enrolledTitle, altCatalog, homolog) {
  const code = cleanCode_(enrolledCode);
  let reqRaw = asText_(altCatalog.codeToReq.get(code)).trim();
  if (altCatalog.codeToReq.has(code)) return { reqRaw, altCodeForDisplay: code };

  const hom = homolog && homolog.index.get(code);
  if (hom) {
    for (const c of hom) {
      if (altCatalog.codeToReq.has(c)) {
        return { reqRaw: asText_(altCatalog.codeToReq.get(c)).trim(), altCodeForDisplay: c };
      }
    }
  }

  const tNorm = normalizeTitle_(enrolledTitle);
  if (!tNorm) return { reqRaw: '', altCodeForDisplay: '' };

  let codes = altCatalog.titleToCodes.get(tNorm) || null;
  if (!codes) {
    const best = bestTitleKeyWithScore_(tNorm, altCatalog);
    if (best.key && best.score >= 0.72) codes = altCatalog.titleToCodes.get(best.key) || null;
  }
  if (!codes) return { reqRaw: '', altCodeForDisplay: '' };

  const altCode = cleanCode_(codes[0]);
  return { reqRaw: asText_(altCatalog.codeToReq.get(altCode)).trim(), altCodeForDisplay: altCode };
}

function findEquivalentCandidatesInPlanByTitle_(title, catalog) {
  const tNorm = normalizeTitle_(title);
  if (!tNorm) return [];
  let codes = catalog.titleToCodes.get(tNorm) || null;
  if (!codes || !codes.length) {
    const best = bestTitleKeyWithScore_(tNorm, catalog);
    if (best.key && best.score >= 0.80) codes = catalog.titleToCodes.get(best.key) || null;
  }
  if (!codes || !codes.length) return [];
  return unique_(codes.map(cleanCode_).filter(Boolean));
}

/* =========================
   PLAN / MAJOR / MENCIÓN
========================= */
function courseAllowedForCarrera_(catalog, code, carrera, plan) {
  const c = cleanCode_(code);
  const car = asText_(carrera).trim().toUpperCase();
  const major = CARRERA_TO_MAJOR[car] || car;

  if (!c) return { allowed: false, reason: 'Código vacío.' };
  if (!major) return { allowed: false, reason: `No fue posible determinar la major del alumno a partir de CARRERA="${carrera}".` };
  if (!catalog.codeToReq.has(c)) return { allowed: false, reason: `Código ${c} no existe en el catálogo del plan ${plan.id}.` };

  const flags = catalog.codeToMajorFlags.get(c);
  if (!flags || flags.size === 0 || !flags.has(major)) return { allowed: true, reason: '' };
  if (flags.get(major)) return { allowed: true, reason: '' };

  if (plan.permiteCt && asText_(catalog.codeToConcentracion.get(c)).trim()) {
    return { allowed: true, reason: '' };
  }

  return {
    allowed: false,
    reason: `Curso ${c} no pertenece al plan de la carrera ${carrera} ` +
      `(columna ${major} vacía en ${catalog.name}${plan.permiteCt ? ' y sin Concentración/CT' : ''}).`
  };
}

/**
 * Cursos de mención: el semestre en la columna de la major lleva una letra
 * (ej. "10f") que corresponde al IDENTIFICADOR de la hoja MENCIONES.
 */
function courseMencionCheck_(catalog, code, carrera, mencion, menciones) {
  const car = asText_(carrera).trim().toUpperCase();
  const e = menciones.byCarrera.get(car);
  if (!e || !mencion) return { allowed: true, mencionCurso: '' };
  const major = CARRERA_TO_MAJOR[car] || car;
  const raws = catalog.codeToMajorRaw && catalog.codeToMajorRaw.get(cleanCode_(code));
  const raw = raws ? asText_(raws.get(major)) : '';
  const m = raw.match(/^\d+\s*([a-zA-Z]+)$/);
  if (!m) return { allowed: true, mencionCurso: '' };
  const id = m[1].toLowerCase();
  if (!e.ids.has(id)) return { allowed: true, mencionCurso: '' };   // ej. "hi" (honors): no es mención
  const mencionCurso = e.ids.get(id);
  return { allowed: mencionCurso === mencion, mencionCurso };
}

/* =========================
   AUXILIARES DE EVALUACIÓN
========================= */
function extractMissingCodes_(missingByAlt) {
  const out = new Set();
  for (const alt of missingByAlt || []) {
    for (const miss of alt.missingItems || []) {
      if (miss.codes && miss.codes.length) for (const c of miss.codes) out.add(cleanCode_(c));
      else if (miss.title) out.add(`"${miss.title}" (no mapeado)`);
    }
  }
  return Array.from(out).filter(Boolean);
}

function buildVeranoInfo_(missingByAlt, summerSet) {
  if (!missingByAlt || !missingByAlt.length || !summerSet || !summerSet.size) return '';
  const notes = [];
  const seen = new Set();
  for (const alt of missingByAlt) {
    for (const miss of alt.missingItems) {
      if (!miss.codes || !miss.codes.length) continue;
      if (!miss.codes.some(c => summerSet.has(cleanCode_(c)))) continue;
      const key = normalizeTitle_(miss.title || '') + '|' + (miss.isConcurrent ? 'P' : 'N');
      if (seen.has(key)) continue;
      seen.add(key);
      notes.push(`Cursando ${miss.title} Semestre Verano${miss.isConcurrent ? ' (requisito concurrente)' : ''}`);
    }
  }
  return notes.join(' | ');
}

function combineInfo_(a, b, label) {
  a = (a || '').trim();
  b = (b || '').trim();
  if (!a && !b) return '';
  if (a && !b) return a;
  if (!a && b) return `${label}: ${b}`;
  return `${a} ; ${label}: ${b}`;
}

/* =========================
   SEGUIMIENTO DIARIO
========================= */
function applyTracking_(ss, ctx, result) {
  const today = ctx.todayKey;

  /* 1) Valores manuales actuales en ALUMNOS_SIN_REQUISITOS */
  const generated = new Set(MAIN_HEADERS_GENERATED.concat(LEGACY_GENERATED_HEADERS, ['RUT']).map(x => x.toUpperCase()));
  const manualCols = MANUAL_COLS_DEFAULT.slice();
  const manualFromSheet = new Map();

  const shMain = ss.getSheetByName(SH.OUT_MAIN);
  if (shMain && shMain.getLastRow() >= 1) {
    const data = shMain.getDataRange().getValues();
    const hdr = data[0].map(x => asText_(x).trim());
    for (const name of hdr) {
      if (name && !generated.has(name.toUpperCase()) && !manualCols.some(m => m.toUpperCase() === name.toUpperCase())) {
        manualCols.push(name);
      }
    }
    const h = headerIndex_(hdr);
    const cId = findColOneOf_(h, ['CASO_ID']);
    const cRut = findColOneOf_(h, ['RUT']);
    const cNrc = findColOneOf_(h, ['NRC INSCRITO', 'NRC']);
    const cCod = findColOneOf_(h, ['CODIGO INSCRITO']);

    for (let i = 1; i < data.length; i++) {
      const r = data[i];
      let id = cId !== null ? asText_(r[cId]).trim() : '';
      if (!id && cRut !== null && cNrc !== null && cCod !== null) id = caseId_(r[cRut], r[cNrc], r[cCod]);
      if (!id || id === '||') continue;
      const vals = {};
      for (const m of manualCols) {
        const ci = findColOneOf_(h, [m]);
        vals[m] = ci === null ? '' : r[ci];
      }
      manualFromSheet.set(id, vals);
    }
  }

  /* 2) Historial previo */
  const hist = new Map();
  const shHist = ss.getSheetByName(SH.HISTORIAL);
  if (shHist && shHist.getLastRow() >= 2) {
    const data = shHist.getDataRange().getValues();
    const hdr = data[0].map(x => asText_(x).trim());
    const fixed = new Set(HIST_HEADERS_FIXED.map(x => x.toUpperCase()));
    for (const name of hdr) {
      if (name && !fixed.has(name.toUpperCase()) && !manualCols.some(m => m.toUpperCase() === name.toUpperCase())) {
        manualCols.push(name);
      }
    }
    for (let i = 1; i < data.length; i++) {
      const rec = {};
      hdr.forEach((name, j) => { if (name) rec[name] = data[i][j]; });
      const id = asText_(rec.CASO_ID).trim();
      if (!id) continue;
      for (const k of ['PRIMERA_DETECCION', 'ULTIMA_DETECCION', 'FECHA_RESOLUCION', 'FECHA_REAPERTURA']) {
        rec[k] = toDateKey_(rec[k]);
      }
      hist.set(id, rec);
    }
  }

  /* 3) Las ediciones manuales en la hoja principal prevalecen */
  for (const [id, vals] of manualFromSheet.entries()) {
    const rec = hist.get(id);
    if (rec) Object.assign(rec, vals);
  }

  /* 4) Casos detectados hoy */
  const current = new Set();
  const perCase = new Map();
  let newToday = 0;
  let reopenedToday = 0;

  for (const c of result.cases) {
    current.add(c.id);
    let rec = hist.get(c.id);
    let seguimiento;

    if (!rec) {
      rec = { CASO_ID: c.id, ESTADO_CASO: 'ABIERTO', PRIMERA_DETECCION: today, CAMBIOS_ISSUE: '' };
      Object.assign(rec, manualFromSheet.get(c.id) || {});
      hist.set(c.id, rec);
    } else if (asText_(rec.ESTADO_CASO).toUpperCase() === 'RESUELTO') {
      rec.ESTADO_CASO = 'ABIERTO';
      rec.FECHA_REAPERTURA = today;
      rec.FECHA_RESOLUCION = '';
      rec.MOTIVO_RESOLUCION = '';
    }

    const prevIssue = asText_(rec.ISSUE_TYPE).trim();
    if (prevIssue && prevIssue !== c.issue) {
      rec.CAMBIOS_ISSUE = [asText_(rec.CAMBIOS_ISSUE).trim(), `${today}: ${prevIssue} → ${c.issue}`].filter(Boolean).join(' | ');
    }

    Object.assign(rec, {
      RUT: c.rut, CARRERA: c.carrera, 'PLAN DEL ALUMNO': c.plan, NRC: c.nrc,
      'CODIGO INSCRITO': c.codigo, 'TITULO INSCRITO': c.titulo, ISSUE_TYPE: c.issue,
      'NRC CORRECTO': c.nrcCorrecto, CODIGO_ESPERADO_PLAN: c.codEsperado,
      ULTIMA_DETECCION: today
    });

    if (rec.PRIMERA_DETECCION === today) { seguimiento = 'NUEVO'; newToday++; }
    else if (rec.FECHA_REAPERTURA === today) { seguimiento = 'REABIERTO'; reopenedToday++; }
    else {
      const d = daysBetween_(rec.PRIMERA_DETECCION, today);
      seguimiento = `PERSISTE (${d} ${d === 1 ? 'día' : 'días'})`;
    }

    const manual = {};
    for (const m of manualCols) manual[m] = rec[m] === undefined ? '' : rec[m];
    perCase.set(c.id, { seguimiento, primera: rec.PRIMERA_DETECCION, manual });
  }

  /* 5) Casos que ya no aparecen -> RESUELTO */
  for (const rec of hist.values()) {
    if (current.has(rec.CASO_ID)) continue;
    if (asText_(rec.ESTADO_CASO).toUpperCase() === 'RESUELTO') continue;
    rec.ESTADO_CASO = 'RESUELTO';
    rec.FECHA_RESOLUCION = today;
    rec.MOTIVO_RESOLUCION = resolutionReason_(rec, ctx);
  }

  const resolvedTodayRecs = Array.from(hist.values())
    .filter(r => asText_(r.ESTADO_CASO).toUpperCase() === 'RESUELTO' && r.FECHA_RESOLUCION === today);
  const newTodayRecs = Array.from(hist.values())
    .filter(r => current.has(r.CASO_ID) && (r.PRIMERA_DETECCION === today || r.FECHA_REAPERTURA === today));

  /* 6) Escribir historial */
  const histHeader = HIST_HEADERS_FIXED.concat(manualCols);
  const histRows = Array.from(hist.values())
    .sort((a, b) => {
      const ea = asText_(a.ESTADO_CASO) === 'ABIERTO' ? 0 : 1;
      const eb = asText_(b.ESTADO_CASO) === 'ABIERTO' ? 0 : 1;
      if (ea !== eb) return ea - eb;
      return asText_(a.CASO_ID).localeCompare(asText_(b.CASO_ID));
    })
    .map(r => histHeader.map(k => (r[k] === undefined || r[k] === null) ? '' : r[k]));
  writeTable_(ss, SH.HISTORIAL, histHeader, histRows);

  /* 7) Comparación de inscripciones contra el último día anterior */
  const snap = compareSnapshots_(ss, ctx);

  return {
    manualCols, perCase, newToday, reopenedToday,
    resolvedToday: resolvedTodayRecs.length,
    resolvedTodayRecs, newTodayRecs, snap
  };
}

function resolutionReason_(rec, ctx) {
  const rut = cleanRut_(rec.RUT);
  const nrc = cleanNrc_(rec.NRC);
  const nrcs = ctx.ramos.nrcsByRut.get(rut) || new Set();
  const codes = ctx.ramos.codesByRut.get(rut) || new Set();

  if (nrc && nrcs.has(nrc)) {
    return 'Sigue inscrito en el NRC, pero ya no presenta incumplimiento (cumple requisitos o cambió la información base/configuración).';
  }
  const nrcOk = cleanNrc_(rec['NRC CORRECTO']);
  if (nrcOk && /^\d+$/.test(nrcOk) && nrcs.has(nrcOk)) return `Se cambió al NRC correcto ${nrcOk}.`;
  const codOk = cleanCode_(rec.CODIGO_ESPERADO_PLAN);
  if (codOk && codes.has(codOk)) return `Se inscribió en el código correcto ${codOk}.`;
  return 'Inscripción eliminada: el alumno ya no está inscrito en este NRC.';
}

/**
 * SNAPSHOT_INSCRITOS guarda la última ejecución; SNAPSHOT_INSCRITOS_BASE
 * guarda la última ejecución de un día anterior. Las altas/bajas siempre se
 * comparan contra la base, así que ejecutar varias veces el mismo día no
 * pierde los cambios del día.
 */
function compareSnapshots_(ss, ctx) {
  const today = ctx.todayKey;
  const header = ['RUT', 'NRC', 'CODIGO', 'TITULO', 'FECHA_SNAPSHOT'];

  const readSnap = name => {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return null;
    const data = sh.getDataRange().getValues();
    const rows = new Map();
    let date = '';
    for (let i = 1; i < data.length; i++) {
      const rut = cleanRut_(data[i][0]);
      const nrc = cleanNrc_(data[i][1]);
      if (!rut) continue;
      rows.set(`${rut}|${nrc}`, { rut, nrc, code: cleanCode_(data[i][2]), title: asText_(data[i][3]).trim() });
      if (!date) date = toDateKey_(data[i][4]);
    }
    return { rows, date };
  };

  const toValues = snapObj => Array.from(snapObj.rows.values()).map(r => [r.rut, r.nrc, r.code, r.title, snapObj.date]);

  const actual = readSnap(SH.SNAP_ACTUAL);
  let base;
  if (actual && actual.date && actual.date !== today) {
    base = actual;
    writeTable_(ss, SH.SNAP_BASE, header, toValues(base));
  } else {
    base = readSnap(SH.SNAP_BASE);
  }

  const cur = new Map();
  for (const r of ctx.ramos.rows) {
    const k = `${r.rut}|${r.nrc}`;
    if (!cur.has(k)) cur.set(k, { rut: r.rut, nrc: r.nrc, code: r.code, title: r.title });
  }
  writeTable_(ss, SH.SNAP_ACTUAL, header, toValues({ rows: cur, date: today }));
  hideSheet_(ss, SH.SNAP_ACTUAL);
  hideSheet_(ss, SH.SNAP_BASE);

  if (!base) return { baseDate: '', altas: [], bajas: [] };

  const altas = [];
  const bajas = [];
  for (const [k, r] of cur.entries()) if (!base.rows.has(k)) altas.push(r);
  for (const [k, r] of base.rows.entries()) if (!cur.has(k)) bajas.push(r);
  return { baseDate: base.date, altas, bajas };
}

/* =========================
   ESCRITURA DE SALIDAS
========================= */
function writeMainOutput_(ss, result, tracking) {
  const header = ['RUT'].concat(tracking.manualCols, MAIN_HEADERS_GENERATED);

  const cases = result.cases.slice().sort((a, b) => {
    const ta = tracking.perCase.get(a.id).seguimiento.startsWith('PERSISTE') ? 1 : 0;
    const tb = tracking.perCase.get(b.id).seguimiento.startsWith('PERSISTE') ? 1 : 0;
    if (ta !== tb) return ta - tb;   // nuevos y reabiertos primero
    const ia = ISSUE_ORDER[a.issue] || 9;
    const ib = ISSUE_ORDER[b.issue] || 9;
    if (ia !== ib) return ia - ib;
    return a.rut.localeCompare(b.rut);
  });

  const rows = cases.map(c => {
    const t = tracking.perCase.get(c.id);
    return [c.rut]
      .concat(tracking.manualCols.map(m => t.manual[m]))
      .concat([
        t.seguimiento, t.primera,
        c.carrera, c.mencion, c.catalogo, c.plan, c.nrc, c.nrcCorrecto,
        c.codigo, c.titulo, c.issue, c.codEsperado,
        c.flex, c.sct,
        c.reqAlumno, c.reqAlterno,
        c.detalle, c.infoVerano, c.faltantes,
        c.id, c.mensaje
      ]);
  });

  const sh = writeTable_(ss, SH.OUT_MAIN, header, rows);
  const cMsg = header.indexOf('MENSAJE PARA ESTUDIANTE') + 1;
  if (cMsg > 0 && rows.length) {
    sh.getRange(1, cMsg, rows.length + 1, 1).setWrap(true).setVerticalAlignment('top');
    sh.setColumnWidth(cMsg, 520);
  }
}

function writeNoPlanOutput_(ss, result) {
  const header = ['RUT', 'CARRERA', 'CATALOGO', 'PLAN DEL ALUMNO', 'NRC', 'CODIGO INSCRITO', 'TITULO INSCRITO', 'MOTIVO'];
  const rows = result.noPlan
    .slice()
    .sort((a, b) => a.motivo.localeCompare(b.motivo) || a.codigo.localeCompare(b.codigo) || a.rut.localeCompare(b.rut))
    .map(r => [r.rut, r.carrera, r.catalogo, r.plan, r.nrc, r.codigo, r.titulo, r.motivo]);
  writeTable_(ss, SH.OUT_NOPLAN, header, rows);
}

function writeNrcCorrectosOutput_(ss, result) {
  const seen = new Set();
  const rows = [];
  for (const r of result.nrcRows) {
    const k = r.join('||');
    if (seen.has(k)) continue;
    seen.add(k);
    rows.push(r);
  }
  writeTable_(ss, SH.OUT_NRC, ['RUT', 'TITULO', 'NRC INCORRECTO', 'NRC CORRECTO', 'OBS'], rows);
}

function writeCambiosOutput_(ss, ctx, tracking) {
  const header = ['TIPO_CAMBIO', 'RUT', 'CARRERA', 'NRC', 'CODIGO', 'TITULO', 'DETALLE'];
  const carr = rut => ctx.carreraByRut.get(rut) || '';
  const rows = [];

  for (const r of tracking.newTodayRecs) {
    rows.push([
      r.FECHA_REAPERTURA === ctx.todayKey && r.PRIMERA_DETECCION !== ctx.todayKey ? 'CASO REABIERTO' : 'CASO NUEVO',
      r.RUT, r.CARRERA, r.NRC, r['CODIGO INSCRITO'], r['TITULO INSCRITO'], r.ISSUE_TYPE
    ]);
  }
  for (const r of tracking.resolvedTodayRecs) {
    rows.push(['CASO RESUELTO', r.RUT, r.CARRERA, r.NRC, r['CODIGO INSCRITO'], r['TITULO INSCRITO'],
      `${r.ISSUE_TYPE}: ${r.MOTIVO_RESOLUCION}`]);
  }

  const baseTxt = tracking.snap.baseDate ? `vs. ${tracking.snap.baseDate}` : '';
  for (const r of tracking.snap.altas) rows.push(['INSCRIPCION NUEVA', r.rut, carr(r.rut), r.nrc, r.code, r.title, baseTxt]);
  for (const r of tracking.snap.bajas) rows.push(['INSCRIPCION ELIMINADA', r.rut, carr(r.rut), r.nrc, r.code, r.title, baseTxt]);

  writeTable_(ss, SH.OUT_CAMBIOS, header, rows);
}

function writeCappOutput_(ss, result) {
  writeTable_(ss, SH.OUT_CAPP,
    ['RUT', 'CARRERA', 'PLAN DEL ALUMNO', 'NRC', 'CODIGO INSCRITO', 'TITULO INSCRITO', 'REQUISITO ACREDITADO CON'],
    result.cappValidated);
}

function writeSctControlOutput_(ss, ctx) {
  const rows = [];
  for (const [rut, raw] of ctx.cum.sctRawByRut.entries()) {
    const fixed = ctx.cum.sctByRut.get(rut) || 0;
    if (Math.abs(raw - fixed) > 1e-9) {
      rows.push([rut, ctx.carreraByRut.get(rut) || '', raw, fixed, raw - fixed]);
    }
  }
  rows.sort((a, b) => b[4] - a[4]);
  writeTable_(ss, SH.OUT_SCT, ['RUT', 'CARRERA', 'SCT SUMA SIMPLE (ANTES)', 'SCT CORREGIDO', 'DIFERENCIA'], rows);
}

function writeResumenOutput_(ss, ctx, result, tracking, createdCfg, secs, cupos, bajas, estado) {
  const rows = [];
  const add = (...r) => rows.push(r);
  const blank = () => rows.push([]);

  add('AUDITORÍA TOMA DE RAMOS (v21.3)');
  add('Fecha de ejecución', Utilities.formatDate(ctx.now, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'));
  add('Duración (s)', secs);
  add('Inscripciones analizadas', ctx.ramos.rows.length);
  add('Alumnos inscritos', ctx.ramos.codesByRut.size);
  if (createdCfg.length) add('Configuración creada / actualizada', createdCfg.join(' · '));
  blank();

  add('PERIODO Y FUENTES');
  add('Período revisado', ctx.period);
  if (ctx.summerPeriod) {
    let conVerano = 0, conInscripcion = 0;
    for (const rut of ctx.verano.codesByRut.keys()) {
      conVerano++;
      if (ctx.ramos.codesByRut.has(rut)) conInscripcion++;
    }
    add('Información de verano',
      `Verano ${ctx.summerPeriod}: ${ctx.verano.rows.length} inscripciones de ${conVerano} alumnos ` +
      `(${conInscripcion} con inscripción en ${ctx.period}). Se usa para INFO VERANO y para REQUISITO_EN_VERANO.`);
  } else {
    add('Información de verano', 'No aplica (el período no termina en 10)');
  }
  add('Mención de los alumnos', ctx.hasAlumnos
    ? `${ctx.mencionByRut.size} alumnos con mención reconocida (UG101 + MENCIONES; columnas: ${(ctx.mencionCols || []).join(', ') || 'ninguna'})`
    : 'Sin UG101: no se valida mención');
  add('Hojas de homologación', ctx.homolog.sheets.length
    ? `${ctx.homolog.sheets.join(', ')} (${ctx.homolog.index.size} códigos; ${ctx.noEqCount} pares no equivalentes excluidos)`
    : '(ninguna)');
  add('REPORTE', 'HOJA USADA', 'FECHA / ORIGEN', 'FILAS');
  for (const s of ctx.sources) add(...s);
  blank();

  add('SEGUIMIENTO');
  add('Base de comparación (inscripciones)', tracking.snap.baseDate || 'Primera ejecución: sin base');
  add('Casos abiertos', result.cases.length);
  add('Casos nuevos hoy', tracking.newToday);
  add('Casos reabiertos hoy', tracking.reopenedToday);
  add('Casos resueltos hoy', tracking.resolvedToday);
  add('Inscripciones nuevas', tracking.snap.altas.length);
  add('Inscripciones eliminadas', tracking.snap.bajas.length);
  blank();

  add('CASOS ABIERTOS POR TIPO');
  const byIssue = new Map();
  for (const c of result.cases) incMap_(byIssue, c.issue);
  for (const [k, v] of sortedEntries_(byIssue)) add(k, v);
  add('Validados gracias a CAPP ADICIONAL', result.cappValidated.length);
  blank();

  add('CASOS ABIERTOS POR PLAN');
  const byPlan = new Map();
  for (const c of result.cases) incMap_(byPlan, c.plan);
  for (const [k, v] of sortedEntries_(byPlan)) add(k, v);
  blank();

  add('INSCRIPCIONES EXCLUIDAS (hoja EXCLUSIONES)');
  for (const [k, v] of sortedEntries_(result.excludedCount)) add(k, v);
  blank();

  add('CODIGOS NO PRESENTES EN PLAN POR MOTIVO');
  const byMotivo = new Map();
  for (const r of result.noPlan) incMap_(byMotivo, r.motivo);
  for (const [k, v] of sortedEntries_(byMotivo)) add(k, v);
  blank();

  add('CUPOS CRITICOS (hoja CUPOS CRITICOS POR NRC)');
  if (!cupos || !cupos.available) {
    add('Sin datos', cupos ? cupos.reason : 'No se ejecutó el análisis');
  } else {
    add('Umbral de ocupación', `${Math.round(ctx.general.umbralCupos * 100)}%`);
    add('NRC críticos hoy', cupos.stats.criticos);
    add('  · lista cruzada completa crítica', cupos.stats.lcCompleta);
    add('  · solo el NRC (la lista cruzada tiene cupos)', cupos.stats.soloNrc);
    add('  · NRC sin lista cruzada', cupos.stats.sinLc);
    add('Inscritos considerados', 'Alumnos del UG307 por NRC (los cupos vienen del UG201)');
    add('Se resuelven al corregir códigos y requisitos', cupos.stats.resueltos);
    add('Mejoran sin dejar de ser críticos', cupos.stats.mejoran);
    add('Pasarían a ser críticos tras las correcciones', cupos.stats.nuevos);
    add('NRC informados con solicitudes especiales válidas', cupos.stats.conSolicitudes);
    add('  · críticos que además tienen solicitudes válidas', `${cupos.stats.criticosConSolicitudes} NRC (${cupos.stats.solicitudesEnCriticos} solicitudes)`);
    add('  · pasarían a ser críticos solo por las solicitudes válidas', cupos.stats.nuevosPorSolicitudes);
    add('Cursos completos críticos (LC completa o NRC sin LC)', cupos.stats.cursosCriticos);
    add('  · con sección paralela y alternativa con cupos', cupos.stats.conAmbas);
    add('  · solo con sección paralela con cupos (mismo horario)', cupos.stats.conParalela);
    add('  · solo con sección alternativa con cupos (otro horario o curso equivalente)', cupos.stats.conAlternativa);
    add('  · sin alternativa de curso disponible', cupos.stats.sinAlternativa);
  }
  blank();

  add('BAJAS INSCRIPCIONES (hoja BAJAS INSCRIPCIONES NRC)');
  if (!bajas || !bajas.available) {
    add('Sin datos', bajas ? bajas.reason : 'No se ejecutó el análisis');
  } else {
    add('Umbral', `menos de ${ctx.general.umbralBajas} inscritos en la LC completa o en el NRC único`);
    add('Cursos con baja inscripción hoy', bajas.stats.cursos);
    add('  · lista cruzada completa', bajas.stats.lc);
    add('  · NRC único (sin LC o único NRC de su LC)', bajas.stats.nrcUnico);
    add('  · sin inscritos', bajas.stats.sinInscritos);
    add('NRC involucrados', bajas.stats.nrcs);
    add('Dejan de tener baja inscripción tras corregir y sumar solicitudes válidas', bajas.stats.seResuelven);
    add('Pasarían a baja inscripción tras corregir códigos y requisitos', bajas.stats.nuevos);
    add('Cursos cuyos alumnos caben en otras secciones o cursos equivalentes', bajas.stats.caben);
  }
  blank();

  for (const r of solicitudesResumenRows_(result.solicitudes)) add(...r);
  blank();
  for (const r of horarioResumenRows_(result.solicitudes)) add(...r);
  blank();

  for (const r of estadoResumenRows_(estado, ctx)) add(...r);
  blank();

  add('SCT');
  add('Alumnos con SCT corregido (ver CONTROL_SCT)',
    Array.from(ctx.cum.sctRawByRut.entries()).filter(([r, v]) => Math.abs(v - (ctx.cum.sctByRut.get(r) || 0)) > 1e-9).length);
  blank();

  add('ALERTAS');
  if (!result.alerts.length) add('(sin alertas)');
  add('TIPO', 'RUT / DATO', 'DETALLE');
  for (const a of result.alerts) add(...a);
  blank();

  add('DETALLE CODIGOS NO PRESENTES (por código)');
  add('CODIGO', 'TITULO', 'MOTIVO', 'INSCRIPCIONES');
  const byCode = new Map();
  for (const r of result.noPlan) {
    const k = `${r.codigo}§${r.motivo}`;
    const prev = byCode.get(k) || { codigo: r.codigo, titulo: r.titulo, motivo: r.motivo, n: 0 };
    prev.n++;
    byCode.set(k, prev);
  }
  Array.from(byCode.values())
    .sort((a, b) => b.n - a.n || a.codigo.localeCompare(b.codigo))
    .forEach(x => add(x.codigo, x.titulo, x.motivo, x.n));

  const width = Math.max(...rows.map(r => r.length), 2);
  const values = rows.map(r => r.concat(Array(width - r.length).fill('')));

  const sh = getOrCreateSheet_(ss, SH.OUT_RESUMEN);
  sh.clear();
  // Formato explícito por celda ANTES de escribir: Sheets detecta fechas en textos como
  // "2026-12-17" y arrastra ese formato a los números siguientes (ej. "Casos abiertos").
  const formats = values.map(r => r.map(v =>
    typeof v === 'number' ? (Number.isInteger(v) ? '0' : '0.0##') : (v instanceof Date ? 'yyyy-mm-dd' : '@')));
  const range = sh.getRange(1, 1, values.length, width);
  range.setNumberFormats(formats);
  range.setValues(values);
  sh.autoResizeColumns(1, width);
}

/* =========================
   CUPOS CRÍTICOS POR NRC
   - Ocupación NRC = inscritos / CUPOS. Los CUPOS vienen del UG201; los
     inscritos son los alumnos de UG307 INSCRITOS en ese NRC (manda el UG307).
   - Ocupación LC = suma de inscritos / suma de cupos de los NRC que
     comparten la LISTA CRUZADA.
   - Corrección de códigos: los casos CODIGO_PLAN_INCORRECTO (también los
     que cumplen por flexibilidad o con requisito en verano) con NRC
     CORRECTO salen de su NRC y entran al NRC correcto; los casos
     CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS solo salen (no cumplen los
     requisitos del código correcto). Aparte se informa cuántos saldrían
     por REQUISITOS_FALTANTES (mensaje de eliminación).
   - Alcance: NRC de materias de PREFIJOS_INGENIERIA (sin EXCLUSIONES).
   - Solicitudes especiales válidas (sección SOLICITUDES ESPECIALES): se
     suman a los inscritos tras corregir (un alumno una vez por NRC y una vez
     por curso completo). Un NRC también se informa si pasaría a ser crítico
     solo por ellas.
========================= */
function analyzeCupos_(ctx, result, solValidas) {
  solValidas = solValidas || new Map();
  const data = ctx.nrcData;
  if (!data || data.length < 2) return { available: false, reason: 'UG201 sin datos' };
  const h = headerIndex_(data[0]);
  const c = {
    nrc: h.get('NRC'), code: h.get('CODIGO'), lc: h.get('LISTA CRUZADA'), secc: h.get('SECC.'),
    per: h.get('PERIODO'), cupos: h.get('CUPOS'), ins: h.get('INSCRITOS'), tit: h.get('TITULO'), hor: h.get('HORARIO')
  };
  const umbral = ctx.general.umbralCupos;

  /* 1) Un registro por NRC */
  const byNrc = new Map();
  let anyCupos = false;
  for (let i = 1; i < data.length; i++) {
    const r = data[i];
    const nrc = cleanNrc_(r[c.nrc]);
    const code = cleanCode_(r[c.code]);
    if (!nrc || !code) continue;
    const per = cleanCatalog_(r[c.per]);
    if (per && per !== ctx.period) continue;
    const m = code.match(/^([A-Z]+)/);
    if (!m || !ctx.general.prefijosIngenieria.has(m[1])) continue;
    if (exclusionCategory_(ctx.excl, code)) continue;
    const cup = toNumberStrict_(r[c.cupos]);
    const ins = toNumberStrict_(r[c.ins]);
    if (!isNaN(cup) || !isNaN(ins)) anyCupos = true;
    let rec = byNrc.get(nrc);
    if (!rec) {
      rec = { nrc, code, title: asText_(r[c.tit]).trim(), secc: asText_(r[c.secc]).trim(), lc: asText_(r[c.lc]).trim(), cupos: 0, ins: 0, sched: new Set() };
      byNrc.set(nrc, rec);
    }
    if (c.hor !== undefined) for (const slot of asText_(r[c.hor]).split(';')) if (slot.trim()) rec.sched.add(slot.trim());
    if (!rec.lc) rec.lc = asText_(r[c.lc]).trim();
    if (!isNaN(cup)) rec.cupos = Math.max(rec.cupos, cup);
    if (!isNaN(ins)) rec.ins = Math.max(rec.ins, ins);
  }
  if (!anyCupos) return { available: false, reason: 'El UG201 no trae las columnas CUPOS e INSCRITOS' };

  // Alumnos de la facultad por NRC según UG307 (más reciente)
  const ug307 = new Map();
  const seen307 = new Set();
  for (const en of ctx.ramos.rows) {
    const k = `${en.rut}|${en.nrc}`;
    if (!en.nrc || seen307.has(k)) continue;
    seen307.add(k);
    ug307.set(en.nrc, (ug307.get(en.nrc) || 0) + 1);
  }
  for (const rec of byNrc.values()) {
    rec.ins201 = rec.ins;
    rec.ins = ug307.get(rec.nrc) || 0;
  }

  /* 2) Movimientos por la auditoría (un alumno cuenta una vez por NRC) */
  const salen = new Map(), entran = new Map(), salenReq = new Map();
  const seen = new Set();
  const once = (map, nrc, rut, tag) => {
    const k = `${tag}|${nrc}|${rut}`;
    if (!nrc || seen.has(k)) return;
    seen.add(k);
    map.set(nrc, (map.get(nrc) || 0) + 1);
  };
  for (const cs of result.cases) {
    const from = cleanNrc_(cs.nrc);
    const to = /^\d+$/.test(cleanNrc_(cs.nrcCorrecto)) ? cleanNrc_(cs.nrcCorrecto) : '';
    if (CODIGO_INCORRECTO_FACTIBLE_.has(cs.issue)) {
      if (to && to !== from) { once(salen, from, cs.rut, 'S'); once(entran, to, cs.rut, 'E'); }
    } else if (cs.issue === 'CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS') {
      once(salen, from, cs.rut, 'S');
    } else if (cs.issue === 'REQUISITOS_FALTANTES') {
      once(salenReq, from, cs.rut, 'R');
    }
  }

  /* 3) Totales por lista cruzada */
  const lcKey = rec => normalizeNrcKey_(rec.lc);
  const byLc = new Map();
  for (const rec of byNrc.values()) {
    rec.out = salen.get(rec.nrc) || 0;
    rec.inn = entran.get(rec.nrc) || 0;
    rec.outReq = salenReq.get(rec.nrc) || 0;
    rec.insCorr = Math.max(0, rec.ins - rec.out + rec.inn);
    rec.insCorrReq = Math.max(0, rec.insCorr - rec.outReq);
    rec.solRuts = solValidas.get(rec.nrc) || new Set();
    rec.sol = rec.solRuts.size;
    rec.insSol = rec.insCorrReq + rec.sol;
    const k = lcKey(rec);
    if (!k) continue;
    let g = byLc.get(k);
    if (!g) { g = { lc: rec.lc, nrcs: [], cupos: 0, ins: 0, insCorr: 0, insCorrReq: 0, solRuts: new Set() }; byLc.set(k, g); }
    g.nrcs.push(rec);
    g.cupos += rec.cupos; g.ins += rec.ins; g.insCorr += rec.insCorr; g.insCorrReq += rec.insCorrReq;
    for (const r of rec.solRuts) g.solRuts.add(r);
  }

  const occ = (ins, cup) => cup > 0 ? ins / cup : (ins > 0 ? Infinity : 0);
  const isCrit = (ins, cup) => occ(ins, cup) >= umbral && (cup > 0 || ins > 0);
  const pct = x => x === Infinity ? 'SIN CUPOS' : Math.round(x * 1000) / 1000;

  /* 3b) Unidades de oferta: la LC completa o el NRC sin LC */
  const unitKeyOf = rec => {
    const k = lcKey(rec);
    const g = k ? byLc.get(k) : null;
    return g && g.nrcs.length >= 2 ? `LC:${k}` : `NRC:${rec.nrc}`;
  };
  const units = new Map();
  const unitsByCode = new Map();
  for (const rec of byNrc.values()) {
    const uk = unitKeyOf(rec);
    let u = units.get(uk);
    if (!u) { u = { key: uk, lc: uk.startsWith('LC:') ? rec.lc : '', nrcs: [], codes: new Set(), cupos: 0, ins: 0, insCorrReq: 0, out: 0, inn: 0, outReq: 0, solRuts: new Set(), sched: new Set() }; units.set(uk, u); }
    u.nrcs.push(rec); u.codes.add(rec.code); u.cupos += rec.cupos; u.ins += rec.ins;
    u.insCorrReq += rec.insCorrReq; u.out += rec.out; u.inn += rec.inn; u.outReq += rec.outReq;
    for (const r of rec.solRuts) u.solRuts.add(r);
    for (const slot of rec.sched) u.sched.add(slot);
    if (!unitsByCode.has(rec.code)) unitsByCode.set(rec.code, new Set());
    unitsByCode.get(rec.code).add(uk);
  }
  const schedKey = u => Array.from(u.sched).sort().join('; ');
  const schedText = u => {
    // Horario legible: bloques de clase primero, sin repetir
    const slots = Array.from(u.sched).sort((x, y) => (x.startsWith('CLAS') ? 0 : 1) - (y.startsWith('CLAS') ? 0 : 1) || x.localeCompare(y));
    return slots.length ? slots.join(', ') : 'sin horario informado';
  };
  const describeUnit = (u, withSched) => {
    const nrcs = u.nrcs.map(x => `${x.nrc} ${x.code} secc. ${x.secc || '-'}`).join(' + ');
    return `${nrcs}${u.lc ? ` (LC ${u.lc})` : ''}: ${Math.max(0, u.cupos - u.ins)} cupos libres (${u.ins}/${u.cupos})` +
      (withSched ? ` · horario: ${schedText(u)}` : '');
  };
  const alternativesFor = u => {
    const free = x => x.cupos - x.ins > 0;
    const byFree = (x, y) => (y.cupos - y.ins) - (x.cupos - x.ins);
    const totalFree = list => list.reduce((acc, x) => acc + Math.max(0, x.cupos - x.ins), 0);
    const myKey = schedKey(u);

    // Otras secciones del mismo curso (mismo código)
    const same = new Set();
    for (const code of u.codes) for (const k of (unitsByCode.get(code) || [])) if (k !== u.key) same.add(k);
    const sameUnits = Array.from(same).map(k => units.get(k));

    // Paralelas: mismo curso y exactamente el mismo horario
    const parallel = sameUnits.filter(x => myKey && schedKey(x) === myKey);
    const par = parallel.filter(free).sort(byFree);

    // Alternativas: mismo curso con otro horario, o curso equivalente
    const alts = sameUnits.filter(x => !parallel.includes(x)).filter(free).sort(byFree);
    const eqCodes = new Set(expandEquivalentCodes_(Array.from(u.codes), ctx.courseEquivalence));
    for (const c of u.codes) eqCodes.delete(c);
    const eqKeys = new Set();
    for (const code of eqCodes) for (const k of (unitsByCode.get(code) || [])) if (k !== u.key && !same.has(k)) eqKeys.add(k);
    const eqAlts = Array.from(eqKeys).map(k => units.get(k)).filter(free).sort(byFree);
    const altList = alts.concat(eqAlts);

    const cuposPar = totalFree(par);
    const cuposAlt = totalFree(altList);
    let tipo;
    if (par.length && altList.length) tipo = 'SECCIÓN PARALELA Y ALTERNATIVA CON CUPOS';
    else if (par.length) tipo = 'SECCIÓN PARALELA CON CUPOS (mismo horario)';
    else if (altList.length) tipo = 'SECCIÓN ALTERNATIVA CON CUPOS (otro horario)';
    else tipo = 'SIN ALTERNATIVA DE CURSO DISPONIBLE';

    const partes = [];
    if (par.length) partes.push('Paralelas: ' + par.map(x => describeUnit(x, false)).join(' | '));
    if (altList.length) {
      partes.push('Alternativas: ' + alts.map(x => describeUnit(x, false))
        .concat(eqAlts.map(x => `[curso equivalente] ${describeUnit(x, false)}`)).join(' | '));
    }
    const detalle = partes.length
      ? partes.join(' · ')
      : `No hay secciones paralelas, secciones alternativas ni cursos equivalentes con cupos${sameUnits.length ? ` (hay ${sameUnits.length} otra(s) sección(es) del curso, sin cupos)` : ''}.`;

    return { tipo, cuposPar, cuposAlt, total: cuposPar + cuposAlt, detalle };
  };
  const altCache = new Map();

  /* 4) Diagnóstico */
  const SIN_LC = 'NRC sin LC asociada';
  const rows = [];
  const stats = { criticos: 0, lcCompleta: 0, soloNrc: 0, sinLc: 0, resueltos: 0, mejoran: 0, nuevos: 0, cursosCriticos: 0, conAmbas: 0, conParalela: 0, conAlternativa: 0, sinAlternativa: 0,
    conSolicitudes: 0, criticosConSolicitudes: 0, nuevosPorSolicitudes: 0, solicitudesEnCriticos: 0 };
  for (const rec of byNrc.values()) {
    const g = byLc.get(lcKey(rec)) || null;
    const lcSingle = !g || g.nrcs.length < 2;
    const critNow = isCrit(rec.ins, rec.cupos);
    const critCorr = isCrit(rec.insCorrReq, rec.cupos);     // tras corregir códigos y requisitos
    const lcCritNow = g ? isCrit(g.ins, g.cupos) : false;
    const critSol = rec.sol > 0 && isCrit(rec.insSol, rec.cupos);   // tras correcciones + solicitudes válidas
    if (!critNow && !critCorr && !critSol && !(lcCritNow && !lcSingle)) continue;

    let diag;
    if (critNow) {
      stats.criticos++;
      if (lcSingle) { diag = rec.lc ? 'NRC CRÍTICO (único NRC de su LC)' : 'NRC CRÍTICO SIN LC ASOCIADA'; stats.sinLc++; }
      else if (lcCritNow) { diag = 'LISTA CRUZADA COMPLETA CRÍTICA'; stats.lcCompleta++; }
      else { diag = 'SOLO ESTE NRC CRÍTICO (la LC tiene cupos)'; stats.soloNrc++; }
      if (!critCorr) { diag += ' · SE RESUELVE TRAS CORRECCIONES'; stats.resueltos++; }
      else if (rec.insCorrReq < rec.ins) stats.mejoran++;
    } else if (critCorr) {
      diag = 'PASARÍA A SER CRÍTICO TRAS LAS CORRECCIONES';
      stats.nuevos++;
    } else if (critSol) {
      diag = 'PASARÍA A SER CRÍTICO CON LAS SOLICITUDES VÁLIDAS';
      stats.nuevosPorSolicitudes++;
    } else {
      diag = 'NRC CON CUPOS EN LC CRÍTICA';
    }
    if (rec.sol > 0) {
      stats.conSolicitudes++;
      if (critNow || critCorr) {
        diag += ` · +${rec.sol} SOLICITUD(ES) VÁLIDA(S)`;
        stats.criticosConSolicitudes++;
        stats.solicitudesEnCriticos += rec.sol;
      }
    }

    const libresOtros = !lcSingle
      ? g.nrcs.filter(x => x !== rec).reduce((acc, x) => acc + Math.max(0, x.cupos - x.ins), 0)
      : (rec.lc ? 0 : '-');

    // Curso completo crítico (LC completa o NRC sin LC): buscar alternativas
    const unit = units.get(unitKeyOf(rec));
    let altTipo = 'NO APLICA (la LC tiene cupos)';
    let altDet = '';
    let altTotal = '', altPar = '', altAlt = '';
    if (isCrit(unit.ins, unit.cupos)) {
      if (!altCache.has(unit.key)) {
        const alt = alternativesFor(unit);
        altCache.set(unit.key, alt);
        stats.cursosCriticos++;
        if (alt.cuposPar > 0 && alt.cuposAlt > 0) stats.conAmbas++;
        else if (alt.cuposPar > 0) stats.conParalela++;
        else if (alt.cuposAlt > 0) stats.conAlternativa++;
        else stats.sinAlternativa++;
      }
      altTipo = altCache.get(unit.key).tipo;
      altDet = altCache.get(unit.key).detalle;
      altTotal = altCache.get(unit.key).total;
      altPar = altCache.get(unit.key).cuposPar;
      altAlt = altCache.get(unit.key).cuposAlt;
    } else if (!critNow) {
      altTipo = 'NO APLICA (curso con cupos hoy)';
    }

    const lcCupos = g ? g.cupos : (rec.lc ? rec.cupos : '-');
    const lcIns = g ? g.ins : (rec.lc ? rec.ins : '-');
    const lcOcc = g ? pct(occ(g.ins, g.cupos)) : (rec.lc ? pct(occ(rec.ins, rec.cupos)) : '-');

    const solCurso = !lcSingle ? g.solRuts.size : rec.sol;
    const insSolCurso = !lcSingle ? g.insCorrReq + g.solRuts.size : rec.insSol;
    const cupCurso = !lcSingle ? g.cupos : rec.cupos;

    rows.push({
      sev: critNow ? (lcSingle ? 2 : lcCritNow ? 1 : 3) : critCorr ? 4 : critSol ? 4.5 : 5,
      occNow: occ(rec.ins, rec.cupos),
      row: [
        diag, rec.nrc, rec.code, rec.title, rec.secc, rec.lc || SIN_LC,
        rec.cupos, rec.ins, lcIns,
        pct(occ(rec.ins, rec.cupos)), lcOcc,
        rec.insCorrReq,
        // Ocupación del curso completo: la LC (si agrupa varios NRC) o el NRC
        !lcSingle ? pct(occ(g.insCorrReq, g.cupos)) : pct(occ(rec.insCorrReq, rec.cupos)),
        rec.sol, solCurso, pct(occ(insSolCurso, cupCurso)),
        lcCupos, libresOtros,
        rec.out, rec.inn,
        altTipo, altPar, altAlt, altTotal, altDet
      ]
    });
  }
  rows.sort((x, y) => x.sev - y.sev || (y.occNow === x.occNow ? 0 : (y.occNow > x.occNow ? 1 : -1)));

  return { available: true, rows: rows.map(x => x.row), stats, model: { units, unitsByCode } };
}

const CUPOS_HEADERS = [
  'DIAGNOSTICO', 'NRC', 'CODIGO', 'TITULO', 'SECC.', 'LISTA CRUZADA',
  'CUPOS NRC', 'INSCRITOS NRC', 'INSCRITOS LC',
  'OCUPACION NRC', 'OCUPACION LC',
  'INSCRITOS TRAS CORREGIR CODIGOS Y REQUISITOS', 'OCUPACION TRAS CORREGIR CODIGOS Y REQUISITOS',
  'SOLICITUDES VALIDAS NRC', 'SOLICITUDES VALIDAS CURSO', 'OCUPACION CON SOLICITUDES VALIDAS',
  'CUPOS LC', 'CUPOS LIBRES EN OTROS NRC DE LA LC',
  'SALEN POR CODIGO INCORRECTO', 'ENTRAN POR CODIGO INCORRECTO',
  'ALTERNATIVA SI EL CURSO COMPLETO ESTA CRITICO',
  'CUPOS EN SECCIONES PARALELAS', 'CUPOS EN SECCIONES ALTERNATIVAS', 'CUPOS DISPONIBLES TOTALES',
  'DETALLE ALTERNATIVA'
];

function writeCuposOutput_(ss, ctx, cupos) {
  const header = CUPOS_HEADERS;
  const rows = cupos.available ? cupos.rows : [[`Sin análisis: ${cupos.reason}`]];
  const sh = writeTable_(ss, SH.OUT_CUPOS, header, rows);
  if (cupos.available && rows.length) {
    for (const name of ['OCUPACION NRC', 'OCUPACION LC', 'OCUPACION TRAS CORREGIR CODIGOS Y REQUISITOS', 'OCUPACION CON SOLICITUDES VALIDAS']) {
      const col = header.indexOf(name) + 1;
      if (col > 0) sh.getRange(2, col, rows.length, 1).setNumberFormat('0%');
    }
  }
}

/* =========================
   BAJAS INSCRIPCIONES NRC
   - Curso = la LISTA CRUZADA completa si agrupa varios NRC; si no, el NRC.
   - Baja inscripción: inscritos del curso (UG307) < UMBRAL_BAJA_INSCRIPCION.
   - Mismo alcance y mismos inscritos que CUPOS CRITICOS POR NRC (materias de
     PREFIJOS_INGENIERIA, sin EXCLUSIONES; inscritos según UG307).
   - También se informa el curso tras corregir códigos y requisitos, y con las
     solicitudes especiales válidas; se incluye un curso que pasaría a tener
     baja inscripción solo por las correcciones.
   - Para decidir un cierre o fusión: otras secciones del mismo código y
     cursos equivalentes, con sus cupos libres, y si los alumnos caben.
   - Una fila por NRC del curso.
========================= */
function analyzeBajas_(ctx, cupos) {
  if (!cupos || !cupos.available || !cupos.model) {
    return { available: false, reason: cupos && cupos.reason ? cupos.reason : 'No se ejecutó el análisis de cupos' };
  }
  const { units, unitsByCode } = cupos.model;
  const umbral = ctx.general.umbralBajas;
  const low = n => n < umbral;
  const occ = (ins, cup) => cup > 0 ? Math.round((ins / cup) * 1000) / 1000 : (ins > 0 ? 'SIN CUPOS' : '-');
  const free = u => Math.max(0, u.cupos - u.ins);
  const describe = u => {
    const nrcs = u.nrcs.map(x => `${x.nrc} ${x.code} secc. ${x.secc || '-'}`).join(' + ');
    return `${nrcs}${u.lc ? ` (LC ${u.lc})` : ''}: ${free(u)} cupos libres (${u.ins}/${u.cupos})`;
  };

  const SIN_LC = 'NRC sin LC asociada';
  const out = [];
  const stats = { cursos: 0, nrcs: 0, lc: 0, nrcUnico: 0, sinInscritos: 0, seResuelven: 0, nuevos: 0, caben: 0 };

  for (const u of units.values()) {
    const insSol = u.insCorrReq + u.solRuts.size;
    const lowNow = low(u.ins);
    const lowCorr = low(u.insCorrReq);
    if (!lowNow && !lowCorr) continue;

    const esLc = u.key.startsWith('LC:');
    const lcTxt = esLc ? u.lc : (u.nrcs[0].lc || '');
    let tipo;
    if (esLc) tipo = 'LC COMPLETA';
    else if (lcTxt) tipo = 'NRC ÚNICO DE SU LC';
    else tipo = 'NRC SIN LC';

    let diag;
    if (lowNow) {
      diag = u.ins === 0 ? `SIN INSCRITOS (${tipo})` : `BAJA INSCRIPCIÓN (${tipo})`;
      stats.cursos++;
      if (esLc) stats.lc++; else stats.nrcUnico++;
      if (u.ins === 0) stats.sinInscritos++;
      if (!low(insSol)) { diag += ' · DEJA DE SER BAJA CON CORRECCIONES Y SOLICITUDES VÁLIDAS'; stats.seResuelven++; }
      else if (u.solRuts.size > 0) diag += ` · +${u.solRuts.size} SOLICITUD(ES) VÁLIDA(S)`;
    } else {
      diag = `PASARÍA A BAJA INSCRIPCIÓN TRAS LAS CORRECCIONES (${tipo})`;
      stats.nuevos++;
    }

    // Otras secciones del mismo curso y cursos equivalentes
    const same = new Set();
    for (const code of u.codes) for (const k of (unitsByCode.get(code) || [])) if (k !== u.key) same.add(k);
    const eqCodes = new Set(expandEquivalentCodes_(Array.from(u.codes), ctx.courseEquivalence));
    for (const c of u.codes) eqCodes.delete(c);
    const eqKeys = new Set();
    for (const code of eqCodes) for (const k of (unitsByCode.get(code) || [])) if (k !== u.key && !same.has(k)) eqKeys.add(k);
    const byFree = (x, y) => free(y) - free(x);
    const sameUnits = Array.from(same).map(k => units.get(k)).sort(byFree);
    const eqUnits = Array.from(eqKeys).map(k => units.get(k)).sort(byFree);
    const others = sameUnits.concat(eqUnits);
    const libres = others.reduce((acc, x) => acc + free(x), 0);

    let caben;
    if (!others.length) caben = 'NO HAY OTRAS SECCIONES';
    else if (u.ins === 0) caben = 'SIN ALUMNOS QUE REUBICAR';
    else if (libres >= u.ins) { caben = 'SI'; stats.caben++; }
    else caben = `NO (faltan ${u.ins - libres} cupos)`;

    const partes = [];
    if (sameUnits.length) partes.push('Mismo curso: ' + sameUnits.map(describe).join(' | '));
    if (eqUnits.length) partes.push('Cursos equivalentes: ' + eqUnits.map(describe).join(' | '));
    const detalle = partes.join(' · ') || 'No hay otras secciones del curso ni cursos equivalentes en el UG201.';

    for (const rec of u.nrcs.slice().sort((a, b) => a.nrc.localeCompare(b.nrc))) {
      stats.nrcs++;
      out.push({
        lowNow, ins: u.ins, code: rec.code, key: u.key, nrc: rec.nrc,
        row: [
          diag, rec.nrc, rec.code, rec.title, rec.secc, lcTxt || SIN_LC, u.nrcs.length,
          rec.cupos, rec.ins,
          u.cupos, u.ins, occ(u.ins, u.cupos),
          u.out, u.inn, u.outReq, u.insCorrReq,
          u.solRuts.size, insSol,
          others.length, libres, caben, detalle
        ]
      });
    }
  }

  out.sort((a, b) =>
    (a.lowNow === b.lowNow ? 0 : (a.lowNow ? -1 : 1)) ||
    a.ins - b.ins || a.code.localeCompare(b.code) || a.key.localeCompare(b.key) || a.nrc.localeCompare(b.nrc));

  return { available: true, rows: out.map(x => x.row), stats };
}

const BAJAS_HEADERS = [
  'DIAGNOSTICO', 'NRC', 'CODIGO', 'TITULO', 'SECC.', 'LISTA CRUZADA', 'NRC EN EL CURSO',
  'CUPOS NRC', 'INSCRITOS NRC',
  'CUPOS CURSO (LC O NRC)', 'INSCRITOS CURSO (LC O NRC)', 'OCUPACION CURSO',
  'SALEN POR CODIGO INCORRECTO', 'ENTRAN POR CODIGO INCORRECTO', 'SALEN POR REQUISITOS FALTANTES',
  'INSCRITOS CURSO TRAS CORREGIR CODIGOS Y REQUISITOS',
  'SOLICITUDES VALIDAS CURSO', 'INSCRITOS CURSO CON SOLICITUDES VALIDAS',
  'OTRAS SECCIONES O CURSOS EQUIVALENTES', 'CUPOS LIBRES EN OTRAS SECCIONES', 'ALUMNOS CABEN EN OTRAS SECCIONES',
  'DETALLE OTRAS SECCIONES'
];

function writeBajasOutput_(ss, bajas) {
  const header = BAJAS_HEADERS;
  const rows = bajas.available
    ? (bajas.rows.length ? bajas.rows : [['Sin cursos con baja inscripción']])
    : [[`Sin análisis: ${bajas.reason}`]];
  const sh = writeTable_(ss, SH.OUT_BAJAS, header, rows);
  if (bajas.available && bajas.rows.length) {
    const col = header.indexOf('OCUPACION CURSO') + 1;
    sh.getRange(2, col, rows.length, 1).setNumberFormat('0%');
  }
}

/* =========================
   ESTADO TRAS AUDITORÍA (NRC y curso completo)
   Cómo quedarían los cursos si se ejecutan las correcciones de la auditoría.
   Dos hojas con el mismo cálculo: ESTADO NRC TRAS AUDITORIA (una fila por NRC)
   y ESTADO CURSOS TRAS AUDITORIA (una fila por curso completo: la LISTA
   CRUZADA si agrupa varios NRC; si no, el NRC).

   Escenarios:
     A · Solo corrección de NRC: los casos CODIGO_PLAN_INCORRECTO y
         CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD con NRC CORRECTO pasan
         de su NRC al NRC correcto. Nadie se elimina.
     B · Corrección de NRC + eliminación por requisitos: A más la eliminación
         (desde su NRC actual) de REQUISITOS_FALTANTES, REQUISITO_EN_VERANO,
         CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS y
         CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO.
     Con solicitudes: B más las solicitudes especiales válidas de las
         categorías de ESTADO_CATEGORIAS_SOLICITUDES (Sección Cerrada por
         defecto), en su NRC efectivo. Un alumno que pide la misma asignatura
         en varios NRC cuenta una sola vez (en el NRC con más cupos libres).
   Permanecen: CUMPLE_POR_FLEXIBILIDAD y los demás tipos de caso.
   Inscritos = alumnos del UG307 por NRC (mismo criterio que CUPOS CRITICOS).
   Alcance: NRC de PREFIJOS_INGENIERIA (sin EXCLUSIONES) del período revisado.
   Se informan los cursos con al menos un movimiento, eliminación o solicitud.
   Curso completo: alternativas (sección paralela / alternativa, con el N final
   de cada sección) y la sala de menor capacidad asignada (todos los tipos de
   hora del UG201) para saber cuántos cupos se podrían abrir.
========================= */
const ESTADO_MOVE_ISSUES_ = new Set(['CODIGO_PLAN_INCORRECTO', 'CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD']);
const ESTADO_ELIM_ISSUES_ = new Set(['REQUISITOS_FALTANTES', 'REQUISITO_EN_VERANO',
  'CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS', 'CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO']);

function analyzeEstadoTrasAuditoria_(ctx, result) {
  const data = ctx.nrcData;
  if (!data || data.length < 2) return { available: false, reason: 'UG201 sin datos' };
  const h = headerIndex_(data[0]);
  const col = name => h.get(name);
  if (col('CUPOS') === undefined) return { available: false, reason: 'UG201 sin columna CUPOS' };

  /* 1) NRC del período (alcance de CUPOS CRITICOS) */
  const byNrc = new Map();
  let anyCupos = false;
  for (let i = 1; i < data.length; i++) {
    const r = data[i];
    const nrc = cleanNrc_(r[col('NRC')]);
    const code = cleanCode_(r[col('CODIGO')]);
    if (!nrc || !code) continue;
    const per = cleanCatalog_(r[col('PERIODO')]);
    if (per && per !== ctx.period) continue;
    const m = code.match(/^([A-Z]+)/);
    if (!m || !ctx.general.prefijosIngenieria.has(m[1])) continue;
    if (exclusionCategory_(ctx.excl, code)) continue;

    let rec = byNrc.get(nrc);
    if (!rec) {
      rec = { nrc, code, title: asText_(r[col('TITULO')]).trim(), secc: asText_(r[col('SECC.')]).trim(),
        lc: asText_(r[col('LISTA CRUZADA')]).trim(), cupos: 0, sched: new Set(), rooms: [], sinSala: new Set() };
      byNrc.set(nrc, rec);
    }
    if (!rec.lc) rec.lc = asText_(r[col('LISTA CRUZADA')]).trim();
    const cup = toNumberStrict_(r[col('CUPOS')]);
    if (!isNaN(cup)) { rec.cupos = Math.max(rec.cupos, cup); anyCupos = true; }
    const horario = asText_(r[col('HORARIO')]).trim();
    for (const slot of horario.split(';')) if (slot.trim()) rec.sched.add(slot.trim());

    // Sala de la fila (cada fila del UG201 es un tipo de hora del NRC)
    const tipo = asText_(r[col('TIPO')]).trim().toUpperCase();
    const sala = col('SALA') === undefined ? '' : asText_(r[col('SALA')]).trim();
    const cap = col('CAPACIDAD SALA') === undefined ? NaN : toNumberStrict_(r[col('CAPACIDAD SALA')]);
    if (sala && !isNaN(cap) && cap > 0) rec.rooms.push({ sala, cap, tipo });
    else if (horario) rec.sinSala.add(tipo || '?');
  }
  if (!anyCupos) return { available: false, reason: 'El UG201 no trae la columna CUPOS' };
  const hasRooms = col('CAPACIDAD SALA') !== undefined;

  // Inscritos por NRC según UG307
  const seen = new Set();
  for (const rec of byNrc.values()) rec.ins = 0;
  for (const en of ctx.ramos.rows) {
    const k = `${en.rut}|${en.nrc}`;
    if (!en.nrc || seen.has(k)) continue;
    seen.add(k);
    const rec = byNrc.get(en.nrc);
    if (rec) rec.ins++;
  }

  /* 2) Unidades: la LC completa (si agrupa varios NRC) o el NRC */
  const lcCount = new Map();
  for (const rec of byNrc.values()) { const k = normalizeNrcKey_(rec.lc); if (k) incMap_(lcCount, k); }
  const units = new Map();
  const unitsByCode = new Map();
  for (const rec of byNrc.values()) {
    const k = normalizeNrcKey_(rec.lc);
    const key = k && lcCount.get(k) >= 2 ? rec.lc : `NRC ${rec.nrc}`;
    rec.unit = key;
    let u = units.get(key);
    if (!u) { u = { key, lc: key === rec.lc ? rec.lc : '', nrcs: [], codes: new Set(), sched: new Set() }; units.set(key, u); }
    u.nrcs.push(rec); u.codes.add(rec.code);
    for (const s of rec.sched) u.sched.add(s);
    if (!unitsByCode.has(rec.code)) unitsByCode.set(rec.code, new Set());
    unitsByCode.get(rec.code).add(key);
  }

  /* 3) Movimientos y eliminaciones (un alumno una vez por NRC) */
  const stats = { movimientos: 0, eliminaciones: 0, sinNrcCorrecto: 0, fueraAlcance: 0, entreCursos: 0,
    solicitudes: 0, solValidas: 0, solDuplicadas: 0, solFuera: 0 };
  for (const rec of byNrc.values()) { rec.ent = 0; rec.sal = 0; rec.eli = 0; rec.solTot = 0; rec.solNoVal = 0; rec.solOtras = 0; rec.solRuts = new Set(); rec.solList = []; rec.solDup = 0; }
  const once = new Set();
  for (const c of result.cases) {
    const from = cleanNrc_(c.nrc);
    const recFrom = byNrc.get(from);
    if (ESTADO_MOVE_ISSUES_.has(c.issue)) {
      const to = cleanNrc_(c.nrcCorrecto);
      if (!/^\d+$/.test(to) || to === from) { stats.sinNrcCorrecto++; continue; }
      const recTo = byNrc.get(to);
      if (!recFrom || !recTo) { stats.fueraAlcance++; continue; }
      const k = `M|${c.rut}|${from}`;
      if (once.has(k)) continue;
      once.add(k);
      recFrom.sal++; recTo.ent++; stats.movimientos++;
      if (recFrom.unit !== recTo.unit) stats.entreCursos++;
    } else if (ESTADO_ELIM_ISSUES_.has(c.issue)) {
      if (!recFrom) { stats.fueraAlcance++; continue; }
      const k = `E|${c.rut}|${from}`;
      if (once.has(k)) continue;
      once.add(k);
      recFrom.eli++; stats.eliminaciones++;
    }
  }
  for (const rec of byNrc.values()) {
    rec.insA = rec.ins + rec.ent - rec.sal;
    rec.insB = rec.insA - rec.eli;
  }

  /* 4) Solicitudes especiales válidas de las categorías configuradas */
  const sol = result.solicitudes;
  const cats = estadoCategoriasSolicitudes_(ctx.general);
  const catOk = s => { const c = normalizeTitle_(s.categoria); return cats.some(x => c.indexOf(x) !== -1); };
  if (sol && sol.disponible) {
    const validas = new Map();   // rut|asignatura -> [solicitudes válidas]
    for (const s of sol.solicitudes) {
      if (!catOk(s)) continue;
      const rec = byNrc.get(s.nrcEfectivo || s.nrc) || byNrc.get(s.nrc);
      if (!rec) { if (s.valida) stats.solFuera++; continue; }
      stats.solicitudes++;
      rec.solTot++;
      if (s.resultado === SOL_RES_.NO_VALIDA) rec.solNoVal++;
      else if (!s.valida) rec.solOtras++;
      else {
        const k = `${s.rut}|${sol.horario.asigDeCodigo(s.codigo).clave}`;
        if (!validas.has(k)) validas.set(k, []);
        validas.get(k).push({ s, rec });
      }
    }
    // Un alumno una vez por asignatura: el NRC con más cupos libres (tras B y lo ya asignado)
    for (const list of validas.values()) {
      const recs = unique_(list.map(x => x.rec));
      const free = rec => rec.cupos - rec.insB - rec.solRuts.size;
      recs.sort((a, b) => free(b) - free(a));
      recs[0].solRuts.add(list[0].s.rut);
      recs[0].solList.push(list[0].s);
      stats.solValidas++;
      for (const r of recs.slice(1)) { r.solDup++; stats.solDuplicadas++; }
    }
  }
  for (const rec of byNrc.values()) {
    rec.sol = rec.solRuts.size;
    rec.insSol = rec.insB + rec.sol;
  }

  /* 5) Totales por curso */
  for (const u of units.values()) {
    const sum = f => u.nrcs.reduce((a, r) => a + f(r), 0);
    u.cupos = sum(r => r.cupos); u.ins = sum(r => r.ins); u.ent = sum(r => r.ent); u.sal = sum(r => r.sal);
    u.eli = sum(r => r.eli); u.insA = sum(r => r.insA); u.insB = sum(r => r.insB);
    u.abrirA = sum(r => Math.max(0, r.insA - r.cupos)); u.abrirB = sum(r => Math.max(0, r.insB - r.cupos));
    u.solTot = sum(r => r.solTot); u.solNoVal = sum(r => r.solNoVal); u.solOtras = sum(r => r.solOtras);
    u.sol = sum(r => r.sol); u.solDup = sum(r => r.solDup); u.insSol = sum(r => r.insSol);
    u.afectado = u.ent + u.sal + u.eli + u.solTot > 0;
    const rooms = u.nrcs.flatMap(r => r.rooms);
    u.sinSala = unique_(u.nrcs.flatMap(r => Array.from(r.sinSala))).sort();
    if (rooms.length) {
      const min = Math.min(...rooms.map(x => x.cap));
      const at = rooms.filter(x => x.cap === min);
      u.salaMin = { cap: min, salas: unique_(at.map(x => x.sala)).sort().join(', '), tipos: unique_(at.map(x => x.tipo)).sort().join(', ') };
    } else u.salaMin = null;
  }

  /* 6) Alternativas con el N final (B + solicitudes) de cada sección */
  const free = u => Math.max(0, u.cupos - u.insSol);
  const schedKey = u => Array.from(u.sched).sort().join('; ');
  const describe = u => {
    const nrcs = u.nrcs.map(x => `${x.nrc} ${x.code} secc. ${x.secc || '-'}`).join(' + ');
    return `${nrcs}${u.lc ? ` (LC ${u.lc})` : ''}: ${free(u)} cupos libres (${u.insSol}/${u.cupos} final)`;
  };
  const alternativas = u => {
    const byFree = (a, b) => free(b) - free(a);
    const same = new Set();
    for (const code of u.codes) for (const k of (unitsByCode.get(code) || [])) if (k !== u.key) same.add(k);
    const sameUnits = Array.from(same).map(k => units.get(k));
    const my = schedKey(u);
    const parallel = sameUnits.filter(x => my && schedKey(x) === my);
    const par = parallel.filter(x => free(x) > 0).sort(byFree);
    const alts = sameUnits.filter(x => !parallel.includes(x) && free(x) > 0).sort(byFree);
    const eqCodes = new Set(expandEquivalentCodes_(Array.from(u.codes), ctx.courseEquivalence));
    for (const c of u.codes) eqCodes.delete(c);
    const eqKeys = new Set();
    for (const code of eqCodes) for (const k of (unitsByCode.get(code) || [])) if (k !== u.key && !same.has(k)) eqKeys.add(k);
    const eqAlts = Array.from(eqKeys).map(k => units.get(k)).filter(x => free(x) > 0).sort(byFree);
    const altList = alts.concat(eqAlts);
    const cuposPar = par.reduce((a, x) => a + free(x), 0);
    const cuposAlt = altList.reduce((a, x) => a + free(x), 0);
    let tipo;
    if (par.length && altList.length) tipo = 'SECCIÓN PARALELA Y ALTERNATIVA CON CUPOS';
    else if (par.length) tipo = 'SECCIÓN PARALELA CON CUPOS (mismo horario)';
    else if (altList.length) tipo = 'SECCIÓN ALTERNATIVA CON CUPOS (otro horario)';
    else tipo = 'SIN ALTERNATIVA DE CURSO DISPONIBLE';
    const partes = [];
    if (par.length) partes.push('Paralelas: ' + par.map(describe).join(' | '));
    if (altList.length) partes.push('Alternativas: ' + alts.map(describe).concat(eqAlts.map(x => `[curso equivalente] ${describe(x)}`)).join(' | '));
    const detalle = partes.length ? partes.join(' · ')
      : `No hay secciones paralelas, secciones alternativas ni cursos equivalentes con cupos${sameUnits.length ? ` (hay ${sameUnits.length} otra(s) sección(es) del curso, sin cupos)` : ''}.`;
    return { tipo, cuposPar, cuposAlt, total: cuposPar + cuposAlt, detalle, candidatos: par.concat(altList) };
  };

  /* 6b) Compatibilidad de horario: ¿la alternativa le sirve a cada solicitante?
     Una sección alternativa es compatible si no tiene tope de clases, ayudantías
     o laboratorios con los NRC que el alumno tiene inscritos hoy (sin contar la
     misma asignatura). Un tope solo en evaluaciones se informa pero no la
     descarta. Los solicitantes se reubican respetando los cupos libres de cada
     alternativa (primero los que tienen menos opciones). */
  const horario = sol && sol.disponible ? sol.horario : null;
  const compatibilidad = (u, alt) => {
    const out = { reubicables: 0, sinAlternativa: 0, detalle: [] };
    const sols = u.nrcs.flatMap(r => r.solList);
    if (!sols.length) return out;
    if (!horario) { out.sinAlternativa = sols.length; return out; }
    const nrcEnAlt = (x, code) => (x.nrcs.find(r => r.code === code) || x.nrcs[0]).nrc;
    const fmtTope = t => t.regulares.map(fmtSesionSol_).join('; ');
    const cand = sols.map(s => {
      const propios = new Set(horario.asigDeCodigo(s.codigo).nrcs.concat(u.nrcs.map(r => r.nrc)));
      const carga = Array.from(ctx.ramos.nrcsByRut.get(s.rut) || []).filter(n => !propios.has(n));
      const opciones = [];
      const motivos = [];
      for (const x of alt.candidatos) {
        const n = nrcEnAlt(x, s.codigo);
        let choque = null, soloEval = null;
        for (const e of carga) {
          const t = calcularTopeSol_(horario, n, e);
          if (t.regulares.length) { choque = { e, t }; break; }
          if (t.evaluaciones.length && !soloEval) soloEval = e;
        }
        if (choque) {
          const inf = horario.nrc.get(choque.e);
          motivos.push(`NRC ${n}: tope con ${inf ? inf.codigo : ''} NRC ${choque.e} (${fmtTope(choque.t)})`);
        } else opciones.push({ x, n, soloEval });
      }
      return { s, opciones, motivos };
    });
    // Reubicación respetando cupos libres de cada alternativa
    const libres = new Map(alt.candidatos.map(x => [x.key, free(x)]));
    cand.sort((a, b) => a.opciones.length - b.opciones.length);
    for (const c of cand) {
      const op = c.opciones.find(o => libres.get(o.x.key) > 0);
      const quien = `${c.s.rutRaw || c.s.rut}`;
      if (op) {
        libres.set(op.x.key, libres.get(op.x.key) - 1);
        out.reubicables++;
        out.detalle.push(`${quien}: compatible con NRC ${op.n}` +
          (op.soloEval ? ` (solo tope de evaluaciones con NRC ${op.soloEval})` : '') +
          (c.opciones.length > 1 ? ` (+${c.opciones.length - 1} opción(es) más)` : ''));
      } else {
        out.sinAlternativa++;
        if (!alt.candidatos.length) out.detalle.push(`${quien}: el curso no tiene secciones alternativas con cupos`);
        else if (c.opciones.length) out.detalle.push(`${quien}: alternativas compatibles sin cupos restantes`);
        else out.detalle.push(`${quien}: tope en todas las alternativas → ${c.motivos.join(' | ')}`);
      }
    }
    return out;
  };

  /* 7) Filas */
  const occ = (ins, cup) => cup > 0 ? Math.round(ins / cup * 1000) / 1000 : (ins > 0 ? 'SIN CUPOS' : 0);
  const estadoEsc = (ins, cup, abrir) => ins > cup ? 'SOBRE CAPACIDAD: ABRIR CUPOS EN EL CURSO'
    : (abrir > 0 ? 'REBALANCEAR CUPOS ENTRE NRC' : 'HAY ESPACIO');
  const afectados = Array.from(units.values()).filter(u => u.afectado);

  const cursoRows = [];
  const cstats = { cursos: afectados.length, sobreA: 0, sobreB: 0, sobreSol: 0, rebalancearB: 0, abrirA: 0, abrirB: 0,
    faltantes: 0, cubreSala: 0, cubreAlt: 0, sinSolucion: 0, ampliables: 0, debenAbrirse: 0, solReubicables: 0, solSinAlternativa: 0 };
  for (const u of afectados) {
    const alt = alternativas(u);
    const comp = compatibilidad(u, alt);
    const falt = Math.max(0, u.insSol - u.cupos);
    const reub = Math.min(falt, comp.reubicables);
    const debeAbrir = Math.max(0, falt - comp.reubicables);   // solicitantes sin alternativa compatible
    const ampliar = u.salaMin ? Math.max(0, u.salaMin.cap - u.cupos) : 0;
    const cubreTxt = need => {
      if (need <= 0) return 'NO HAY CUPOS QUE ABRIR';
      if (!u.salaMin) return 'SIN SALA PARA EVALUAR';
      return ampliar >= need ? 'SÍ' : `NO (faltan ${need - ampliar})`;
    };
    const cubre = falt <= 0 ? 'NO HAY CUPOS FALTANTES' : cubreTxt(falt);
    const cubreObl = cubreTxt(debeAbrir);

    let diag;
    if (falt > 0) {
      if (ampliar >= falt) { diag = `FALTAN ${falt} CUPOS: SE PUEDEN ABRIR EN LA SALA ASIGNADA`; cstats.cubreSala++; }
      else if (ampliar >= debeAbrir) {
        diag = `FALTAN ${falt} CUPOS: ABRIR ${ampliar} EN LA SALA Y REUBICAR ${falt - ampliar} EN ALTERNATIVAS COMPATIBLES`;
        cstats.cubreAlt++;
      } else {
        diag = `FALTAN ${falt} CUPOS: ${debeAbrir} SOLICITANTE(S) SIN ALTERNATIVA COMPATIBLE Y LA SALA SOLO PERMITE ABRIR ${ampliar}`;
        cstats.sinSolucion++;
      }
      cstats.faltantes += falt;
      cstats.debenAbrirse += debeAbrir;
    } else if (u.abrirB > 0) diag = 'REBALANCEAR CUPOS ENTRE NRC';
    else diag = 'HAY ESPACIO';
    if (falt > 0) {
      cstats.solReubicables += comp.reubicables;
      cstats.solSinAlternativa += comp.sinAlternativa;
    }

    if (u.insA > u.cupos) cstats.sobreA++;
    if (u.insB > u.cupos) cstats.sobreB++;
    if (falt > 0) cstats.sobreSol++;
    if (u.insB <= u.cupos && u.abrirB > 0) cstats.rebalancearB++;
    cstats.abrirA += u.abrirA; cstats.abrirB += u.abrirB;
    if (ampliar > 0) cstats.ampliables++;

    cursoRows.push({
      falt, occB: u.cupos > 0 ? u.insSol / u.cupos : 0,
      row: [
        diag, u.key, u.nrcs[0].title, u.nrcs.map(x => x.nrc).join(', '), Array.from(u.codes).join(', '),
        u.cupos, u.ins, occ(u.ins, u.cupos),
        u.sal, u.eli,
        u.insA, occ(u.insA, u.cupos), u.abrirA, estadoEsc(u.insA, u.cupos, u.abrirA),
        u.insB, u.cupos - u.insB, occ(u.insB, u.cupos), u.abrirB, estadoEsc(u.insB, u.cupos, u.abrirB),
        u.solTot, u.sol, u.solDup, u.solNoVal, u.solOtras,
        u.insSol, u.cupos - u.insSol, occ(u.insSol, u.cupos), falt,
        alt.tipo, alt.cuposPar, alt.cuposAlt, alt.total, alt.detalle,
        comp.reubicables, comp.sinAlternativa, debeAbrir, comp.detalle.join('\n'),
        u.salaMin ? u.salaMin.salas : (hasRooms ? 'SIN SALA ASIGNADA' : 'UG201 SIN SALAS'),
        u.salaMin ? u.salaMin.cap : '', u.salaMin ? u.salaMin.tipos : '', ampliar, cubre, cubreObl,
        u.sinSala.join(', ')
      ]
    });
  }
  cursoRows.sort((a, b) => b.falt - a.falt || b.occB - a.occB);

  const nrcRows = [];
  for (const u of afectados.slice().sort((a, b) => a.key.localeCompare(b.key))) {
    for (const r of u.nrcs.slice().sort((a, b) => a.code.localeCompare(b.code) || a.nrc.localeCompare(b.nrc))) {
      const rooms = r.rooms;
      let sala = null;
      if (rooms.length) {
        const min = Math.min(...rooms.map(x => x.cap));
        const at = rooms.filter(x => x.cap === min);
        sala = { cap: min, salas: unique_(at.map(x => x.sala)).sort().join(', '), tipos: unique_(at.map(x => x.tipo)).sort().join(', ') };
      }
      nrcRows.push([
        u.key, r.lc || 'NRC sin LC asociada', r.nrc, r.code, r.secc, r.title,
        r.cupos, r.ins, occ(r.ins, r.cupos),
        r.ent, r.sal, r.insA, r.cupos - r.insA, occ(r.insA, r.cupos), Math.max(0, r.insA - r.cupos),
        r.eli, r.insB, r.cupos - r.insB, occ(r.insB, r.cupos), Math.max(0, r.insB - r.cupos),
        r.solTot, r.sol, r.solDup, r.insSol, r.cupos - r.insSol, occ(r.insSol, r.cupos), Math.max(0, r.insSol - r.cupos),
        sala ? sala.salas : (hasRooms ? 'SIN SALA ASIGNADA' : 'UG201 SIN SALAS'), sala ? sala.cap : '', sala ? sala.tipos : '',
        Array.from(r.sinSala).sort().join(', ')
      ]);
    }
  }

  return { available: true, cursoRows: cursoRows.map(x => x.row), nrcRows, stats: Object.assign(stats, cstats), hasRooms, cats };
}

/** Categorías de solicitudes que se suman (CONFIG_GENERAL: ESTADO_CATEGORIAS_SOLICITUDES). */
function estadoCategoriasSolicitudes_(general) {
  const raw = general.raw && general.raw.get('ESTADO_CATEGORIAS_SOLICITUDES');
  const list = splitList_(raw || 'Sección Cerrada').map(normalizeTitle_).filter(Boolean);
  return list.length ? list : ['SECCION CERRADA'];
}

const ESTADO_NRC_HEADERS = [
  'CURSO (LC o NRC)', 'LISTA CRUZADA', 'NRC', 'CODIGO', 'SECC.', 'TITULO',
  'CUPOS', 'INSCRITOS HOY', 'OCUPACION HOY',
  'ENTRAN POR CORRECCION', 'SALEN POR CORRECCION',
  'A · INSCRITOS TRAS CORREGIR NRC', 'A · CUPOS LIBRES', 'A · OCUPACION', 'A · CUPOS A ABRIR (mover antes de eliminar)',
  'SE DESINSCRIBEN POR REQUISITOS',
  'B · INSCRITOS TRAS CORREGIR + ELIMINAR', 'B · CUPOS LIBRES', 'B · OCUPACION', 'B · CUPOS A ABRIR (eliminar primero)',
  'SOLICITUDES (categorías consideradas)', 'SOLICITUDES VALIDAS (alumnos)', 'VALIDAS CONTADAS EN OTRO NRC (mismo alumno y asignatura)',
  'N FINAL CON SOLICITUDES VALIDAS', 'CUPOS LIBRES CON SOLICITUDES', 'OCUPACION CON SOLICITUDES', 'CUPOS FALTANTES CON SOLICITUDES',
  'SALA DE MENOR CAPACIDAD (NRC)', 'CAPACIDAD SALA DE MENOR CAPACIDAD', 'TIPO DE HORA (SALA DE MENOR CAPACIDAD)', 'HORARIOS SIN SALA ASIGNADA'
];

const ESTADO_CURSOS_HEADERS = [
  'DIAGNOSTICO FINAL', 'CURSO (LC o NRC)', 'TITULO', 'NRC', 'CODIGOS',
  'CUPOS CURSO', 'INSCRITOS HOY', 'OCUPACION HOY',
  'ALUMNOS QUE SE MUEVEN ENTRE NRC DE LA LC (corrección de código)', 'ALUMNOS QUE SE DESINSCRIBEN POR NO CUMPLIR REQUISITOS',
  'A · INSCRITOS TRAS CORREGIR NRC', 'A · OCUPACION', 'A · CUPOS A ABRIR EN NRC DESTINO', 'A · ESTADO',
  'B · INSCRITOS TRAS CORREGIR + ELIMINAR', 'B · CUPOS LIBRES', 'B · OCUPACION', 'B · CUPOS A ABRIR EN NRC DESTINO', 'B · ESTADO',
  'SOLICITUDES (categorías consideradas)', 'SOLICITUDES VALIDAS (alumnos)', 'VALIDAS CONTADAS EN OTRO NRC (mismo alumno y asignatura)',
  'SOLICITUDES NO VALIDAS', 'SOLICITUDES RESUELTAS / GESTIONADAS / EXCLUIDAS',
  'N FINAL CON SOLICITUDES VALIDAS', 'CUPOS LIBRES CON SOLICITUDES', 'OCUPACION CON SOLICITUDES', 'CUPOS FALTANTES CON SOLICITUDES',
  'ALTERNATIVA DEL CURSO', 'CUPOS EN SECCIONES PARALELAS', 'CUPOS EN SECCIONES ALTERNATIVAS', 'CUPOS DISPONIBLES TOTALES', 'DETALLE ALTERNATIVA',
  'SOLICITANTES REUBICABLES EN ALTERNATIVA COMPATIBLE', 'SOLICITANTES SIN ALTERNATIVA COMPATIBLE (tope con su carga)',
  'CUPOS QUE SE DEBEN ABRIR EN EL CURSO (solicitantes sin alternativa compatible)', 'DETALLE COMPATIBILIDAD POR SOLICITANTE',
  'SALA DE MENOR CAPACIDAD', 'CAPACIDAD SALA DE MENOR CAPACIDAD', 'TIPO DE HORA (SALA DE MENOR CAPACIDAD)',
  'CUPOS QUE SE PODRIAN ABRIR SEGUN SALA', '¿CUBRE LOS CUPOS FALTANTES CON SOLICITUDES?',
  '¿CUBRE LOS CUPOS QUE SE DEBEN ABRIR?', 'HORARIOS SIN SALA ASIGNADA'
];

function writeEstadoOutputs_(ss, est) {
  const pctCols = (header, names) => names.map(n => header.indexOf(n) + 1).filter(c => c > 0);
  const fmt = (sh, header, rows, pcts, widths, wrap) => {
    if (!rows.length) return;
    for (const c of pctCols(header, pcts)) sh.getRange(2, c, rows.length, 1).setNumberFormat('0%');
    sh.getRange(1, 1, 1, header.length).setWrap(true).setVerticalAlignment('middle');
    for (const [name, w] of Object.entries(widths)) {
      const c = header.indexOf(name) + 1;
      if (c > 0) sh.setColumnWidth(c, w);
    }
    for (const name of wrap) {
      const c = header.indexOf(name) + 1;
      if (c > 0) sh.getRange(2, c, rows.length, 1).setWrap(true).setVerticalAlignment('top');
    }
    if (sh.getFilter()) sh.getFilter().remove();
    sh.getRange(1, 1, rows.length + 1, header.length).createFilter();
  };

  const nrcRows = est.available ? (est.nrcRows.length ? est.nrcRows : [['Sin cursos afectados por la auditoría']]) : [[`Sin análisis: ${est.reason}`]];
  const shN = writeTable_(ss, SH.OUT_ESTADO_NRC, ESTADO_NRC_HEADERS, nrcRows);
  if (est.available) fmt(shN, ESTADO_NRC_HEADERS, est.nrcRows,
    ['OCUPACION HOY', 'A · OCUPACION', 'B · OCUPACION', 'OCUPACION CON SOLICITUDES'],
    { TITULO: 220 }, []);

  const cRows = est.available ? (est.cursoRows.length ? est.cursoRows : [['Sin cursos afectados por la auditoría']]) : [[`Sin análisis: ${est.reason}`]];
  const shC = writeTable_(ss, SH.OUT_ESTADO_CURSOS, ESTADO_CURSOS_HEADERS, cRows);
  if (est.available) {
    fmt(shC, ESTADO_CURSOS_HEADERS, est.cursoRows,
      ['OCUPACION HOY', 'A · OCUPACION', 'B · OCUPACION', 'OCUPACION CON SOLICITUDES'],
      { 'DIAGNOSTICO FINAL': 260, TITULO: 220, 'A · ESTADO': 200, 'B · ESTADO': 200, 'ALTERNATIVA DEL CURSO': 220, 'DETALLE ALTERNATIVA': 480,
        'DETALLE COMPATIBILIDAD POR SOLICITANTE': 480 },
      ['DIAGNOSTICO FINAL', 'DETALLE ALTERNATIVA', 'DETALLE COMPATIBILIDAD POR SOLICITANTE']);
    const cF = ESTADO_CURSOS_HEADERS.indexOf('CUPOS FALTANTES CON SOLICITUDES') + 1;
    const cD = ESTADO_CURSOS_HEADERS.indexOf('DIAGNOSTICO FINAL') + 1;
    const max = Math.max(shC.getMaxRows() - 1, 1);
    shC.getRange(2, cD, max, 1).setBackground(null);
    est.cursoRows.forEach((r, i) => {
      const f = r[cF - 1];
      const d = asText_(r[cD - 1]);
      if (f > 0) shC.getRange(i + 2, cD).setBackground(d.indexOf('SIN ALTERNATIVA COMPATIBLE') !== -1 ? '#f8cbad' : '#fff2cc');
    });
  }
}

/** Sección para la hoja RESUMEN. */
function estadoResumenRows_(est, ctx) {
  const rows = [['ESTADO TRAS AUDITORÍA (hojas ESTADO NRC TRAS AUDITORIA y ESTADO CURSOS TRAS AUDITORIA)']];
  if (!est || !est.available) { rows.push(['Sin datos', est ? est.reason : 'No se ejecutó el análisis']); return rows; }
  const s = est.stats;
  rows.push(['Cursos con movimientos, eliminaciones o solicitudes', s.cursos]);
  rows.push(['A · Movimientos al NRC correcto (alumnos)', s.movimientos]);
  if (s.entreCursos) rows.push(['  · de ellos, entre cursos distintos (otra LC o NRC)', s.entreCursos]);
  rows.push(['  · sin NRC correcto identificado (no se mueven)', s.sinNrcCorrecto]);
  rows.push(['A · Cursos sobre capacidad', s.sobreA]);
  rows.push(['A · Cupos a abrir en NRC de destino (mover antes de eliminar)', s.abrirA]);
  rows.push(['B · Desinscripciones por requisitos (incluye requisito en verano)', s.eliminaciones]);
  rows.push(['B · Cursos sobre capacidad', s.sobreB]);
  rows.push(['B · Cupos a abrir en NRC de destino (eliminar primero)', s.abrirB]);
  rows.push([`Solicitudes consideradas (${est.cats.join(', ')})`, s.solicitudes]);
  rows.push(['  · alumnos con solicitud válida (una vez por asignatura)', s.solValidas]);
  rows.push(['  · válidas en varios NRC de la misma asignatura (no suman)', s.solDuplicadas]);
  if (s.solFuera) rows.push(['  · válidas fuera del alcance (NRC de otras facultades)', s.solFuera]);
  rows.push(['Con solicitudes · cursos sobre capacidad', `${s.sobreSol} (${s.faltantes} cupos faltantes)`]);
  rows.push(['  · se resuelven abriendo cupos en la sala asignada', s.cubreSala]);
  rows.push(['  · sala + reubicación en alternativas compatibles', s.cubreAlt]);
  rows.push(['  · solicitantes sin alternativa compatible y sala insuficiente', s.sinSolucion]);
  rows.push(['Cursos con cupos faltantes · solicitantes reubicables en una alternativa sin tope de horario', s.solReubicables]);
  rows.push(['Cursos con cupos faltantes · solicitantes sin alternativa compatible (tope con su carga o sin cupos)', s.solSinAlternativa]);
  rows.push(['Cupos que se deben abrir en el curso solicitado (sin alternativa compatible)', s.debenAbrirse]);
  rows.push(['Cursos que podrían ampliar cupos según su sala de menor capacidad', est.hasRooms ? s.ampliables : 'El UG201 no trae SALA / CAPACIDAD SALA']);
  if (s.fueraAlcance) rows.push(['Casos fuera del alcance (NRC no encontrado en UG201 de ingeniería)', s.fueraAlcance]);
  return rows;
}

/* =========================
   SOLICITUDES ESPECIALES
   Valida cada solicitud especial pendiente (hoja SOLICITUDES ESPECIALES) para
   llegar al número depurado de SOLICITUDES VÁLIDAS, que se suman a la
   ocupación de CUPOS CRITICOS POR NRC.

   Cada solicitud termina en un único RESULTADO:
     EXCLUIDA ................ asignatura que no está en el UG307 del período ni
                               en el catálogo de ningún plan de estudios
     RESUELTA ................ ya inscrito en el NRC solicitado (o en otro NRC
                               de la asignatura, si SOL_RESUELTA_POR_ASIGNATURA)
     GESTIONADA .............. el estado de la solicitud ya no es "Pendiente"
     NO VÁLIDA ............... requisitos faltantes (también con NRC incorrecto
                               según su PE), curso fuera de su plan, de otra
                               mención o electivo no permitido (mismo motor de
                               la auditoría, como si lo inscribiera); o tope de
                               clases/ayudantías/labs con su carga inscrita que
                               no declaró
     VÁLIDA CON OBSERVACIONES  NRC incorrecto según su PE pero factible (se
                               autoriza en el NRC correcto), flexibilidad,
                               requisito en verano, tope solo en evaluaciones,
                               tope declarado que cambió o ya no aplica, curso
                               no auditado, etc.
     VÁLIDA
   NRC EFECTIVO: el NRC donde se autorizaría la solicitud (el NRC correcto según
   su PE si pidió uno incorrecto; si no, el solicitado). Topes, "ya inscrito" y
   capacidad se evalúan sobre el NRC efectivo.
   Las válidas (con o sin observaciones) se cuentan por NRC efectivo, un alumno
   una vez.
   Salidas: SOLICITUDES_VALIDACION, SOLICITUDES_POR_NRC, SOLICITUDES_TOPES,
   columnas de solicitudes en CUPOS CRITICOS POR NRC y sección en RESUMEN.
   Si la hoja SOLICITUDES ESPECIALES no existe o está vacía, se omite.
========================= */
const SOL_RES_ = {
  EXCLUIDA: 'EXCLUIDA',
  RESUELTA: 'RESUELTA',
  GESTIONADA: 'GESTIONADA',
  NO_VALIDA: 'NO VÁLIDA',
  VALIDA_OBS: 'VÁLIDA CON OBSERVACIONES',
  VALIDA: 'VÁLIDA'
};
const SOL_RES_ORDEN_ = [SOL_RES_.VALIDA, SOL_RES_.VALIDA_OBS, SOL_RES_.NO_VALIDA, SOL_RES_.GESTIONADA, SOL_RES_.RESUELTA, SOL_RES_.EXCLUIDA];
const SOL_RES_COLOR_ = {
  'VÁLIDA': '#e2efda', 'VÁLIDA CON OBSERVACIONES': '#fff2cc', 'NO VÁLIDA': '#f8cbad'
};

/* Resultado de la auditoría para el NRC solicitado (inscripción hipotética) */
const SOL_AUDIT_OBS_ = {
  CUMPLE_POR_FLEXIBILIDAD: 'Cumple por flexibilidad: requiere autorización de la Facultad',
  REQUISITO_EN_VERANO: 'Requisito en curso en verano: válida si lo aprueba',
  'NO VALIDADO': 'No se pudo validar con su plan de estudios',
  'EXCLUIDO DE AUDITORIA': 'Curso no auditado (EXCLUSIONES)'
};
const SOL_AUDIT_TXT_ = {
  CODIGO_PLAN_INCORRECTO: 'NRC incorrecto según su PE',
  CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS: 'NRC incorrecto según su PE y faltan requisitos',
  REQUISITOS_FALTANTES: 'Requisitos faltantes',
  CURSO_NO_PERTENECE_A_SU_PLAN: 'Curso no pertenece a su plan',
  CURSO_DE_OTRA_MENCION: 'Curso de otra mención',
  ELECTIVO_NO_PERMITIDO: 'Electivo no permitido'
};

const SOL_COLOR_ALERTA_ = '#fde9d9';
const SOL_COLOR_ALERTA_FUERTE_ = '#f8cbad';

function solicitudesToastText_(sol) {
  if (!sol || !sol.disponible) return 'Solicitudes especiales: hoja no cargada';
  return `Solicitudes válidas: ${sol.stats.validas} de ${sol.stats.total} (${sol.stats.pendientes} pendientes)`;
}

/* =========================
   ANÁLISIS
========================= */
function analyzeSolicitudes_(ss, ctx, auditResult) {
  const found = findSolicitudesSheet_(ss);
  const cafSheet = ss.getSheetByName(SH.R_CAF);
  const cafHeader = cafSheet ? findCafHeaderRow_(cafSheet) : -1;
  if (!found && cafHeader < 0) return { disponible: false, validasPorNrc: new Map() };

  const cfg = readSolicitudesConfig_(ctx.general);
  const alerts = found ? found.alerts.slice() : [];
  if (cafSheet && cafHeader < 0 && cafSheet.getLastRow() > 1) {
    alerts.push(['CAF SIN ENCABEZADOS', SH.R_CAF,
      `La hoja ${SH.R_CAF} tiene datos pero no se encontraron los encabezados ${CAF_REQ_.join(', ')}: no se leyó.`]);
  }

  // Universo de asignaturas válidas: códigos presentes en el UG307 del período
  // revisado o en el catálogo de algún plan de estudios (CONFIG_PLANES). Un curso
  // de un PE puede no tener inscritos todavía (ej. electivo de mención que se
  // dicta una vez al año) y sigue siendo una asignatura válida.
  const codigosValidos = new Set(ctx.ramos.rows.map(r => r.code));
  for (const cat of ctx.planCatalogs) for (const code of cat.codeToReq.keys()) codigosValidos.add(code);
  const catalogByRut = new Map();
  for (const r of ctx.ramos.rows) if (r.catalog && !catalogByRut.has(r.rut)) catalogByRut.set(r.rut, r.catalog);

  const hf = readHorarioFacultad_(ss, ctx.general, cfg);
  const horario = buildHorarioIndex_(ctx.nrcData, ctx, codigosValidos, cfg, hf);
  const sols = found ? readSolicitudes_(found.sheet, found.headerRow) : [];
  const fuentes = found ? [found.sheet.getName()] : [];
  let caf = null;
  if (cafHeader >= 0) {
    caf = readCafSolicitudes_(cafSheet, cafHeader, horario, ctx, sols);
    sols.push(...caf.sols);
    alerts.push(...caf.alerts);
    alerts.push(...asignarNrcReferenciaCaf_(sols, ctx, horario, cfg, catalogByRut, caf.stats));
    fuentes.push(SH.R_CAF);
  }
  const audit = auditarSolicitudes_(ctx, sols.filter(s => !s.excluirMotivo), catalogByRut);

  // Casos abiertos de la auditoría (inscripciones reales) por alumno
  const casosPorRut = new Map();
  for (const c of auditResult.cases) {
    if (!casosPorRut.has(c.rut)) casosPorRut.set(c.rut, []);
    casosPorRut.get(c.rut).push(`${c.issue} (${c.codigo} NRC ${c.nrc})`);
  }

  // NRC solicitados por cada alumno (para topes entre dos solicitudes)
  const solicitadosPorRut = new Map();
  for (const s of sols) {
    if (!solicitadosPorRut.has(s.rut)) solicitadosPorRut.set(s.rut, new Set());
    solicitadosPorRut.get(s.rut).add(s.nrc);
  }

  for (const s of sols) {
    s.solicitados = solicitadosPorRut.get(s.rut);
    s.carrera = ctx.carreraByRut.get(s.rut) || s.carreraSol;
    const plan = resolvePlan_(ctx.plans, s.carrera, s.catalogo || catalogByRut.get(s.rut));
    s.plan = plan ? plan.id : '(sin plan)';
    s.auditoria = audit.get(s.key) || { estado: '', detalle: '', nrcCorrecto: '', codEsperado: '' };
    s.casosAlumno = (casosPorRut.get(s.rut) || []).join('\n');
    validarSolicitud_(s, ctx, horario, codigosValidos, cfg);
    if (s.valida && !horario.nrc.has(s.nrc)) {
      alerts.push(['SOLICITUD NRC SIN UG201', s.nrc, `RUT ${s.rutRaw}: el NRC solicitado no está en el UG201 del período ${ctx.period}.`]);
    }
  }

  // Discrepancias de horario que afectan solicitudes (NRC pedido, efectivo o de la carga del alumno)
  const nrcRelevantes = new Set();
  for (const s of sols) {
    nrcRelevantes.add(s.nrc); if (s.nrcEfectivo) nrcRelevantes.add(s.nrcEfectivo);
    for (const n of (ctx.ramos.nrcsByRut.get(s.rut) || [])) nrcRelevantes.add(n);
  }
  let discAfectan = 0;
  for (const d of (horario.discrepancias || [])) {
    d.afecta = d.nrc && nrcRelevantes.has(d.nrc) ? 'SÍ' : (d.nrc ? 'NO' : '-');
    if (d.afecta === 'SÍ' && HORARIO_DISC_RELEVANTES_.has(d.tipo)) discAfectan++;
  }
  if (discAfectan) alerts.push(['HORARIO Y UG201 CON DIFERENCIAS', discAfectan,
    `${discAfectan} discrepancia(s) entre HORARIO y UG201 en NRC de solicitudes o de la carga de los solicitantes (se usó HORARIO). Ver hoja ${SH.OUT_HORARIO_DISC}.`]);

  // Visión global por alumno (todas sus solicitudes pendientes)
  const porRut = new Map();
  for (const s of sols) {
    if (!porRut.has(s.rut)) porRut.set(s.rut, []);
    porRut.get(s.rut).push(s);
  }
  for (const [rut, list] of porRut.entries()) {
    const pend = list.filter(x => normalizeHeaderToken_(x.estado) === 'PENDIENTE' && x.resultado !== SOL_RES_.EXCLUIDA && x.resultado !== SOL_RES_.RESUELTA);
    const conTope = pend.filter(x => x.criterios && x.criterios.topes.some(t => t.t.regulares.length));
    const valid = pend.filter(x => x.valida);
    const vistosA = new Set();
    let credVal = (ctx.ramos.creditosByRut && ctx.ramos.creditosByRut.get(rut)) || 0;
    for (const x of valid) {
      const k = horario.asigDeCodigo(x.codigo).clave;
      if (vistosA.has(k)) continue;
      vistosA.add(k);
      const c = x.criterios ? x.criterios.creditosNrc : NaN;
      if (!isNaN(c)) credVal += c;
    }
    const det = pend.map(x => `${x.nrc} ${x.codigo} [${x.categoria || 'sin categoría'}] → ${x.resultado}` +
      (x.criterios && x.criterios.tiposTope.length ? ` · tope ${x.criterios.tiposTope.join(', ')}` : '')).join('\n');
    for (const x of list) x.global = { nSol: pend.length, nTopes: conTope.length, nValidas: valid.length, credValidas: credVal, detalle: det };
  }


  // Un alumno con solicitudes válidas en varios NRC de la misma asignatura
  const porAsig = new Map();
  for (const s of sols) {
    if (!s.valida) continue;
    const k = `${s.rut}|${horario.asigDeCodigo(s.codigo).clave}`;
    if (!porAsig.has(k)) porAsig.set(k, new Set());
    porAsig.get(k).add(s.nrcEfectivo);
  }
  for (const s of sols) {
    if (!s.valida) continue;
    const otros = Array.from(porAsig.get(`${s.rut}|${horario.asigDeCodigo(s.codigo).clave}`)).filter(n => n !== s.nrcEfectivo);
    if (otros.length) {
      s.observaciones.push(`También solicita NRC ${otros.join(', ')} de la misma asignatura`);
      s.resultado = SOL_RES_.VALIDA_OBS;
    }
  }

  // Válidas por NRC (un alumno cuenta una vez por NRC)
  const validasPorNrc = new Map();
  for (const s of sols) {
    if (!s.valida) continue;
    if (!validasPorNrc.has(s.nrcEfectivo)) validasPorNrc.set(s.nrcEfectivo, new Set());
    validasPorNrc.get(s.nrcEfectivo).add(s.rut);
  }

  const topesResumen = analizarTopesSol_(sols, horario, cfg);

  const stats = {
    total: sols.length,
    pendientes: sols.filter(s => normalizeHeaderToken_(s.estado) === 'PENDIENTE').length,
    porResultado: new Map(),
    motivosNoValida: new Map(),
    validas: sols.filter(s => s.valida).length,
    validasEstudiantesNrc: Array.from(validasPorNrc.values()).reduce((a, x) => a + x.size, 0),
    validasPorCategoria: new Map(),
    porOrigen: new Map()
  };
  for (const s of sols) {
    incMap_(stats.porResultado, s.resultado);
    if (s.resultado === SOL_RES_.NO_VALIDA) for (const t of new Set(s.tags)) incMap_(stats.motivosNoValida, t);
    if (s.valida) incMap_(stats.validasPorCategoria, s.categoria || '(sin categoría)');
    const o = stats.porOrigen.get(s.origen) || { total: 0, validas: 0 };
    o.total++; if (s.valida) o.validas++;
    stats.porOrigen.set(s.origen, o);
  }

  return {
    disponible: true,
    hoja: fuentes.join(' + '),
    cafStats: caf ? caf.stats : null,
    cfg, horario, solicitudes: sols, validasPorNrc,
    porNrc: [], topesResumen, stats, alerts
  };
}

/** Par de tipos de reunión sin orden: "AYUD-CLAS" y "CLAS-AYUD" -> "AYUD-CLAS". */
function parTope_(a, b) { return [asText_(a), asText_(b)].sort().join('-'); }

function readSolicitudesConfig_(general) {
  const raw = general.raw || new Map();
  const get = (k, def) => (raw.has(k) && raw.get(k) !== '') ? raw.get(k) : def;
  const num = (k, def) => { const n = toNumberStrict_(get(k, '')); return isNaN(n) ? def : n; };
  return {
    umbralDemanda: num('SOL_UMBRAL_DEMANDA', 2),
    umbralTopes: num('SOL_UMBRAL_TOPES', 2),
    resueltaPorAsignatura: /^S/i.test(get('SOL_RESUELTA_POR_ASIGNATURA', 'NO')),
    tiposEvaluacion: new Set(splitList_(get('SOL_TIPOS_EVALUACION', 'EXAM,PRBA,EXON')).map(x => x.toUpperCase())),
    tiposIgnorados: new Set(splitList_(get('SOL_TIPOS_IGNORADOS', 'SOBR')).map(x => x.toUpperCase())),
    tiposTope: new Set(splitList_(get('SOL_TIPOS_TOPE', 'CLAS,AYUD,LABT')).map(x => x.toUpperCase())),
    topesPermitidos: new Set(asText_(get('SOL_TOPES_PERMITIDOS', 'AYUD-AYUD,CLAS-AYUD,LABT-AYUD,LABT-CLAS,LABT-LABT'))
      .split(/[,;|]+/).map(x => x.split('-').map(y => y.trim().toUpperCase())).filter(x => x.length === 2 && x[0] && x[1])
      .map(x => parTope_(x[0], x[1]))),
    topesPermitidosTxt: asText_(get('SOL_TOPES_PERMITIDOS', 'AYUD-AYUD,CLAS-AYUD,LABT-AYUD,LABT-CLAS,LABT-LABT')).split(/[,;|]+/).map(x => x.trim()).filter(Boolean).join(', '),
    maxCreditos: num('SOL_MAX_CREDITOS', 33),
    maxCreditosExceso: num('SOL_MAX_CREDITOS_EXCESO', 36),
    pgagMinTope: num('SOL_PGAG_MIN_TOPE', 5.3)
  };
}

/* ---- Hoja de solicitudes: se reconoce por encabezados ---- */
function findSolicitudesSheet_(ss) {
  const required = ['RUT', 'NRC', 'ERROR CATEGORIA', 'MOTIVO'];
  const headerRowOf = sh => {
    const lastRow = sh.getLastRow(), lastCol = sh.getLastColumn();
    if (lastRow < 2 || lastCol < 4) return -1;
    const top = sh.getRange(1, 1, Math.min(10, lastRow), Math.min(40, lastCol)).getValues();
    for (let i = 0; i < top.length; i++) {
      const set = new Set(top[i].map(normalizeHeaderToken_));
      if (required.every(k => set.has(k))) return i;
    }
    return -1;
  };

  // 1) Hoja con nombre estándar
  const std = ss.getSheetByName(SH.R_SOLICITUDES);
  if (std) {
    const hr = headerRowOf(std);
    if (hr >= 0) return { sheet: std, headerRow: hr, alerts: [] };
    if (std.getLastRow() > 1) {
      throw new Error(`"${SH.R_SOLICITUDES}": no se encontraron los encabezados ${required.join(', ')}.`);
    }
  }

  // 2) Cualquier otra hoja con los encabezados del export
  const skip = new Set(Object.values(SH));
  const hits = [];
  for (const sh of ss.getSheets()) {
    if (skip.has(sh.getName())) continue;
    const hr = headerRowOf(sh);
    if (hr >= 0) hits.push({ sheet: sh, headerRow: hr });
  }
  if (!hits.length) return null;

  const alerts = [];
  if (hits.length > 1) {
    // Se usa la que tenga el registro más reciente
    for (const h of hits) {
      const data = h.sheet.getDataRange().getValues();
      const hdr = data[h.headerRow].map(normalizeHeaderToken_);
      const c = hdr.indexOf('F.REGISTRO');
      h.ts = 0;
      if (c >= 0) for (const r of data.slice(h.headerRow + 1)) {
        const d = solToDate_(r[c]);
        if (d && d.getTime() > h.ts) h.ts = d.getTime();
      }
    }
    hits.sort((a, b) => b.ts - a.ts);
    alerts.push(['SOLICITUDES DUPLICADAS', hits[0].sheet.getName(),
      `Se usa "${hits[0].sheet.getName()}" (registro más reciente); se ignoran: ${hits.slice(1).map(x => `"${x.sheet.getName()}"`).join(', ')}.`]);
  }
  return { sheet: hits[0].sheet, headerRow: hits[0].headerRow, alerts };
}

function readSolicitudes_(sheet, headerRow) {
  const data = sheet.getDataRange().getValues();
  const hdr = data[headerRow].map(normalizeHeaderToken_);
  const col = name => hdr.indexOf(name);
  const g = (r, name) => { const c = col(name); return c < 0 ? '' : r[c]; };

  const out = [];
  data.slice(headerRow + 1).forEach((r, i) => {
    if (isRowEmpty_(r)) return;
    const nrc = cleanNrc_(g(r, 'NRC'));
    const rut = cleanRut_(g(r, 'RUT'));
    if (!nrc || !rut) return;
    out.push({
      key: `${rut}|${nrc}|${i}`,
      fila: headerRow + i + 2,
      rut, rutRaw: asText_(g(r, 'RUT')).trim(),
      nombre: `${asText_(g(r, 'NOMBRE')).trim()} ${asText_(g(r, 'APELLIDOS')).replace('/', ' ').trim()}`.trim(),
      carreraSol: asText_(g(r, 'CARRERA')).trim(),
      catalogo: cleanCatalog_(g(r, 'CATALOGO')),
      nrc,
      code: codeFromMateriaCurso_(g(r, 'MATERIA'), g(r, 'CURSO')),
      nombreCurso: asText_(g(r, 'NOMBRE DEL CURSO')).trim(),
      error: asText_(g(r, 'ERROR')).trim(),
      categoria: asText_(g(r, 'ERROR CATEGORIA')).trim(),
      motivo: asText_(g(r, 'MOTIVO')).trim(),
      estado: asText_(g(r, 'ESTADO')).trim(),
      origen: SH.R_SOLICITUDES, nrcInformado: '', notas: [], avisos: []
    });
  });
  return out;
}

/* =========================
   CAF (Comunicación Alumno Facultad) · v21.4
   Hoja CAF: el "Listado de Solicitudes" de Banner tal cual se descarga
   (Carrera, Categoría, RUT, Alumno, Curso, Estado, F.Registro, F.Respuesta,
   Solicitud, Respuesta, Adjunto, NRC, Nombre del curso, Error de Inscripción,
   Detalle). Puede traer una fila de título arriba del encabezado.

   Cada registro se convierte en una solicitud equivalente a las de
   SOLICITUDES ESPECIALES y se valida con el mismo motor. Como el alumno
   escribe a mano NRC, nombre y motivo, antes se depura contra el UG201:
     · NRC con texto o varios NRC ("7557; 7558", "7558 o 8310"): se leen
       todos; se mantiene un NRC por asignatura y el resto queda como
       alternativas (para no contar al alumno en varias secciones).
     · Código de curso en vez de NRC ("IOC4101", o "3104" que es ICC3104):
       si la asignatura tiene un solo NRC en el período se usa ese NRC
       (aviso); si tiene varios, la solicitud queda EXCLUIDA con la lista.
     · NRC que no existe en el UG201 o vacío ("no tengo", "000000"): EXCLUIDA.
     · NRC cuyo título en el UG201 no coincide con el nombre escrito: se
       valida el NRC informado, con aviso (VÁLIDA CON OBSERVACIONES) y los
       NRC que sí coinciden con el nombre.
     · NRC y nombre invertidos: se corrigen.
     · Duplicadas (mismo RUT y NRC en SOLICITUDES ESPECIALES o en otra fila
       CAF): EXCLUIDA. Dentro del CAF se conserva la pendiente más antigua
       (o, si ninguna está pendiente, la gestión más reciente).
     · Categoría (Error de Inscripción): "Otro" y "Error de Proyección" se
       reclasifican solo si el detalle lo dice explícitamente y sin negación
       (tope, exceso de créditos, sección cerrada / sin cupos). "No aparece
       ninguna sección" NO se asume sección cerrada.
     · NRC en conflicto (topes): si el detalle menciona un NRC del UG201
       distinto de los que pide el alumno, se usa como tope declarado.
     · Registros de otro período (Categoría "Toma de Ramos AAAA-SS" distinta
       al período revisado) se omiten.
   Para corregir un caso: editar el NRC en la hoja CAF y volver a ejecutar.
========================= */
const CAF_HEADERS_ = ['Carrera', 'Categoría', 'RUT', 'Alumno', 'Curso', 'Estado', 'F.Registro', 'F.Respuesta',
  'Solicitud', 'Respuesta', 'Adjunto', 'NRC', 'Nombre del curso', 'Error de Inscripción', 'Detalle'];
const CAF_REQ_ = ['RUT', 'NRC', 'NOMBRE DEL CURSO', 'ERROR DE INSCRIPCION', 'DETALLE'];
const CAF_SIM_OK_ = 0.6;      // nombre escrito vs título UG201: desde aquí "coincide"
const CAF_SIM_CODIGO_ = 0.75; // para leer un número como código de curso

function cafHeaderToken_(v) {
  return normalizeHeaderToken_(asText_(v).replace(/\u00AD/g, ''));
}

/** Fila del encabezado del CAF (0-based) o -1. */
function findCafHeaderRow_(sh) {
  const lastRow = sh.getLastRow(), lastCol = sh.getLastColumn();
  if (lastRow < 2 || lastCol < 5) return -1;
  const top = sh.getRange(1, 1, Math.min(10, lastRow), Math.min(40, lastCol)).getValues();
  for (let i = 0; i < top.length; i++) {
    const set = new Set(top[i].map(cafHeaderToken_));
    if (CAF_REQ_.every(k => set.has(k))) return i;
  }
  return -1;
}

/* ---- similitud de nombres de curso (tolerante a faltas de ortografía) ---- */
const CAF_STOP_ = new Set(['DE', 'LA', 'LAS', 'EL', 'LOS', 'Y', 'E', 'EN', 'DEL', 'OF', 'THE', 'A', 'I', 'II', '1', '2', 'HI', 'AND', 'PARA']);
function cafNorm_(s) {
  return normalizeTitle_(asText_(s).replace(/\(.*?\)/g, ' ').replace(/\b[A-Za-z]{3}\s?\d{4}\b/g, ' '));
}
function cafRatio_(a, b) {
  if (a === b) return 1;
  if (!a.length || !b.length) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return 1 - prev[b.length] / Math.max(a.length, b.length);
}
/* Dos palabras "coinciden" si tienen las mismas 3 primeras letras (las faltas de
   ortografía rara vez están al inicio; así MICROECONOMIA ≠ MACROECONOMIA) y se
   parecen en al menos 80%. */
function cafTokenIgual_(a, b) {
  if (a === b) return true;
  if (a.length < 4 || b.length < 4 || a.slice(0, 3) !== b.slice(0, 3)) return false;
  return cafRatio_(a, b) >= 0.8;
}
/** Similitud 0–1 entre el nombre escrito por el alumno y un título: promedio de la
 *  cobertura de palabras en ambos sentidos; o el texto completo sin espacios si
 *  el alumno juntó o separó palabras ("ProyectosIndustrailes"). */
function cafSim_(escrito, titulo) {
  const ta = cafNorm_(escrito).split(' ').filter(t => t && !CAF_STOP_.has(t));
  const tb = cafNorm_(titulo).split(' ').filter(t => t && !CAF_STOP_.has(t));
  if (!ta.length || !tb.length) return 0;
  const covA = ta.filter(t => tb.some(u => cafTokenIgual_(t, u))).length / ta.length;
  const covB = tb.filter(u => ta.some(t => cafTokenIgual_(t, u))).length / tb.length;
  const ja = ta.join(''), jb = tb.join('');
  const junto = ja.slice(0, 3) === jb.slice(0, 3) ? cafRatio_(ja, jb) : 0;
  return Math.max((covA + covB) / 2, junto >= 0.85 ? junto : 0);
}

/** Fecha/hora de registro como número (para ordenar). */
function cafTs_(v) {
  if (v instanceof Date) return v.getTime();
  const m = asText_(v).trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  return m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)).getTime() : 0;
}

/** Categoría efectiva: solo reclasifica 'Otro' / 'Error de Proyección' si el detalle es explícito. */
function cafCategoriaSugerida_(declarada, detalle) {
  const dec = normalizeHeaderToken_(declarada);
  if (dec !== 'OTRO' && dec !== 'ERROR DE PROYECCION') return '';
  const d = cafNorm_(detalle);
  const neg = /\b(SIN|NO|NI|NINGUN|NO TIENE|NO EXISTIRIAN|NO HAY)\b (\w+ ){0,2}TOPES?\b/;
  if (/\bTOP(A|AN|E|ES|ABA|ABAN)\b/.test(d) && !neg.test(d)) return 'Tope de Horario';
  if (/(EXCES\w* (DE )?(\d+ )?CREDITO|SOBRECARGA|PASAR\w* (EN )?\d+ CREDITO)/.test(d)) return 'Créditos máximos excedidos';
  if (/(CERRAD|SIN CUPOS?\b|NO (HABIA|HABIAN|HAY|QUEDA|QUEDABAN) CUPOS?)/.test(d)) return 'Sección cerrada';
  return '';
}

/** Período Banner (202710) desde "Toma de Ramos 2027-10"; '' si no se reconoce. */
function cafPeriodo_(categoria) {
  const m = asText_(categoria).match(/(\d{4})\s*-\s*(\d{2})/);
  return m ? m[1] + m[2] : '';
}

/**
 * Lee la hoja CAF y devuelve solicitudes con la misma forma que readSolicitudes_.
 * solsSE: solicitudes ya leídas de SOLICITUDES ESPECIALES (para duplicados).
 */
function readCafSolicitudes_(sheet, headerRow, horario, ctx, solsSE) {
  const data = sheet.getDataRange().getValues();
  const hdr = data[headerRow].map(cafHeaderToken_);
  const col = name => hdr.indexOf(name);
  const g = (r, name) => { const c = col(name); return c < 0 ? '' : r[c]; };
  const cCat = hdr.findIndex(h => h.indexOf('CATEGOR') === 0);

  // Títulos por código (UG201 del período + catálogos) y códigos por número de curso
  const titulosCodigo = new Map();
  const addTit = (cod, tit) => {
    if (!cod || !tit) return;
    if (!titulosCodigo.has(cod)) titulosCodigo.set(cod, new Set());
    titulosCodigo.get(cod).add(asText_(tit).trim());
  };
  for (const info of horario.nrc.values()) addTit(info.codigo, info.titulo);
  for (const cat of (ctx.planCatalogs || [])) for (const [cod, tit] of cat.codeToTitle.entries()) addTit(cod, tit);
  const codigosPorNumero = new Map();
  for (const cod of titulosCodigo.keys()) {
    const m = cod.match(/^[A-Z]{3}(\d{4})$/);
    if (!m) continue;
    if (!codigosPorNumero.has(m[1])) codigosPorNumero.set(m[1], []);
    codigosPorNumero.get(m[1]).push(cod);
  }
  const simCodigo = (nombre, cod) => {
    let best = 0;
    for (const t of (titulosCodigo.get(cod) || [])) best = Math.max(best, cafSim_(nombre, t));
    return best;
  };
  const simNrc = (nombre, info) => {
    let best = cafSim_(nombre, info.titulo);
    for (const c of horario.asigDeCodigo(info.codigo).codigos) best = Math.max(best, simCodigo(nombre, c));
    return best;
  };
  // NRC del período cuyo título coincide con el nombre escrito (sugerencias)
  const nrcsPorNombre = nombre => {
    if (!cafNorm_(nombre)) return [];
    const out = [];
    for (const info of horario.nrc.values()) {
      if (info.valido && simNrc(nombre, info) >= 0.8) out.push(info);
    }
    return out.sort((a, b) => a.codigo.localeCompare(b.codigo) || a.nrc.localeCompare(b.nrc));
  };
  const fmtNrcs = infos => infos.slice(0, 8).map(i => `${i.nrc} (${i.codigo} secc. ${i.secc || '-'})`).join(', ') +
    (infos.length > 8 ? ` y ${infos.length - 8} más` : '');
  const nrcsDeAsig = cod => horario.asigDeCodigo(cod).nrcs.map(n => horario.nrc.get(n)).filter(Boolean);

  const stats = { registros: 0, otroPeriodo: 0, solicitudes: 0, sinNrc: 0, duplicadas: 0, alternativas: 0,
    nombreNoCoincide: 0, nrcDeducido: 0, nrcReferencia: 0, invertidos: 0, reclasificadas: 0 };
  const candidatos = [];

  data.slice(headerRow + 1).forEach((r, i) => {
    if (isRowEmpty_(r)) return;
    const rut = cleanRut_(g(r, 'RUT'));
    if (!rut) return;
    stats.registros++;
    const fila = headerRow + i + 2;
    const per = cCat >= 0 ? cafPeriodo_(r[cCat]) : '';
    if (per && ctx.period && per !== ctx.period) { stats.otroPeriodo++; return; }

    let nrcRaw = asText_(g(r, 'NRC')).trim();
    if (nrcRaw.endsWith('.0')) nrcRaw = nrcRaw.slice(0, -2);
    let nombreCurso = asText_(g(r, 'NOMBRE DEL CURSO')).trim();
    const notas = [], avisos = [];
    if (!/\d/.test(nrcRaw) && /^\d{3,5}(\.0)?$/.test(nombreCurso)) {
      [nrcRaw, nombreCurso] = [nombreCurso.replace(/\.0$/, ''), nrcRaw];
      notas.push('NRC y nombre del curso venían invertidos (se corrigió)');
      stats.invertidos++;
    }

    const catDecl = asText_(g(r, 'ERROR DE INSCRIPCION')).trim();
    const detalle = asText_(g(r, 'DETALLE')).trim();
    const sug = cafCategoriaSugerida_(catDecl, detalle);
    if (sug) { notas.push(`Categoría declarada "${catDecl}" reclasificada a "${sug}" según el detalle`); stats.reclasificadas++; }

    const base = {
      origen: 'CAF', fila, rut, rutRaw: asText_(g(r, 'RUT')).trim(),
      nombre: asText_(g(r, 'ALUMNO')).replace('/', ' ').trim(),
      carreraSol: asText_(g(r, 'CARRERA')).trim(), catalogo: '',
      nombreCurso, error: '', categoria: sug || catDecl, catDeclarada: catDecl,
      motivo: detalle, estado: asText_(g(r, 'ESTADO')).trim(),
      ts: cafTs_(g(r, 'F.REGISTRO')), nrcInformado: nrcRaw
    };

    // Interpretación de cada token del campo NRC
    const tokens = nrcRaw.match(/[A-Za-z]{3}\s?\d{4}|\d+/g) || [];
    const aceptados = [];   // { nrc, info, avisos: [] }
    const problemas = [];
    const identificados = new Set();   // códigos de la asignatura que el alumno quiso pedir
    const porCodigo = (cod, origenTxt) => {
      identificados.add(cod);
      const infos = nrcsDeAsig(cod);
      if (infos.length === 1) {
        aceptados.push({ nrc: infos[0].nrc, info: infos[0], avisos: [`${origenTxt}; se usó el único NRC del período (${infos[0].nrc})`], deducido: true });
      } else if (!infos.length) {
        problemas.push(`${origenTxt}, que no tiene NRC en el período ${ctx.period}`);
      } else {
        problemas.push(`${origenTxt}, que tiene varios NRC: ${fmtNrcs(infos)}`);
      }
    };
    for (const t of tokens) {
      if (/^[A-Za-z]/.test(t)) {
        const cod = cleanCode_(t);
        porCodigo(cod, `Informa el código ${cod} en vez del NRC`);
        continue;
      }
      if (/^0+$/.test(t) || t.length < 3 || t.length > 5) { problemas.push(`NRC no válido ("${nrcRaw}")`); continue; }
      const info = horario.nrc.get(t);
      // ¿Es el número de un código de curso cuyo título coincide con el nombre escrito?
      const comoCodigo = (codigosPorNumero.get(t.padStart(4, '0')) || [])
        .filter(c => simCodigo(nombreCurso, c) >= CAF_SIM_CODIGO_);
      if (info) {
        const s = nombreCurso ? simNrc(nombreCurso, info) : 1;
        if (s >= CAF_SIM_OK_ || !comoCodigo.length) {
          const av = [];
          if (s < CAF_SIM_OK_) {
            const alt = nrcsPorNombre(nombreCurso).filter(x => x.nrc !== t);
            av.push(`El NRC ${t} es ${info.codigo} ${info.titulo}, pero el alumno escribió "${nombreCurso}"` +
              (alt.length ? `; NRC que coinciden con el nombre: ${fmtNrcs(alt)}` : '') + '. Verificar con el alumno');
          }
          aceptados.push({ nrc: t, info, avisos: av, noCoincide: s < CAF_SIM_OK_ });
          continue;
        }
      }
      if (comoCodigo.length) {
        comoCodigo.forEach(c => identificados.add(c));
        porCodigo(comoCodigo[0], `"${t}" corresponde al código ${comoCodigo.join('/')} y no a un NRC`);
        continue;
      }
      const alt = nrcsPorNombre(nombreCurso);
      problemas.push(`El NRC ${t} no existe en el UG201 del período ${ctx.period}` + (alt.length ? `; NRC que coinciden con el nombre: ${fmtNrcs(alt)}` : ''));
    }
    if (!tokens.length) {
      const alt = nrcsPorNombre(nombreCurso);
      problemas.push(`Sin NRC ("${nrcRaw}")` + (alt.length ? `; NRC que coinciden con el nombre: ${fmtNrcs(alt)}` : ''));
    }

    if (!aceptados.length) {
      // Sin NRC utilizable: si se reconoce la asignatura (por el código o por el
      // nombre escrito) se le asignará un NRC de referencia al validar
      // (asignarNrcReferenciaCaf_), según su PE y su horario.
      for (const info of nrcsPorNombre(nombreCurso)) identificados.add(info.codigo);
      const cand = Object.assign({}, base, {
        nrc: nrcRaw || '(sin NRC)', code: '', notas, avisos, problemas,
        referencia: { codigos: Array.from(identificados) }
      });
      if (!identificados.size && !cafNorm_(nombreCurso)) {
        stats.sinNrc++;
        cand.excluirMotivo = `CAF sin NRC utilizable: ${problemas.join(' | ')}`;
      }
      candidatos.push(cand);
      return;
    }
    if (problemas.length) notas.push(...problemas);

    // Un NRC por asignatura dentro del mismo registro; el resto son alternativas
    const vistosAsig = new Map();
    for (const a of aceptados) {
      const clave = horario.asigDeCodigo(a.info.codigo).clave;
      if (vistosAsig.has(clave)) { vistosAsig.get(clave).alternativas.push(a.nrc); stats.alternativas++; continue; }
      a.alternativas = [];
      vistosAsig.set(clave, a);
    }
    const varios = vistosAsig.size > 1;
    for (const a of vistosAsig.values()) {
      const n = [...notas];
      if (a.alternativas.length) n.push(`Alternativas indicadas por el alumno: ${a.alternativas.join(', ')}`);
      if (varios) n.push(`El registro pide varias asignaturas (${nrcRaw}); se separó una solicitud por asignatura`);
      if (a.noCoincide) stats.nombreNoCoincide++;
      if (a.deducido) stats.nrcDeducido++;
      candidatos.push(Object.assign({}, base, {
        nrc: a.nrc, code: a.info.codigo, notas: n, avisos: avisos.concat(a.avisos), multi: tokens.length > 1
      }));
    }
  });

  // Duplicados: con SOLICITUDES ESPECIALES y dentro del CAF
  const seKey = new Map();
  for (const s of solsSE) if (!seKey.has(`${s.rut}|${s.nrc}`)) seKey.set(`${s.rut}|${s.nrc}`, s);
  const grupos = new Map();
  for (const c of candidatos) {
    if (c.excluirMotivo || c.referencia) continue;
    const k = `${c.rut}|${c.nrc}`;
    const se = seKey.get(k);
    if (se) {
      c.excluirMotivo = `Duplicada: el alumno ya pidió el NRC ${c.nrc} en ${SH.R_SOLICITUDES} (fila ${se.fila})`;
      stats.duplicadas++;
      continue;
    }
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(c);
  }
  for (const lst of grupos.values()) {
    if (lst.length < 2) continue;
    const pend = lst.filter(c => normalizeHeaderToken_(c.estado) === 'PENDIENTE').sort((a, b) => ((a.multi ? 1 : 0) - (b.multi ? 1 : 0)) || a.ts - b.ts);
    const resto = lst.filter(c => normalizeHeaderToken_(c.estado) !== 'PENDIENTE').sort((a, b) => ((a.multi ? 1 : 0) - (b.multi ? 1 : 0)) || b.ts - a.ts);
    const orden = pend.concat(resto);
    const keep = orden[0];
    for (const d of orden.slice(1)) {
      d.excluirMotivo = `Duplicada: misma solicitud (RUT y NRC) que la fila ${keep.fila} del CAF`;
      keep.notas.push(`Repetida en la fila ${d.fila} del CAF (${d.estado})`);
      stats.duplicadas++;
    }
  }

  // Alternativas sobrantes: un registro con varios NRC cuya asignatura el alumno ya pide en otra fila
  const asigPedidas = new Map();   // rut -> Map(clave -> fila)
  const claveDe = c => c.code ? horario.asigDeCodigo(c.code).clave : '';
  for (const c of solsSE.concat(candidatos)) {
    if (c.excluirMotivo || c.multi) continue;
    const cod = c.code || (horario.nrc.get(c.nrc) || {}).codigo || '';
    if (!cod) continue;
    if (!asigPedidas.has(c.rut)) asigPedidas.set(c.rut, new Map());
    asigPedidas.get(c.rut).set(horario.asigDeCodigo(cod).clave, `${c.origen === 'CAF' ? 'CAF' : SH.R_SOLICITUDES} fila ${c.fila}`);
  }
  for (const c of candidatos) {
    if (c.excluirMotivo || !c.multi) continue;
    const donde = (asigPedidas.get(c.rut) || new Map()).get(claveDe(c));
    if (donde) {
      c.excluirMotivo = `Alternativa: el alumno ya pide esta asignatura en ${donde}`;
      stats.alternativas++;
    }
  }

  // ERROR (NRC en conflicto declarado) para solicitudes de tope
  const pedidosPorRut = new Map();
  for (const c of solsSE.concat(candidatos)) {
    if (!pedidosPorRut.has(c.rut)) pedidosPorRut.set(c.rut, new Set());
    pedidosPorRut.get(c.rut).add(c.nrc);
  }
  for (const c of candidatos) {
    if (c.excluirMotivo || c.referencia || normalizeHeaderToken_(c.categoria).indexOf('TOPE') === -1) continue;
    const pedidos = pedidosPorRut.get(c.rut);
    const enDetalle = (c.motivo.match(/(?:^|\D)(\d{4,5})(?!\d)/g) || []).map(x => x.replace(/\D/g, ''));
    const conflicto = enDetalle.find(n => !pedidos.has(n) && horario.nrc.has(n) && !(+n >= 2020 && +n <= 2035));
    if (conflicto) c.error = `Tope de horario con NRC ${conflicto} (declarado por el alumno en CAF)`;
    else c.notas.push('Tope sin NRC en conflicto reconocible en el detalle: se busca en su carga inscrita');
  }

  const sols = candidatos.map((c, i) => Object.assign(c, { key: `CAF|${c.rut}|${c.nrc}|${i}` }));

  const alerts = [];
  if (stats.nombreNoCoincide) alerts.push(['CAF NRC Y NOMBRE NO COINCIDEN', stats.nombreNoCoincide,
    `${stats.nombreNoCoincide} solicitud(es) CAF cuyo NRC no corresponde al curso que escribió el alumno: se validó el NRC informado (VÁLIDA CON OBSERVACIONES como máximo). Ver OBSERVACIONES en ${SH.OUT_SOL_VALID}.`]);
  if (stats.otroPeriodo) alerts.push(['CAF DE OTRO PERIODO', stats.otroPeriodo,
    `${stats.otroPeriodo} registro(s) de la hoja ${SH.R_CAF} con una categoría de otro período: se omitieron.`]);
  return { sols, stats, alerts };
}


/**
 * CAF sin NRC utilizable pero con la asignatura reconocida: asigna un NRC de
 * referencia (placeholder) para no perder la demanda. Se elige:
 *   1. Códigos del PE del alumno (su catálogo según CONFIG_PLANES) que
 *      corresponden a la asignatura (mismo código o título equivalente); si su
 *      PE no la tiene, los códigos reconocidos (la auditoría dirá si no
 *      pertenece a su plan o si el código es de otro PE).
 *   2. Entre sus NRC: primero uno en que ya esté inscrito (queda RESUELTA);
 *      luego sin ningún tope con su carga; luego solo con topes permitidos;
 *      dentro de cada grupo, con cupos libres y más cupos primero.
 * La solicitud se valida después con todas las reglas, igual que las demás,
 * y queda como máximo VÁLIDA CON OBSERVACIONES (hay que confirmar la sección).
 */
function asignarNrcReferenciaCaf_(sols, ctx, horario, cfg, catalogByRut, stats) {
  const alerts = [];
  const clave = cod => horario.asigDeCodigo(cod).clave;
  const titulosDe = cod => {
    const out = new Set();
    for (const n of horario.asigDeCodigo(cod).nrcs) { const i = horario.nrc.get(n); if (i && i.titulo) out.add(i.titulo); }
    for (const cat of (ctx.planCatalogs || [])) if (cat.codeToTitle.has(cod)) out.add(cat.codeToTitle.get(cod));
    return Array.from(out);
  };
  const excluir = (s, txt) => { s.excluirMotivo = txt; stats.sinNrc++; };

  for (const s of sols) {
    if (!s.referencia || s.excluirMotivo) continue;
    const problemas = (s.problemas || []).join(' | ');

    // 1) Códigos de la asignatura según su PE
    const ident = new Set(s.referencia.codigos);
    const titulos = [];
    for (const c of ident) titulos.push(...titulosDe(c));
    if (s.nombreCurso) titulos.push(s.nombreCurso);
    const carrera = ctx.carreraByRut.get(s.rut) || s.carreraSol;
    const plan = resolvePlan_(ctx.plans, carrera, catalogByRut.get(s.rut));
    const cat = plan && ctx.catalogs ? ctx.catalogs.get(plan.hoja) : null;
    const codPlan = new Set();
    if (cat) {
      for (const [cod, tit] of cat.codeToTitle.entries()) {
        if (ident.has(cod) || titulos.some(t => cafSim_(t, tit) >= 0.8 && cafSim_(tit, t) >= 0.8)) codPlan.add(cod);
      }
    }
    const nrcsDe = cods => Array.from(horario.nrc.values()).filter(i => i.valido && cods.has(i.codigo));
    let cands = nrcsDe(codPlan);
    let fuente = cands.length ? `según su plan ${plan ? plan.id : ''}`.trim() : '';
    if (!cands.length) { cands = nrcsDe(ident); fuente = 'asignatura reconocida; no se encontró en su plan'; }
    if (!cands.length) {
      excluir(s, `CAF sin NRC utilizable: ${problemas}` +
        (ident.size ? ` | La asignatura (${Array.from(ident).join('/')}) no tiene NRC en el período ${ctx.period}` : ''));
      continue;
    }
    // Ambigüedad: el nombre calza con asignaturas distintas
    const porTitulo = new Map();
    for (const i of cands) porTitulo.set(normalizeTitle_(horario.asigDeCodigo(i.codigo).titulo || i.titulo), i.codigo);
    if (porTitulo.size > 1) {
      excluir(s, `CAF sin NRC utilizable: ${problemas} | El nombre "${s.nombreCurso}" calza con varias asignaturas: ` +
        Array.from(porTitulo.entries()).map(([t, c]) => `${c} ${t}`).join(', '));
      continue;
    }

    // Ya pide esta asignatura en otra solicitud: es la misma demanda
    const claveAsig = clave(cands[0].codigo);
    const otra = sols.find(o => o !== s && o.rut === s.rut && !o.excluirMotivo && !o.referencia && o.code && clave(o.code) === claveAsig) ||
      sols.find(o => o !== s && o.rut === s.rut && !o.excluirMotivo && o.nrcReferencia && clave(o.code) === claveAsig);
    if (otra) {
      s.excluirMotivo = `Duplicada: el alumno ya pide esta asignatura en NRC ${otra.nrc} (${otra.origen === SH.R_CAF ? 'CAF' : SH.R_SOLICITUDES} fila ${otra.fila})`;
      stats.duplicadas++;
      continue;
    }

    // 2) Sección compatible con su horario
    const inscritos = ctx.ramos.nrcsByRut.get(s.rut) || new Set();
    const mismaAsig = new Set(horario.asigDeCodigo(cands[0].codigo).nrcs.concat(cands.map(i => i.nrc)));
    const carga = Array.from(inscritos).filter(n => !mismaAsig.has(n));
    const evalua = i => {
      if (inscritos.has(i.nrc)) return { nivel: -1, txt: 'porque ya está inscrito en esa sección' };
      if (!i.sesiones || !i.sesiones.length) return { nivel: 1.5, txt: 'sin horario en UG201/HORARIO para verificar topes' };
      let reg = false, ev = false, noPerm = false, evEv = false;
      for (const n of carga) {
        const t = calcularTopeSol_(horario, i.nrc, n);
        if (t.regulares.length) reg = true;
        if (t.evaluaciones.length) ev = true;
        if (t.regulares.some(r => !cfg.topesPermitidos.has(parTope_(r.tipoA, r.tipoB)))) noPerm = true;
        if (t.evaluaciones.some(r => cfg.tiposEvaluacion.has(r.tipoA) && cfg.tiposEvaluacion.has(r.tipoB))) evEv = true;
      }
      if (noPerm || evEv) return { nivel: 2, txt: 'ninguna sección es compatible con su horario (se usó la de menor conflicto)' };
      if (reg || ev) return { nivel: 1, txt: 'solo con topes de tipo permitido con su horario' };
      return { nivel: 0, txt: 'sin tope con su horario' };
    };
    const rank = cands.map(i => Object.assign({ info: i, libres: (i.cupos || 0) - (i.inscritos || 0) }, evalua(i)))
      .sort((a, b) => a.nivel - b.nivel || ((b.libres > 0) - (a.libres > 0)) || b.libres - a.libres || a.info.nrc.localeCompare(b.info.nrc));
    const best = rank[0];
    s.nrc = best.info.nrc;
    s.code = best.info.codigo;
    s.nrcReferencia = true;
    stats.nrcReferencia++;
    const cuposTxt = best.nivel === -1 ? '' : (best.libres > 0 ? `, con ${best.libres} cupo(s) libre(s)` : ', sin cupos libres');
    s.avisos.push(`NRC ${s.nrc} asignado como referencia (${fuente}): el alumno informó "${s.nrcInformado}" (${problemas}). ` +
      `Se eligió ${best.info.codigo} secc. ${best.info.secc || '-'} ${best.txt}${cuposTxt}` +
      (rank.length > 1 ? `; otras secciones: ${rank.slice(1).map(r => r.info.nrc).join(', ')}` : '') +
      '. Confirmar la sección con el alumno antes de autorizar');
  }

  stats.solicitudes = sols.filter(s => s.origen === SH.R_CAF && !s.excluirMotivo).length;
  if (stats.nrcReferencia) alerts.push(['CAF CON NRC DE REFERENCIA', stats.nrcReferencia,
    `${stats.nrcReferencia} solicitud(es) CAF sin NRC utilizable recibieron un NRC de referencia según su PE y su horario (cuentan como demanda; confirmar la sección con el alumno). Ver OBSERVACIONES en ${SH.OUT_SOL_VALID}.`]);
  if (stats.sinNrc) alerts.push(['CAF SIN NRC UTILIZABLE', stats.sinNrc,
    `${stats.sinNrc} registro(s) del CAF sin NRC ni asignatura reconocible (quedan EXCLUIDA con el detalle en ${SH.OUT_SOL_VALID}). Corregir el NRC en la hoja ${SH.R_CAF} y volver a ejecutar.`]);
  return alerts;
}

/* =========================
   VALIDACIÓN DE CADA SOLICITUD
========================= */
function esSolicitudTope_(s) {
  const cat = normalizeHeaderToken_(s.categoria), err = normalizeHeaderToken_(s.error);
  if (cat.includes('TOPE') || err.includes('TOPE')) return true;
  const sinCat = !cat || cat === '- SYSDEL' || cat === 'SYSDEL';
  return sinCat && /\btope/i.test(s.motivo);
}

function validarSolicitud_(s, ctx, horario, codigosValidos, cfg) {
  const inscritos = ctx.ramos.nrcsByRut.get(s.rut) || new Set();
  const info = horario.nrc.get(s.nrc);
  s.codigo = info ? info.codigo : s.code;
  s.titulo = (info && info.titulo) || s.nombreCurso;
  s.motivosNoValida = [];
  s.observaciones = [];
  s.tags = [];
  s.topesCarga = '';
  s.declarado = null;
  s.valida = false;

  const asig = horario.asigDeCodigo(s.codigo);
  const fijar = r => { s.resultado = r; };

  // NRC efectivo: donde se autorizaría (NRC correcto según su PE, si lo hay)
  const a = s.auditoria;
  const codigoIncorrectoFactible = CODIGO_INCORRECTO_FACTIBLE_.has(a.estado);
  const nrcCorr = codigoIncorrectoFactible && /^\d+$/.test(cleanNrc_(a.nrcCorrecto)) ? cleanNrc_(a.nrcCorrecto) : '';
  s.nrcEfectivo = nrcCorr || s.nrc;

  // 0) CAF: avisos de la depuración del NRC y registros sin NRC utilizable / duplicados
  if (s.avisos && s.avisos.length) s.observaciones.push(...s.avisos);
  if (s.excluirMotivo) {
    fijar(SOL_RES_.EXCLUIDA);
    s.observaciones.push(s.excluirMotivo);
    return;
  }

  // 1) Alcance: asignatura presente en UG307
  if (!codigosValidos.has(s.codigo)) {
    fijar(SOL_RES_.EXCLUIDA);
    s.observaciones.push(`Asignatura ${s.codigo} no está en UG307 ${ctx.period} ni en el catálogo de ningún plan de estudios`);
    return;
  }
  // 2) Ya inscrito
  if (inscritos.has(s.nrc) || inscritos.has(s.nrcEfectivo)) {
    fijar(SOL_RES_.RESUELTA);
    s.observaciones.push(`Ya inscrito en NRC ${inscritos.has(s.nrc) ? s.nrc : `${s.nrcEfectivo} (NRC correcto según su PE)`}`);
    return;
  }
  if (cfg.resueltaPorAsignatura) {
    const otro = asig.nrcs.find(n => n !== s.nrc && inscritos.has(n));
    if (otro) {
      fijar(SOL_RES_.RESUELTA);
      s.observaciones.push(`Inscrito en NRC ${otro} de la misma asignatura`);
      return;
    }
  }
  // 3) Solo las pendientes requieren acción
  if (normalizeHeaderToken_(s.estado) !== 'PENDIENTE') {
    fijar(SOL_RES_.GESTIONADA);
    s.observaciones.push(`Estado "${s.estado}"`);
    return;
  }

  // 4) Plan de estudios, requisitos, mención (motor de la auditoría)
  if (codigoIncorrectoFactible) {
    // Factible: se autoriza en el NRC correcto
    s.observaciones.push(`NRC incorrecto según su PE: su plan ${s.plan} usa ${a.codEsperado || '(código esperado)'}; ` +
      (nrcCorr ? `se autorizaría en NRC ${nrcCorr}` : 'no se identificó el NRC correcto en UG201 (revisar)'));
    if (a.estado === 'CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD') {
      s.observaciones.push(SOL_AUDIT_OBS_.CUMPLE_POR_FLEXIBILIDAD);
    } else if (a.estado === 'CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO') {
      s.observaciones.push(SOL_AUDIT_OBS_.REQUISITO_EN_VERANO);
    }
  } else if (a.estado && a.estado !== 'CUMPLE') {
    if (SOL_AUDIT_OBS_[a.estado]) {
      s.observaciones.push(SOL_AUDIT_OBS_[a.estado] + (a.detalle && a.estado !== 'CUMPLE_POR_FLEXIBILIDAD' ? `: ${a.detalle}` : ''));
    } else {
      const txt = SOL_AUDIT_TXT_[a.estado] || a.estado;
      let m = txt;
      if (a.estado.startsWith('CODIGO_PLAN_INCORRECTO')) {
        m += `: su plan ${s.plan} usa ${a.codEsperado || '(código esperado)'}` +
          (/^\d+$/.test(asText_(a.nrcCorrecto)) ? `, NRC correcto ${a.nrcCorrecto}` : '');
      } else if (a.detalle) {
        m += `: ${a.detalle}`;
      }
      s.motivosNoValida.push(m);
      s.tags.push(txt);
    }
  }

  // 5) Tope declarado (contexto para SOLICITUDES_TOPES; no decide el resultado)
  if (esSolicitudTope_(s)) {
    const mm = s.error.match(/NRC\s*(\d+)/i);
    const nrc2 = mm ? cleanNrc_(mm[1]) : '';
    if (nrc2) {
      const inf2 = horario.nrc.get(nrc2);
      s.declarado = { nrc: nrc2, info: inf2, t: calcularTopeSol_(horario, s.nrcEfectivo, nrc2), origen: 'Error del sistema', inscrito: inscritos.has(nrc2) };
      if (!inscritos.has(nrc2) && s.solicitados.has(nrc2)) {
        s.observaciones.push(`El NRC en conflicto ${nrc2} también lo pide en otra solicitud: se pueden aprobar ambas solo si el tope es de un tipo permitido`);
      }
    }
  }

  // 6) Criterios de excepción, con su toma de ramos real (UG307) y el NRC pedido
  const ev = evaluarCriteriosSol_(s, ctx, horario, inscritos, asig, info, cfg);
  s.criterios = ev;
  if (!s.declarado && ev.topes.length) {
    const t0 = ev.topes[0];
    s.declarado = { nrc: t0.nrc, info: t0.info, t: t0.t, origen: 'Carga inscrita (UG307)', inscrito: true };
  }

  if (!info) s.observaciones.push('NRC no encontrado en UG201');

  if (s.motivosNoValida.length) fijar(SOL_RES_.NO_VALIDA);
  else fijar(s.observaciones.length ? SOL_RES_.VALIDA_OBS : SOL_RES_.VALIDA);
  s.valida = s.resultado === SOL_RES_.VALIDA || s.resultado === SOL_RES_.VALIDA_OBS;
}

/**
 * Criterios para la evaluación de excepciones (toma de ramos), con la carga real:
 *  - Topes con la carga inscrita (solo SOL_TIPOS_TOPE y evaluaciones):
 *    combinación no permitida (ej. CLAS-CLAS) -> NO VÁLIDA; evaluaciones -> NO VÁLIDA;
 *    con tope permitido: sin reprobados en el semestre anterior y créditos <= máximo
 *    (o PGAG >= mínimo).
 *  - Créditos sobre el máximo: hasta el máximo de exceso y todo aprobado el último año.
 *  - NRC lleno: si hay otra sección del mismo código con cupos y sin tope con su
 *    carga, la solicitud no se acoge.
 * Agrega a s.motivosNoValida / s.tags / s.observaciones y devuelve el detalle.
 */
function evaluarCriteriosSol_(s, ctx, horario, inscritos, asig, info, cfg) {
  const out = { topes: [], tiposTope: [], creditosInscritos: 0, creditosNrc: NaN, creditosTotal: NaN, pgag: null,
    reprobAnterior: [], reprobAnio: [], alternativa: '', hayTopePermitido: false };
  const nope = (tag, txt) => { s.motivosNoValida.push(txt); s.tags.push(tag); };
  const sem = periodosAnteriores_(ctx.period);

  // --- Topes con la carga inscrita (otras asignaturas) ---
  const topes = topesConCarga_(s, inscritos, horario, asig, new Set());
  out.topes = topes;
  s.topesCarga = topes.map(x => `${x.nrc} ${x.info ? x.info.titulo : ''} [${etiquetaTopeSol_(x.t)}]`).join('\n');
  const noPermitidos = [], evals = [], evalMixtos = [], permitidos = [];
  for (const x of topes) {
    for (const r of x.t.regulares) {
      out.tiposTope.push(`${r.tipoA}-${r.tipoB}`);
      (cfg.topesPermitidos.has(parTope_(r.tipoA, r.tipoB)) ? permitidos : noPermitidos).push({ x, r });
    }
    // Entre evaluaciones (prueba/examen vs prueba/examen) -> no se acepta.
    // Evaluación vs clase/ayudantía/lab de otro curso -> se informa para revisar.
    for (const r of x.t.evaluaciones) (cfg.tiposEvaluacion.has(r.tipoA) && cfg.tiposEvaluacion.has(r.tipoB) ? evals : evalMixtos).push({ x, r });
  }
  out.tiposTope = unique_(out.tiposTope);
  const fmt = list => unique_(list.map(o => `NRC ${o.x.nrc} ${o.x.info ? o.x.info.titulo : ''} (${fmtSesionSol_(o.r)})`)).join(' | ');
  if (noPermitidos.length) nope('Tope no permitido (ej. CLAS-CLAS)',
    `Tope no permitido: ${fmt(noPermitidos)}. Solo se aceptan ${cfg.topesPermitidosTxt}.`);
  if (evals.length) nope('Tope de evaluaciones', `Tope de evaluaciones: ${fmt(evals)}.`);
  if (evalMixtos.length) s.observaciones.push(`Evaluación que coincide con clase/ayudantía/laboratorio de otro curso (revisar): ${fmt(evalMixtos)}.`);
  out.hayTopePermitido = permitidos.length > 0;

  // --- Créditos, PGAG y reprobados ---
  out.creditosInscritos = (ctx.ramos.creditosByRut && ctx.ramos.creditosByRut.get(s.rut)) || 0;
  const infE = horario.nrc.get(s.nrcEfectivo) || info;
  out.creditosNrc = infE && infE.creditos !== undefined ? infE.creditos : NaN;
  out.creditosTotal = isNaN(out.creditosNrc) ? NaN : out.creditosInscritos + out.creditosNrc;
  out.pgag = ctx.pgagByRut && ctx.pgagByRut.has(s.rut) ? ctx.pgagByRut.get(s.rut) : null;
  const reps = ctx.reprobadosByRut ? (ctx.reprobadosByRut.get(s.rut) || []) : [];
  out.reprobAnterior = reps.filter(r => r.per === sem.anterior);
  out.reprobAnio = reps.filter(r => sem.anio.indexOf(r.per) !== -1);
  const fmtRep = list => list.map(r => `${r.code} (${r.per}, ${r.nota})`).join(', ');
  const sobreMax = !isNaN(out.creditosTotal) && out.creditosTotal > cfg.maxCreditos;

  if (out.hayTopePermitido) {
    if (out.reprobAnterior.length) nope(`Tope: reprobó en ${sem.anterior}`, `Tope: reprobó asignaturas en ${sem.anterior}: ${fmtRep(out.reprobAnterior)}.`);
    else if (!ctx.hasCapp) s.observaciones.push(`Tope: sin RA307 no se pudo verificar reprobados de ${sem.anterior}`);
    if (sobreMax) {
      if (out.pgag === null) s.observaciones.push(`Tope con ${out.creditosTotal} créditos (> ${cfg.maxCreditos}): sin PGAG en UG305, revisar`);
      else if (out.pgag < cfg.pgagMinTope) nope(`Tope: excede ${cfg.maxCreditos} créditos sin PGAG >= ${cfg.pgagMinTope}`,
        `Tope: quedaría con ${out.creditosTotal} créditos (> ${cfg.maxCreditos}) y su PGAG es ${out.pgag.toFixed(2)} (< ${cfg.pgagMinTope}).`);
      else s.observaciones.push(`Tope con ${out.creditosTotal} créditos: se acepta por PGAG ${out.pgag.toFixed(2)} >= ${cfg.pgagMinTope}`);
    }
    // ¿Existe otra sección del curso pedido sin tope y con cupos? (criterios, III.1)
    const alt = seccionCompatible_(s, horario, inscritos, asig, infE);
    if (alt) s.observaciones.push(`Existe otra sección del curso sin tope y con cupos: NRC ${alt} (evaluar antes de autorizar el tope)`);
  }

  if (sobreMax) {
    if (out.creditosTotal > cfg.maxCreditosExceso) nope(`Excede ${cfg.maxCreditosExceso} créditos`,
      `Quedaría con ${out.creditosTotal} créditos: supera el máximo de ${cfg.maxCreditosExceso}.`);
    if (out.reprobAnio.length) nope('Exceso de créditos: reprobó en el último año',
      `Exceso de créditos (${out.creditosTotal}): reprobó asignaturas en el último año académico (${sem.anio.join(' y ')}): ${fmtRep(out.reprobAnio)}.`);
    else if (!ctx.hasCapp) s.observaciones.push('Exceso de créditos: sin RA307 no se pudo verificar reprobados del último año');
  }

  // --- NRC lleno: ¿otra sección compatible con cupos? ---
  if (infE && infE.cupos > 0 && infE.inscritos >= infE.cupos) {
    const alt = seccionCompatible_(s, horario, inscritos, asig, infE);
    if (alt) {
      out.alternativa = alt;
      nope('Sección cerrada: hay sección compatible con cupos',
        `NRC ${infE.nrc} lleno, pero la sección NRC ${alt} del mismo curso tiene cupos y no tiene tope con su carga: inscribirse ahí.`);
    }
  }
  if (isNaN(out.creditosTotal)) s.observaciones.push('Sin créditos del NRC en UG201: no se evaluó el máximo de créditos');
  return out;
}

/** Semestre anterior y último año académico (dos semestres regulares anteriores) de un período. */
function periodosAnteriores_(period) {
  const y = Number(asText_(period).slice(0, 4)), t = asText_(period).slice(4);
  const anterior = t === '10' ? `${y - 1}20` : `${y}10`;
  const previo = t === '10' ? `${y - 1}10` : `${y - 1}20`;
  return { anterior, anio: [previo, anterior] };
}

/**
 * Otra sección (mismo código que el NRC efectivo, fuera de su lista cruzada) con cupos
 * libres y sin tope regular con la carga inscrita del alumno. Devuelve el NRC o ''.
 */
function seccionCompatible_(s, horario, inscritos, asig, infE) {
  if (!infE) return '';
  const carga = Array.from(inscritos).filter(n => asig.nrcs.indexOf(n) === -1);
  const cands = asig.nrcs
    .map(n => horario.nrc.get(n))
    .filter(x => x && x.nrc !== infE.nrc && x.codigo === infE.codigo && (!infE.lc || x.lc !== infE.lc) && x.cupos - x.inscritos > 0)
    .sort((a, b) => (b.cupos - b.inscritos) - (a.cupos - a.inscritos));
  for (const x of cands) {
    if (!x.sesiones.length) continue;
    const choca = carga.some(n => calcularTopeSol_(horario, x.nrc, n).regulares.length > 0);
    if (!choca) return x.nrc;
  }
  return '';
}

/** Topes entre el NRC efectivo y los NRC inscritos del alumno (otras asignaturas). */
function topesConCarga_(s, inscritos, horario, asig, excluir) {
  const mismaAsig = new Set(asig.nrcs);
  const out = [];
  for (const n of inscritos) {
    if (n === s.nrc || n === s.nrcEfectivo || excluir.has(n) || mismaAsig.has(n)) continue;
    const t = calcularTopeSol_(horario, s.nrcEfectivo, n);
    if (t.regulares.length || t.evaluaciones.length) out.push({ nrc: n, info: horario.nrc.get(n), t });
  }
  return out;
}

/**
 * Ejecuta el motor de la auditoría (analyze_) sobre inscripciones hipotéticas:
 * cada NRC solicitado como si el alumno ya lo hubiera inscrito.
 */
function auditarSolicitudes_(ctx, sols, catalogByRut) {
  const rows = [];
  const codesByRut = new Map();
  const nrcsByRut = new Map();
  for (const [rut, set] of ctx.ramos.codesByRut.entries()) codesByRut.set(rut, new Set(set));
  for (const [rut, set] of ctx.ramos.nrcsByRut.entries()) nrcsByRut.set(rut, new Set(set));

  for (const s of sols) {
    if (!s.code) continue;
    const en = {
      rut: s.rut, code: s.code,
      catalog: s.catalogo || catalogByRut.get(s.rut) || '',
      title: s.nombreCurso, nrc: s.nrc
    };
    rows.push(en);
    if (!codesByRut.has(s.rut)) codesByRut.set(s.rut, new Set());
    codesByRut.get(s.rut).add(s.code);
    if (!nrcsByRut.has(s.rut)) nrcsByRut.set(s.rut, new Set());
    nrcsByRut.get(s.rut).add(s.nrc);
  }

  const hypCtx = Object.assign({}, ctx, {
    ramos: { rows, codesByRut, nrcsByRut },
    inputAlerts: []
  });
  const res = analyze_(hypCtx);

  const byId = new Map();
  for (const c of res.cases) byId.set(c.id, c);
  const noPlanById = new Map();
  for (const r of res.noPlan) noPlanById.set(caseId_(r.rut, r.nrc, r.codigo), r);

  const out = new Map();
  for (const s of sols) {
    if (!s.code) continue;
    const id = caseId_(s.rut, s.nrc, s.code);
    const c = byId.get(id);
    const np = noPlanById.get(id);
    let estado, detalle = '', nrcCorrecto = '', codEsperado = '';
    if (c) {
      estado = c.issue; detalle = c.detalle; nrcCorrecto = c.nrcCorrecto || ''; codEsperado = c.codEsperado || '';
    } else if (np) {
      estado = 'NO VALIDADO'; detalle = np.motivo;
    } else {
      const excl = exclusionCategory_(ctx.excl, s.code);
      estado = excl ? 'EXCLUIDO DE AUDITORIA' : 'CUMPLE';
      detalle = excl || '';
    }
    out.set(s.key, { estado, detalle, nrcCorrecto, codEsperado });
  }
  return out;
}

/* ---- Horario, cupos, listas cruzadas y asignaturas desde UG201 ----
   Usa la tabla canónica de normalizeNrc_ (columna HORARIO "CLAS LU 08:30-10:20;
   ..." más INICIO y FIN). Inscritos por NRC = alumnos del UG307. */
const SOL_DIA_ABBR_ = { LU: 'LUN', MA: 'MAR', MI: 'MIE', JU: 'JUE', VI: 'VIE', SA: 'SAB', DO: 'DOM' };

function buildHorarioIndex_(table, ctx, codigosValidos, cfg, hf) {
  const nrc = new Map();
  if (!table || table.length < 2) return { nrc, lcMiembros: new Map(), asigDeCodigo: c => ({ clave: c, codigos: [c], titulo: '', nrcs: [] }) };

  const h = headerIndex_(table[0]);
  const get = (r, name) => { const i = h.get(name); return i === undefined ? '' : r[i]; };

  // Inscritos por NRC según UG307 (un alumno cuenta una vez por NRC)
  const ins307 = new Map();
  const seen = new Set();
  for (const en of ctx.ramos.rows) {
    const k = `${en.rut}|${en.nrc}`;
    if (!en.nrc || seen.has(k)) continue;
    seen.add(k);
    incMap_(ins307, en.nrc);
  }

  for (let i = 1; i < table.length; i++) {
    const r = table[i];
    const n = cleanNrc_(get(r, 'NRC'));
    const codigo = cleanCode_(get(r, 'CODIGO'));
    if (!n || !codigo) continue;
    const per = cleanCatalog_(get(r, 'PERIODO'));
    if (ctx.period && per && per !== ctx.period) continue;

    let info = nrc.get(n);
    if (!info) {
      const cup = toNumberStrict_(get(r, 'CUPOS'));
      info = {
        nrc: n, codigo,
        secc: asText_(get(r, 'SECC.')).trim(),
        titulo: asText_(get(r, 'TITULO')).trim(),
        lc: asText_(get(r, 'LISTA CRUZADA')).trim(),
        cupos: isNaN(cup) ? 0 : cup,
        inscritos: ins307.get(n) || 0,
        creditos: toNumberStrict_(get(r, 'CREDITOS')),
        valido: codigosValidos.has(codigo),
        sesiones: []
      };
      nrc.set(n, info);
    } else if (!info.cupos) {
      const cup = toNumberStrict_(get(r, 'CUPOS'));
      if (!isNaN(cup)) info.cupos = cup;
    }
    const dIni = solToDate_(get(r, 'INICIO'));
    const dFin = solToDate_(get(r, 'FIN'));
    for (const slot of asText_(get(r, 'HORARIO')).split(';')) {
      const m = slot.trim().match(/^(\S+)\s+([A-Z]{2})\s+(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);
      if (!m) continue;
      const tipo = m[1].toUpperCase();
      if (cfg.tiposIgnorados.has(tipo)) continue;
      if (!cfg.tiposTope.has(tipo) && !cfg.tiposEvaluacion.has(tipo)) continue;   // tipos no contemplados en los criterios
      info.sesiones.push({
        tipo, dia: SOL_DIA_ABBR_[m[2]] || m[2],
        ini: +m[3] * 60 + +m[4], fin: +m[5] * 60 + +m[6],
        dIni, dFin, esEval: cfg.tiposEvaluacion.has(tipo)
      });
    }
  }

  // Horario de la Facultad (hoja HORARIO): manda sobre el UG201
  const ap = aplicarHorarioFacultad_(nrc, hf, ctx, codigosValidos);

  // Listas cruzadas (solo NRC de asignaturas presentes en UG307)
  const lcMiembros = new Map();
  for (const info of nrc.values()) {
    if (!info.lc || !info.valido) continue;
    if (!lcMiembros.has(info.lc)) lcMiembros.set(info.lc, []);
    lcMiembros.get(info.lc).push(info.nrc);
  }

  // Asignatura lógica: une códigos ligados por listas cruzadas (union-find)
  const parent = new Map();
  const find = x => {
    if (!parent.has(x)) parent.set(x, x);
    while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x); }
    return x;
  };
  const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent.set(rb, ra); };
  const validos = Array.from(nrc.values()).filter(x => x.valido);
  for (const x of validos) find(x.codigo);
  for (const miembros of lcMiembros.values()) {
    for (let i = 1; i < miembros.length; i++) union(nrc.get(miembros[0]).codigo, nrc.get(miembros[i]).codigo);
  }
  const grupos = new Map();
  for (const x of validos) {
    const root = find(x.codigo);
    if (!grupos.has(root)) grupos.set(root, { codigos: new Set(), titulos: new Map(), nrcs: [] });
    const g = grupos.get(root);
    g.codigos.add(x.codigo);
    incMap_(g.titulos, x.titulo);
    g.nrcs.push(x.nrc);
  }
  const porCodigo = new Map();
  for (const g of grupos.values()) {
    const codigos = Array.from(g.codigos).sort();
    const asig = { clave: codigos.join('/'), codigos, titulo: sortedEntries_(g.titulos)[0][0], nrcs: g.nrcs };
    for (const cod of codigos) porCodigo.set(cod, asig);
  }
  const asigDeCodigo = cod => porCodigo.get(cod) || { clave: cod, codigos: [cod], titulo: '', nrcs: [] };

  return { nrc, lcMiembros, asigDeCodigo, discrepancias: ap.disc, statsHorario: ap.stats, fuente: hf || { disponible: false } };
}

/* =========================
   SOLICITUDES POR NRC Y EFECTO EN LA OCUPACIÓN
   (se completa después de CUPOS CRITICOS POR NRC)
========================= */
function completarSolicitudesConCupos_(sol, cupos, ctx) {
  if (!sol || !sol.disponible) return;
  const umbral = ctx.general.umbralCupos;
  const cc = cuposCriticosPorNrc_(cupos);
  const porNrc = new Map();
  for (const s of sol.solicitudes) {
    if (s.resultado === SOL_RES_.EXCLUIDA) continue;
    const n = s.nrcEfectivo || s.nrc;
    if (!porNrc.has(n)) porNrc.set(n, []);
    porNrc.get(n).push(s);
  }

  const cat = s => {
    const c = normalizeHeaderToken_(s.categoria);
    if (c.includes('SECCION CERRADA')) return 'CERRADA';
    if (c.includes('CREDITO')) return 'CREDITOS';
    if (esSolicitudTope_(s)) return 'TOPE';
    return 'OTRA';
  };

  const rows = [];
  for (const [nrc, lista] of porNrc.entries()) {
    const info = sol.horario.nrc.get(nrc);
    const asig = sol.horario.asigDeCodigo(info ? info.codigo : lista[0].codigo);
    const validas = lista.filter(s => s.valida);
    const ruts = new Set(validas.map(s => s.rut));
    const nVal = ruts.size;
    const porCat = { CERRADA: new Set(), CREDITOS: new Set(), TOPE: new Set(), OTRA: new Set() };
    for (const s of validas) porCat[cat(s)].add(s.rut);
    const redir = validas.filter(s => s.nrcEfectivo !== s.nrc);
    const redirTxt = redir.length
      ? `${new Set(redir.map(s => s.rut)).size} (desde NRC ${unique_(redir.map(s => s.nrc)).join(', ')})` : 0;
    const noVal = lista.filter(s => s.resultado === SOL_RES_.NO_VALIDA).length;
    const otras = lista.filter(s => !s.valida && s.resultado !== SOL_RES_.NO_VALIDA).length;
    const motivos = new Map();
    for (const s of lista) if (s.resultado === SOL_RES_.NO_VALIDA) for (const t of new Set(s.tags)) incMap_(motivos, t);

    const cupN = info ? info.cupos : '';
    const insN = info ? info.inscritos : '';
    const occ = (i, c) => c > 0 ? Math.round(i / c * 1000) / 1000 : (i > 0 ? 'SIN CUPOS' : 0);
    const k = cc.get(nrc);
    const proy = info ? (info.cupos > 0 ? (info.inscritos + nVal) / info.cupos : (info.inscritos + nVal > 0 ? Infinity : 0)) : 0;

    rows.push({
      alerta: nVal > 0 && proy >= umbral,
      fuerte: nVal >= sol.cfg.umbralDemanda && proy >= umbral,
      values: [
        nrc, info ? info.codigo : lista[0].codigo, asig.titulo || lista[0].titulo, info ? info.secc : '', info ? info.lc : '',
        lista.length, nVal, porCat.CERRADA.size, porCat.CREDITOS.size, porCat.TOPE.size, porCat.OTRA.size,
        redirTxt, noVal, otras,
        Array.from(motivos.entries()).map(([t, v]) => `${t}: ${v}`).join('\n'),
        cupN, insN, info ? occ(info.inscritos, info.cupos) : '',
        info ? occ(info.inscritos + nVal, info.cupos) : '',
        info ? Math.max(0, info.inscritos + nVal - info.cupos) : '',
        k ? k.diagnostico : (info && proy >= umbral ? 'CRÍTICO SOLO POR SOLICITUDES (ver CUPOS CRITICOS)' : 'NO CRÍTICO'),
        k ? k.ocupacionSol : '',
        k ? k.alternativa : '',
        validas.map(s => `${s.rutRaw} ${s.nombre} (${s.carrera}) [${s.categoria}]`).join('\n')
      ]
    });
  }
  rows.sort((a, b) => (b.values[19] || 0) - (a.values[19] || 0) || b.values[6] - a.values[6] || String(a.values[0]).localeCompare(String(b.values[0])));
  sol.porNrc = rows;
}

/** NRC -> columnas de CUPOS CRITICOS POR NRC (solo NRC informados ahí). */
function cuposCriticosPorNrc_(cupos) {
  const out = new Map();
  if (!cupos || !cupos.available) return out;
  const col = name => CUPOS_HEADERS.indexOf(name);
  const cNrc = col('NRC'), cDiag = col('DIAGNOSTICO');
  const cAlt = col('ALTERNATIVA SI EL CURSO COMPLETO ESTA CRITICO');
  const cOcc = col('OCUPACION CON SOLICITUDES VALIDAS');
  for (const r of cupos.rows) {
    out.set(cleanNrc_(r[cNrc]), {
      diagnostico: asText_(r[cDiag]),
      alternativa: cAlt >= 0 ? asText_(r[cAlt]) : '',
      ocupacionSol: cOcc >= 0 ? r[cOcc] : ''
    });
  }
  return out;
}

/* =========================
   TOPES SOLICITADOS POR PAR DE ASIGNATURAS
========================= */
function analizarTopesSol_(sols, horario, cfg) {
  const pares = new Map();
  for (const s of sols) {
    if (!s.declarado || s.resultado === SOL_RES_.EXCLUIDA || s.resultado === SOL_RES_.RESUELTA) continue;
    const d = s.declarado;
    if (d.info && !d.info.valido) continue;
    const infE = horario.nrc.get(s.nrcEfectivo);
    const a1 = horario.asigDeCodigo(infE ? infE.codigo : s.codigo);
    const a2 = horario.asigDeCodigo(d.info ? d.info.codigo : '');
    let A = a1, B = a2, nA = s.nrcEfectivo, nB = d.nrc, t = d.t;
    if (A.clave > B.clave) { A = a2; B = a1; nA = d.nrc; nB = s.nrcEfectivo; t = calcularTopeSol_(horario, nA, nB); }
    const key = `${A.clave}||${B.clave}`;
    if (!pares.has(key)) {
      pares.set(key, { A, B, n: 0, ruts: new Set(), validas: new Set(), noValidas: new Set(), nrcPares: new Map(), reg: new Set(), ev: new Set(), det: new Set(), carreras: new Map() });
    }
    const p = pares.get(key);
    p.n++;
    p.ruts.add(s.rut);
    if (s.valida) p.validas.add(s.rut);
    if (s.resultado === SOL_RES_.NO_VALIDA) p.noValidas.add(s.rut);
    incMap_(p.carreras, s.carrera);
    const np = `${nA} ↔ ${nB}`;
    incMap_(p.nrcPares, np);
    for (const x of t.regulares) { p.reg.add(`${x.tipoA}-${x.tipoB}`); p.det.add(`${np}: ${fmtSesionSol_(x)}`); }
    for (const x of t.evaluaciones) { p.ev.add(`${x.tipoA}-${x.tipoB}`); p.det.add(`${np}: ${fmtSesionSol_(x)}`); }
  }

  const rows = Array.from(pares.values()).map(p => {
    const reg = Array.from(p.reg), ev = Array.from(p.ev);
    const tipo = reg.length ? reg.join(', ') : (ev.length ? 'Solo evaluaciones' : 'Sin tope en horario actual UG201 (¿ya corregido?)');
    const nVal = p.validas.size;
    return {
      alerta: nVal >= cfg.umbralTopes, fuerte: nVal >= cfg.umbralTopes * 2,
      values: [
        p.A.clave, p.A.titulo, p.B.clave, p.B.titulo,
        p.n, p.ruts.size, nVal, p.noValidas.size,
        tipo, ev.join(', '), Array.from(p.det).join('\n'),
        Array.from(p.nrcPares.entries()).map(([k, v]) => `${k} (${v})`).join('\n'),
        Array.from(p.carreras.entries()).map(([k, v]) => `${k}: ${v}`).join(', ')
      ]
    };
  });
  rows.sort((a, b) => b.values[6] - a.values[6] || b.values[5] - a.values[5]);
  return rows;
}

/**
 * Topes entre dos NRC (reglas del repo REVISION-TOPES-HORARIO):
 *  - Cursos homologables (misma materia y título, distinto número) no tienen tope.
 *  - Clase/clase: mismo día, horas y periodos INICIO-FIN que se cruzan.
 *  - Evaluación/evaluación: misma fecha y horas que se cruzan.
 *  - Evaluación/clase de otro curso: solo si la evaluación está fuera del horario
 *    regular de su propio curso (si está dentro, ya aparece como clase/clase).
 */
function calcularTopeSol_(horario, nrcA, nrcB) {
  const a = horario.nrc.get(nrcA), b = horario.nrc.get(nrcB);
  const out = { regulares: [], evaluaciones: [] };
  if (!a || !b) return out;
  if (cursosHomologables_(a, b)) return out;
  const vistos = new Set();
  for (const x of a.sesiones) {
    for (const y of b.sesiones) {
      if (x.dia !== y.dia) continue;
      if (!(x.ini < y.fin && y.ini < x.fin)) continue;
      if (x.dIni && x.dFin && y.dIni && y.dFin && !(x.dIni <= y.dFin && y.dIni <= x.dFin)) continue;
      if (x.esEval !== y.esEval && evalEnHorarioPropio_(x.esEval ? a : b, x.esEval ? x : y)) continue;
      const reg = !x.esEval && !y.esEval;
      const fecha = reg ? null : (x.esEval ? x.dIni : y.dIni);
      const k = [x.tipo, y.tipo, x.dia, x.ini, x.fin, y.ini, y.fin, fecha ? fecha.getTime() : ''].join('|');
      if (vistos.has(k)) continue;
      vistos.add(k);
      (reg ? out.regulares : out.evaluaciones).push({
        tipoA: x.tipo, tipoB: y.tipo, dia: x.dia,
        horaA: `${solFmtHora_(x.ini)}-${solFmtHora_(x.fin)}`,
        horaB: `${solFmtHora_(y.ini)}-${solFmtHora_(y.fin)}`,
        fecha
      });
    }
  }
  return out;
}

/** Misma materia (letras del código) y mismo título, distinto número de curso. */
function cursosHomologables_(a, b) {
  if (!a || !b || a.codigo === b.codigo) return false;
  const mat = c => (asText_(c).match(/^[A-Z]+/) || [''])[0];
  const ta = normalizeTitle_(a.titulo), tb = normalizeTitle_(b.titulo);
  return !!mat(a.codigo) && mat(a.codigo) === mat(b.codigo) && !!ta && ta === tb;
}

/** ¿La evaluación cae sobre un bloque regular (CLAS/AYUD/LAB) de su propio NRC, vigente en su fecha? */
function evalEnHorarioPropio_(info, ev) {
  return info.sesiones.some(w => !w.esEval && w.dia === ev.dia && w.ini < ev.fin && ev.ini < w.fin &&
    (!ev.dIni || !w.dIni || !w.dFin || (ev.dIni >= w.dIni && ev.dIni <= w.dFin)));
}

function etiquetaTopeSol_(t) {
  const reg = unique_(t.regulares.map(x => `${x.tipoA}-${x.tipoB}`));
  if (reg.length) return reg.join(', ');
  const ev = unique_(t.evaluaciones.map(x => `${x.tipoA}-${x.tipoB}`));
  if (ev.length) return `Solo evaluaciones: ${ev.join(', ')}`;
  return 'Sin tope en horario actual UG201 (¿ya corregido?)';
}

function fmtSesionSol_(x) {
  const f = x.fecha ? ` ${Utilities.formatDate(x.fecha, Session.getScriptTimeZone(), 'dd/MM')}` : '';
  return `${x.tipoA} ${x.dia}${f} ${x.horaA} vs ${x.tipoB} ${x.horaB}`;
}

/* =========================
   ESCRITURA
========================= */
function writeSolicitudesOutputs_(ss, sol) {
  if (!sol || !sol.disponible) return;

  const orden = r => SOL_RES_ORDEN_.indexOf(r);
  const val = sol.solicitudes.slice()
    .sort((a, b) => orden(a.resultado) - orden(b.resultado) || a.codigo.localeCompare(b.codigo) || a.rut.localeCompare(b.rut))
    .map(s => ({
      resultado: s.resultado,
      values: [
        s.rutRaw, s.nombre, s.carrera, s.plan, s.catalogo, s.nrc, s.codigo, s.titulo, s.categoria, s.estado,
        s.resultado, s.motivosNoValida.join('\n'), s.observaciones.join('\n'),
        s.nrcEfectivo && s.nrcEfectivo !== s.nrc ? s.nrcEfectivo : (s.valida ? s.nrc : ''),
        s.declarado ? s.declarado.nrc : '',
        s.declarado ? (s.declarado.info ? s.declarado.info.titulo : '') : '',
        s.declarado ? etiquetaTopeSol_(s.declarado.t) : '',
        s.declarado ? s.declarado.t.regulares.concat(s.declarado.t.evaluaciones).map(fmtSesionSol_).join('\n') : '',
        s.topesCarga,
        s.auditoria.estado, s.auditoria.detalle, s.casosAlumno, s.motivo,
        s.criterios ? s.criterios.creditosInscritos : '',
        s.criterios && !isNaN(s.criterios.creditosTotal) ? s.criterios.creditosTotal : '',
        s.criterios && s.criterios.pgag !== null ? Math.round(s.criterios.pgag * 100) / 100 : '',
        s.criterios ? s.criterios.reprobAnterior.map(r => `${r.code} (${r.nota})`).join(', ') : '',
        s.criterios ? s.criterios.reprobAnio.map(r => `${r.code} (${r.per}, ${r.nota})`).join(', ') : '',
        s.criterios ? s.criterios.tiposTope.join(', ') : '',
        s.criterios ? s.criterios.alternativa : '',
        s.global ? s.global.nSol : '', s.global ? s.global.nTopes : '', s.global ? s.global.nValidas : '',
        s.global ? s.global.credValidas : '', s.global ? s.global.detalle : '',
        s.origen, s.fila, s.nrcInformado || '', (s.notas || []).join('\n')
      ]
    }));
  const shVal = writeSolTable_(ss, SH.OUT_SOL_VALID,
    ['RUT', 'NOMBRE', 'CARRERA', 'PLAN DEL ALUMNO', 'CATALOGO', 'NRC SOLICITADO', 'CODIGO', 'ASIGNATURA', 'CATEGORIA', 'ESTADO SOLICITUD',
      'RESULTADO', 'MOTIVOS NO VALIDA', 'OBSERVACIONES', 'NRC EFECTIVO (DONDE SE AUTORIZARIA)',
      'NRC EN CONFLICTO DECLARADO', 'ASIGNATURA EN CONFLICTO', 'TIPO DE TOPE DECLARADO (SOLICITADA-CONFLICTO)', 'DETALLE TOPE DECLARADO',
      'OTROS TOPES CON SU CARGA INSCRITA',
      'AUDITORIA NRC SOLICITADO', 'DETALLE AUDITORIA', 'CASOS ABIERTOS DEL ALUMNO (INSCRITOS)', 'MOTIVO DEL ALUMNO',
      'CREDITOS INSCRITOS', 'CREDITOS CON ESTA SOLICITUD', 'PGAG (UG305)', 'REPROBADOS SEMESTRE ANTERIOR', 'REPROBADOS ULTIMO AÑO ACADEMICO',
      'TIPOS DE TOPE CON SU CARGA', 'SECCION COMPATIBLE CON CUPOS (NRC)',
      'SOLICITUDES PENDIENTES DEL ALUMNO', 'TOPES PEDIDOS POR EL ALUMNO', 'SOLICITUDES VALIDAS DEL ALUMNO',
      'CREDITOS SI SE APRUEBAN TODAS SUS VALIDAS', 'DETALLE SOLICITUDES DEL ALUMNO',
      'ORIGEN', 'FILA ORIGEN', 'NRC INFORMADO (CAF)', 'NOTAS CAF'],
    val, { 2: 200, 8: 200, 11: 170, 12: 380, 13: 320, 16: 200, 17: 170, 18: 280, 19: 280, 21: 320, 22: 280, 23: 420, 27: 200, 28: 220, 29: 140, 34: 380, 35: 170, 37: 130, 38: 380 },
    [12, 13, 18, 19, 21, 22, 23, 27, 28, 34, 38]);
  const cRes = 11;
  val.forEach((r, i) => {
    const color = SOL_RES_COLOR_[r.resultado];
    if (color) shVal.getRange(i + 2, cRes).setBackground(color);
  });

  writeSolTable_(ss, SH.OUT_SOL_NRC,
    ['NRC EFECTIVO', 'CODIGO', 'TITULO', 'SECC.', 'LISTA CRUZADA',
      'SOLICITUDES', 'VALIDAS (ESTUDIANTES)', 'VALIDAS SECCION CERRADA', 'VALIDAS CREDITOS', 'VALIDAS TOPE', 'VALIDAS OTRAS',
      'VALIDAS REUBICADAS DESDE NRC INCORRECTO SEGUN PE', 'NO VALIDAS', 'RESUELTAS / GESTIONADAS', 'MOTIVOS NO VALIDAS',
      'CUPOS NRC', 'INSCRITOS NRC (UG307)', 'OCUPACION ACTUAL', 'OCUPACION CON SOLICITUDES VALIDAS', 'CUPOS FALTANTES',
      'DIAGNOSTICO CUPOS CRITICOS POR NRC', 'OCUPACION CURSO CON SOLICITUDES (CUPOS CRITICOS)', 'ALTERNATIVA (CUPOS CRITICOS)',
      'ESTUDIANTES CON SOLICITUD VALIDA'],
    sol.porNrc, { 3: 220, 12: 160, 15: 260, 21: 300, 22: 150, 23: 260, 24: 380 }, [12, 15, 21, 23, 24]);
  const shNrc = ss.getSheetByName(SH.OUT_SOL_NRC);
  if (sol.porNrc.length) {
    for (const c of [18, 19, 22]) shNrc.getRange(2, c, sol.porNrc.length, 1).setNumberFormat('0%');
  }
  paintSolAlerts_(shNrc, sol.porNrc);

  writeSolTable_(ss, SH.OUT_SOL_TOPES,
    ['ASIGNATURA A', 'TITULO A', 'ASIGNATURA B', 'TITULO B',
      'SOLICITUDES', 'ESTUDIANTES', 'ESTUDIANTES CON SOLICITUD VALIDA', 'ESTUDIANTES CON SOLICITUD NO VALIDA',
      'TIPO DE TOPE REGULAR (A-B)', 'TOPE EN EVALUACIONES (A-B)',
      'DETALLE DEL CONFLICTO (DIA Y HORARIO)', 'PARES DE NRC (SOLICITUDES)', 'CARRERAS'],
    sol.topesResumen, { 1: 140, 2: 200, 3: 140, 4: 200, 9: 160, 10: 160, 11: 420, 12: 170, 13: 140 }, [11, 12]);
  paintSolAlerts_(ss.getSheetByName(SH.OUT_SOL_TOPES), sol.topesResumen);
}

function writeSolTable_(ss, name, header, rows, widths, wrapCols) {
  const sh = writeTable_(ss, name, header, rows.map(r => r.values));
  // writeTable_ solo borra contenido: limpiar formatos de ejecuciones anteriores
  const maxR = Math.max(sh.getMaxRows() - 1, 1);
  sh.getRange(2, 1, maxR, header.length).setBackground(null).setWrap(false).setVerticalAlignment('top');
  sh.getRange(1, 1, 1, header.length).setWrap(true).setVerticalAlignment('middle');
  for (let c = 1; c <= header.length; c++) sh.setColumnWidth(c, widths[c] || 100);
  if (rows.length) for (const c of wrapCols) sh.getRange(2, c, rows.length, 1).setWrap(true);
  if (sh.getFilter()) sh.getFilter().remove();
  sh.getRange(1, 1, Math.max(rows.length + 1, 2), header.length).createFilter();
  return sh;
}

function paintSolAlerts_(sh, rows) {
  if (!sh) return;
  rows.forEach((r, i) => {
    if (!r.alerta) return;
    sh.getRange(i + 2, 1, 1, r.values.length).setBackground(r.fuerte ? SOL_COLOR_ALERTA_FUERTE_ : SOL_COLOR_ALERTA_);
  });
}

/** Sección para la hoja RESUMEN. Devuelve filas [col1, col2, ...]. */
function solicitudesResumenRows_(sol) {
  const rows = [['SOLICITUDES ESPECIALES']];
  if (!sol || !sol.disponible) {
    rows.push(['Hoja de solicitudes', '(no cargada: se omitió el análisis de solicitudes)']);
    return rows;
  }
  const s = sol.stats;
  rows.push(['Hoja usada', sol.hoja]);
  rows.push(['Solicitudes en el archivo', s.total]);
  for (const [o, v] of s.porOrigen.entries()) rows.push([`  Origen ${o}`, `${v.total} (${v.validas} válidas)`]);
  for (const r of SOL_RES_ORDEN_) rows.push([`  ${r}`, s.porResultado.get(r) || 0]);
  rows.push(['Solicitudes válidas (con y sin observaciones)', s.validas]);
  rows.push(['Cupos solicitados válidos (alumnos distintos por NRC)', s.validasEstudiantesNrc]);
  for (const [k, v] of sortedEntries_(s.validasPorCategoria)) rows.push([`  Válidas · ${k}`, v]);
  rows.push(['Motivos de NO VÁLIDA (una solicitud puede tener varios)']);
  for (const [k, v] of sortedEntries_(s.motivosNoValida)) rows.push([`  ${k}`, v]);
  rows.push(['NRC con solicitudes válidas', sol.porNrc.filter(r => r.values[6] > 0).length]);
  rows.push(['  · que quedan sobre el umbral de ocupación con ellas', sol.porNrc.filter(r => r.alerta).length]);
  rows.push([`Pares de asignaturas con tope (≥ ${sol.cfg.umbralTopes} estudiantes con solicitud válida)`,
    `${sol.topesResumen.filter(r => r.alerta).length} de ${sol.topesResumen.length}`]);
  const c = sol.cafStats;
  if (c) {
    rows.push(['CAF (Comunicación Alumno Facultad)']);
    rows.push(['  Registros leídos en la hoja CAF', c.registros]);
    if (c.otroPeriodo) rows.push(['  Omitidos por ser de otro período', c.otroPeriodo]);
    rows.push(['  Solicitudes validadas (tras separar y depurar)', c.solicitudes]);
    rows.push(['  Sin NRC utilizable con NRC de referencia asignado (según PE y horario)', c.nrcReferencia]);
    rows.push(['  Sin NRC ni asignatura reconocible (EXCLUIDA: corregir NRC en la hoja CAF)', c.sinNrc]);
    rows.push(['  Duplicadas (EXCLUIDA)', c.duplicadas]);
    rows.push(['  NRC alternativos descartados', c.alternativas]);
    rows.push(['  NRC que no coincide con el nombre escrito (con aviso)', c.nombreNoCoincide]);
    rows.push(['  NRC deducido desde un código de curso (con aviso)', c.nrcDeducido]);
    rows.push(['  Categoría reclasificada según el detalle', c.reclasificadas]);
    rows.push(['  NRC y nombre invertidos (corregidos)', c.invertidos]);
  }
  return rows;
}

/* =========================
   UTILIDADES DEL MÓDULO
========================= */
function solFmtHora_(min) {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

function solToDate_(v) {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  const s = asText_(v).trim();
  let m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  return null;
}

/* =========================
   HORARIO DE LA FACULTAD (v21)
   Hoja HORARIO (CONFIG_GENERAL > HOJA_HORARIO): horario oficial de la Facultad,
   con las evaluaciones (PRBA/EXAM) que no siempre están en el UG201.
   Si existe, MANDA sobre el UG201 para calcular topes (solicitudes especiales y
   compatibilidad de alternativas). Las diferencias se informan en la hoja
   DISCREPANCIAS HORARIO.
   Formato: fila de encabezado con NRC, LC, MATERIA, CURSO, SECC., TITULO, columnas
   de días (Lunes..Sábado) con "H:MM-H:MM", INICIO, FIN (dd/mm/aaaa) y TIPO DE
   REUNION. "LAB/TALLER" se lee como LABT. Filas con NRC no numérico (ej. "CREAR")
   se informan como secciones por crear.
========================= */
const HORARIO_TIPO_MAP_ = { 'LAB/TALLER': 'LABT', 'LAB': 'LABT', 'TALLER': 'LABT', 'LABORATORIO': 'LABT' };
const HORARIO_DIAS_ = { LUNES: 'LU', MARTES: 'MA', MIERCOLES: 'MI', JUEVES: 'JU', VIERNES: 'VI', SABADO: 'SA' };

function readHorarioFacultad_(ss, general, cfg) {
  const nombre = asText_(general.raw && general.raw.get('HOJA_HORARIO')).trim() || 'HORARIO';
  const out = { disponible: false, hoja: nombre, porNrc: new Map(), crear: new Map(), tiposOtros: new Map(), filas: 0 };
  const sh = ss.getSheetByName(nombre);
  if (!sh || sh.getLastRow() < 2) return out;
  const data = sh.getDataRange().getValues();
  let hr = -1;
  for (let i = 0; i < Math.min(40, data.length); i++) {
    const set = new Set(data[i].map(normalizeHeaderToken_));
    if (set.has('NRC') && set.has('TIPO DE REUNION')) { hr = i; break; }
  }
  if (hr < 0) return out;
  const hdr = data[hr].map(normalizeHeaderToken_);
  const c = n => hdr.indexOf(n);
  const dias = Object.keys(HORARIO_DIAS_).map(d => ({ col: c(d), ab: HORARIO_DIAS_[d] })).filter(x => x.col >= 0);
  const cNrc = c('NRC'), cTipo = c('TIPO DE REUNION'), cIni = c('INICIO'), cFin = c('FIN');
  const cMat = c('MATERIA'), cCur = c('CURSO'), cSec = c('SECC.'), cTit = c('TITULO'), cLc = c('LC');
  out.disponible = true;

  for (const r of data.slice(hr + 1)) {
    if (isRowEmpty_(r)) continue;
    const rawTipo = asText_(r[cTipo]).trim().toUpperCase();
    const tipo = HORARIO_TIPO_MAP_[rawTipo] || rawTipo;
    const codigo = codeFromMateriaCurso_(cMat >= 0 ? r[cMat] : '', cCur >= 0 ? r[cCur] : '');
    const nrcTxt = cleanNrc_(r[cNrc]);
    out.filas++;
    if (!/^\d+$/.test(nrcTxt)) {
      const k = `${codigo} secc. ${cSec >= 0 ? asText_(r[cSec]).replace(/\.0$/, '') : ''} (${nrcTxt || 'sin NRC'})`;
      out.crear.set(k, (out.crear.get(k) || 0) + 1);
      continue;
    }
    let e = out.porNrc.get(nrcTxt);
    if (!e) {
      e = { nrc: nrcTxt, codigo, titulo: cTit >= 0 ? asText_(r[cTit]).trim() : '', secc: cSec >= 0 ? asText_(r[cSec]).replace(/\.0$/, '').trim() : '',
        lc: cLc >= 0 ? asText_(r[cLc]).trim() : '', sesiones: [] };
      out.porNrc.set(nrcTxt, e);
    }
    if (cfg.tiposIgnorados.has(tipo)) continue;
    if (!cfg.tiposTope.has(tipo) && !cfg.tiposEvaluacion.has(tipo)) { incMap_(out.tiposOtros, rawTipo || '(vacío)'); continue; }
    const dIni = cIni >= 0 ? solToDate_(r[cIni]) : null;
    const dFin = cFin >= 0 ? solToDate_(r[cFin]) : null;
    for (const d of dias) {
      const m = asText_(r[d.col]).match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
      if (!m) continue;
      e.sesiones.push({ tipo, dia: SOL_DIA_ABBR_[d.ab], ini: +m[1] * 60 + +m[2], fin: +m[3] * 60 + +m[4],
        dIni, dFin, esEval: cfg.tiposEvaluacion.has(tipo) });
    }
  }
  return out;
}

/** Aplica el HORARIO sobre el índice del UG201 (manda HORARIO) y devuelve las discrepancias. */
function aplicarHorarioFacultad_(nrcMap, hf, ctx, codigosValidos) {
  const disc = [];
  const stats = { nrcHorario: 0, nrcPorLc: 0, nrcSoloUg201: 0, nrcFechasPorRegla: 0, nrcEvalSoloHorario: 0, evalSoloHorario: 0 };
  if (!hf || !hf.disponible) return { disc, stats };
  const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const fecha = d => d ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'dd/MM/yyyy') : '';
  const kReg = x => `${x.tipo}|${x.dia}|${x.ini}|${x.fin}`;
  const kEv = x => `${kReg(x)}|${fecha(x.dIni)}`;
  const txt = x => `${x.tipo} ${x.dia} ${hhmm(x.ini)}-${hhmm(x.fin)}` + (x.esEval ? ` ${fecha(x.dIni)}` : '');
  const add = (tipo, info, h, u, usa) => disc.push({ tipo, nrc: info.nrc, codigo: info.codigo, titulo: info.titulo, secc: info.secc,
    soloHorario: h, soloUg201: u, seUsa: usa, afecta: '' });
  const enAlcance = info => {
    const m = asText_(info.codigo).match(/^([A-Z]+)/);
    return m && ctx.general.prefijosIngenieria.has(m[1]) && !exclusionCategory_(ctx.excl, info.codigo);
  };

  // Lista cruzada: un NRC sin fila propia en HORARIO toma el horario de otro NRC de su LC que sí la tenga
  const porLc = new Map();
  for (const info of nrcMap.values()) if (info.lc && hf.porNrc.has(info.nrc)) porLc.set(info.lc, hf.porNrc.get(info.nrc));

  for (const info of nrcMap.values()) {
    let h = hf.porNrc.get(info.nrc), viaLc = false;
    if (!h && info.lc && porLc.has(info.lc)) { h = porLc.get(info.lc); viaLc = true; }
    if (!h) {
      if (enAlcance(info) && info.sesiones.length) {
        stats.nrcSoloUg201++;
        add('NRC sin HORARIO (se usa UG201)', info, '', info.sesiones.map(txt).join('\n'), 'UG201');
      }
      continue;
    }
    if (viaLc) stats.nrcPorLc++; else stats.nrcHorario++;
    const H = h.sesiones, U = info.sesiones;
    // Regulares: día y hora
    const hR = H.filter(x => !x.esEval), uR = U.filter(x => !x.esEval);
    const hk = new Set(hR.map(kReg)), uk = new Set(uR.map(kReg));
    const soloH = unique_(hR.filter(x => !uk.has(kReg(x))).map(txt)), soloU = unique_(uR.filter(x => !hk.has(kReg(x))).map(txt));
    if (soloH.length || soloU.length) add('Clase/ayudantía/laboratorio distinta (día u hora)', info, soloH.join('\n'), soloU.join('\n'), 'HORARIO');
    // Regulares: fechas de inicio y término. No es discrepancia: el HORARIO fija las
    // fechas por regla (PARAMETROS_HORARIO: CLASS_START, CLASS_START_PRIMER_SEMESTRE,
    // AYUD_START, CLASS_END, fines propios de ING1103/ING6103, CEG hasta el día antes
    // del EXAM, ING1400 solo la primera semana). Solo se cuenta.
    const fH = new Map(hR.map(x => [kReg(x), `${fecha(x.dIni)}-${fecha(x.dFin)}`]));
    if (uR.some(x => fH.has(kReg(x)) && fH.get(kReg(x)) !== `${fecha(x.dIni)}-${fecha(x.dFin)}`)) stats.nrcFechasPorRegla++;
    // Evaluaciones. Las PRBA/EXAM del HORARIO vienen del calendario del MAESTRO y en
    // general no están en el UG201: que estén solo en HORARIO no es discrepancia (se
    // cuentan). Sí lo es una evaluación del UG201 que no está en el HORARIO.
    const hE = H.filter(x => x.esEval), uE = U.filter(x => x.esEval);
    const hek = new Set(hE.map(kEv)), uek = new Set(uE.map(kEv));
    const nH = hE.filter(x => !uek.has(kEv(x))).length;
    if (nH) { stats.nrcEvalSoloHorario++; stats.evalSoloHorario += nH; }
    const eU = unique_(uE.filter(x => !hek.has(kEv(x))).map(txt));
    if (eU.length) add('Evaluación del UG201 que no está en el HORARIO (no se considera)', info, '', eU.join('\n'), 'HORARIO');
    info.sesiones = H.map(x => Object.assign({}, x));
    info.fuenteHorario = viaLc ? `HORARIO (por LC ${info.lc})` : 'HORARIO';
  }

  // NRC del HORARIO que no están en el UG201
  for (const h of hf.porNrc.values()) {
    if (nrcMap.has(h.nrc)) continue;
    nrcMap.set(h.nrc, { nrc: h.nrc, codigo: h.codigo, secc: h.secc, titulo: h.titulo, lc: h.lc, cupos: 0, inscritos: 0, creditos: NaN,
      valido: codigosValidos.has(h.codigo), sesiones: h.sesiones.map(x => Object.assign({}, x)), fuenteHorario: 'HORARIO' });
    add('NRC solo en HORARIO (no está en UG201)', h, h.sesiones.map(txt).join('\n'), '', 'HORARIO (sin cupos)');
  }
  for (const [k, n] of hf.crear.entries()) {
    disc.push({ tipo: 'Sección por crear en HORARIO (sin NRC)', nrc: '', codigo: k.split(' ')[0], titulo: '', secc: k, soloHorario: `${n} fila(s)`, soloUg201: '', seUsa: '-', afecta: '' });
  }
  for (const [t, n] of hf.tiposOtros.entries()) {
    disc.push({ tipo: 'Tipo de reunión no considerado (se ignora)', nrc: '', codigo: '', titulo: '', secc: '', soloHorario: `${t}: ${n} fila(s)`, soloUg201: '', seUsa: '-', afecta: '' });
  }
  return { disc, stats };
}

const HORARIO_DISC_HEADERS_ = ['TIPO DE DISCREPANCIA', 'AFECTA SOLICITUDES', 'NRC', 'CODIGO', 'TITULO', 'SECC.', 'SOLO EN HORARIO', 'SOLO EN UG201', 'SE USA'];
const HORARIO_DISC_ORDEN_ = ['Clase/ayudantía/laboratorio distinta (día u hora)', 'NRC solo en HORARIO (no está en UG201)',
  'NRC sin HORARIO (se usa UG201)', 'Evaluación del UG201 que no está en el HORARIO (no se considera)', 'Sección por crear en HORARIO (sin NRC)',
  'Tipo de reunión no considerado (se ignora)'];
/** Discrepancias que pueden cambiar un tope (se destacan y generan alerta si afectan solicitudes). */
const HORARIO_DISC_RELEVANTES_ = new Set(HORARIO_DISC_ORDEN_.slice(0, 4));

function writeDiscrepanciasHorario_(ss, sol) {
  const hor = sol && sol.horario;
  if (!hor || !hor.fuente || !hor.fuente.disponible) {
    writeTable_(ss, SH.OUT_HORARIO_DISC, HORARIO_DISC_HEADERS_, [['Sin hoja HORARIO: los topes se calculan con el UG201']]);
    return;
  }
  const ord = t => { const i = HORARIO_DISC_ORDEN_.indexOf(t); return i < 0 ? 99 : i; };
  const rows = hor.discrepancias.slice()
    .sort((a, b) => ord(a.tipo) - ord(b.tipo) || (a.afecta === 'SÍ' ? 0 : 1) - (b.afecta === 'SÍ' ? 0 : 1) || asText_(a.codigo).localeCompare(asText_(b.codigo)))
    .map(d => ({ values: [d.tipo, d.afecta, d.nrc, d.codigo, d.titulo, d.secc, d.soloHorario, d.soloUg201, d.seUsa], alerta: d.afecta === 'SÍ' && HORARIO_DISC_RELEVANTES_.has(d.tipo), fuerte: false }));
  const sh = writeSolTable_(ss, SH.OUT_HORARIO_DISC, HORARIO_DISC_HEADERS_, rows.length ? rows : [{ values: ['Sin discrepancias entre HORARIO y UG201'] }],
    { 1: 300, 2: 90, 5: 240, 7: 300, 8: 300, 9: 120 }, [1, 7, 8]);
  paintSolAlerts_(sh, rows);
}

function horarioResumenRows_(sol) {
  const hor = sol && sol.horario;
  const rows = [['HORARIO PARA TOPES (hoja DISCREPANCIAS HORARIO)']];
  if (!hor || !hor.fuente || !hor.fuente.disponible) { rows.push(['Fuente', 'UG201 (no hay hoja HORARIO)']); return rows; }
  const st = hor.statsHorario;
  rows.push(['Fuente', `Hoja "${hor.fuente.hoja}" (manda sobre el UG201): ${st.nrcHorario} NRC directo + ${st.nrcPorLc} por lista cruzada; ${st.nrcSoloUg201} NRC solo con UG201`]);
  const by = new Map(), byAf = new Map();
  for (const d of hor.discrepancias) { incMap_(by, d.tipo); if (d.afecta === 'SÍ') incMap_(byAf, d.tipo); }
  for (const t of HORARIO_DISC_ORDEN_) if (by.has(t)) rows.push([`  ${t}`, by.get(t), `${byAf.get(t) || 0} afectan solicitudes`]);
  rows.push(['No son discrepancias (reglas de creación del HORARIO)']);
  rows.push(['  NRC con fechas de inicio/término fijadas por PARAMETROS_HORARIO', st.nrcFechasPorRegla]);
  rows.push(['  Evaluaciones del calendario del MAESTRO que no están en el UG201', st.evalSoloHorario, `en ${st.nrcEvalSoloHorario} NRC`]);
  return rows;
}

/* =========================
   REPORTE DE CIERRE (v19)
   Archivo nuevo en Drive (Google Sheets, y opcionalmente .xlsx) con el plan de
   acción para el equipo al cerrar la toma de ramos: qué hacer con cada alumno,
   curso y solicitud, en orden, con columnas para Responsable / Estado / Fecha.

   Se arma con las hojas de salida de la última ejecución (ALUMNOS_SIN_REQUISITOS,
   ESTADO NRC/CURSOS TRAS AUDITORIA, SOLICITUDES_*, BAJAS INSCRIPCIONES NRC, ...)
   y con UG101 para nombre y correo.

   Generación:
     - Automática: al terminar ejecutarAuditoria, si hoy >= FECHA_CIERRE_TOMA_RAMOS
       y REPORTE_CIERRE_GENERADO está vacío. Se genera UNA vez (el equipo trabaja
       sobre ese archivo); el enlace queda en REPORTE_CIERRE_GENERADO y en RESUMEN.
       Para generarlo de nuevo, borrar REPORTE_CIERRE_GENERADO.
     - Manual: menú Auditoría > 3. Generar reporte de cierre (siempre crea un
       archivo nuevo con los resultados de la última ejecución y lo registra en
       REPORTE_CIERRE_GENERADO).
     - Actualización (v21.4): menú 4, o en cada ejecución si
       REPORTE_CIERRE_ACTUALIZAR = SI. Reescribe el mismo archivo con la última
       ejecución, conservando lo completado (rcFusionar_) y marcando los cambios.
========================= */
const RC_ = {
  LEE: '0 LÉEME', PLAN: '1 PLAN DE ACCIÓN', DES: '2 DESINSCRIBIR', MOV: '3 CAMBIAR NRC', FLX: '4 FLEXIBILIDAD',
  MEN: '5 MENCIÓN Y FUERA PE', CUP: '6 CUPOS', SOL: '7 SOLICITUDES', BAJ: '8 BAJA INSCRIPCIÓN', OTR: '9 OTROS'
};
const RC_ESTADOS_ = ['Pendiente', 'En curso', 'Hecho', 'No aplica'];
const RC_COLOR_ = { navy: '#1f3864', input: '#ffd966', inputCell: '#fff2cc', grey: '#f2f2f2', link: '#0563c1',
  hecho: '#c6efce', curso: '#ffeb9c', na: '#d9d9d9', green: '#e2efda', red: '#fce4d6', alarm: '#ff7c80' };
const RC_DES_ = new Set(['REQUISITOS_FALTANTES', 'REQUISITO_EN_VERANO', 'CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS', 'CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO']);
const RC_MOV_ = new Set(['CODIGO_PLAN_INCORRECTO', 'CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD']);
const RC_FLX_ = new Set(['CUMPLE_POR_FLEXIBILIDAD', 'CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD']);
const RC_MEN_ = { CURSO_DE_OTRA_MENCION: 'Curso de otra mención', ELECTIVO_NO_PERMITIDO: 'Electivo no permitido para su mención',
  CURSO_NO_PERTENECE_A_SU_PLAN: 'Curso no pertenece a su plan' };
const RC_MOTIVO_ = {
  REQUISITOS_FALTANTES: 'No cumple requisitos',
  REQUISITO_EN_VERANO: 'Requisito en curso en verano (se elimina igual)',
  CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS: 'Código de otro plan y no cumple requisitos del curso de su plan',
  CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO: 'Código de otro plan; requisito en curso en verano (se elimina igual)'
};

/** Menú: crea un reporte nuevo con los resultados de la última ejecución. */
function generarReporteCierre() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const general = readGeneralConfig_(ss);
  const res = generarReporteCierre_(ss, general);
  setGeneralParam_(ss, 'REPORTE_CIERRE_GENERADO', res.url);
  const msg = `Reporte creado: ${res.url}` + (res.xlsxUrl ? `\nCopia .xlsx: ${res.xlsxUrl}` : '') +
    '\n(Queda registrado en REPORTE_CIERRE_GENERADO: es el que actualiza el menú 4.)' +
    (res.avisos.length ? `\n\nAvisos:\n• ${res.avisos.join('\n• ')}` : '');
  try { SpreadsheetApp.getUi().alert('Reporte de cierre', msg, SpreadsheetApp.getUi().ButtonSet.OK); }
  catch (e) { ss.toast(msg, 'Reporte de cierre', 15); }
  return res;
}

/**
 * Menú 4: actualiza el reporte de REPORTE_CIERRE_GENERADO con la última ejecución
 * de la auditoría, en el mismo archivo. Conserva lo completado por el equipo
 * (columnas amarillas y la fecha de la hoja 1) y marca en "Cambios desde el corte"
 * los casos nuevos, reabiertos y los que ya no aparecen.
 */
function actualizarReporteCierre() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const general = readGeneralConfig_(ss);
  let msg;
  if (!general.reporteGenerado) {
    msg = 'No hay reporte que actualizar: REPORTE_CIERRE_GENERADO está vacío en CONFIG_GENERAL. ' +
      'Generar uno con el menú 3 o pegar ahí el enlace del reporte existente.';
  } else {
    const res = actualizarReporteCierre_(ss, general);
    msg = `Reporte actualizado: ${res.url}\n${res.resumen}` + (res.xlsxUrl ? `\nCopia .xlsx: ${res.xlsxUrl}` : '') +
      (res.avisos.length ? `\n\nAvisos:\n• ${res.avisos.join('\n• ')}` : '');
  }
  try { SpreadsheetApp.getUi().alert('Reporte de cierre', msg, SpreadsheetApp.getUi().ButtonSet.OK); }
  catch (e) { ss.toast(msg, 'Reporte de cierre', 15); }
}

function actualizarReporteCierre_(ss, general) {
  const m = asText_(general.reporteGenerado).match(/\/d\/([\w-]+)/);
  const id = m ? m[1] : asText_(general.reporteGenerado).trim();
  let rep;
  try { rep = SpreadsheetApp.openById(id); }
  catch (e) { throw new Error(`No se pudo abrir el reporte de REPORTE_CIERRE_GENERADO (${e.message}).`); }
  return generarReporteCierre_(ss, general, { existente: rep });
}

/** Llamado al final de ejecutarAuditoria. Devuelve una fila para RESUMEN o null. */
function reporteCierreAutomatico_(ss, ctx) {
  const g = ctx.general;
  if (!g.reporteCierre) return null;
  if (!g.fechaCierreDate) return ['Reporte de cierre', 'No se genera solo: completar FECHA_CIERRE_TOMA_RAMOS en CONFIG_GENERAL (o usar el menú 3).'];
  const cierre = dateKey_(g.fechaCierreDate);
  if (ctx.todayKey < cierre) return ['Reporte de cierre', `Se generará automáticamente desde el ${cierre} (FECHA_CIERRE_TOMA_RAMOS).`];
  if (g.reporteGenerado) {
    if (!g.reporteActualizar) return ['Reporte de cierre', `Ya generado: ${g.reporteGenerado} (menú 4 para actualizarlo; borrar REPORTE_CIERRE_GENERADO para generar otro).`];
    try {
      const res = actualizarReporteCierre_(ss, g);
      return ['Reporte de cierre', `Actualizado ahora: ${res.url} · ${res.resumen}` + (res.avisos.length ? ` · Avisos: ${res.avisos.join(' | ')}` : '')];
    } catch (e) {
      return ['Reporte de cierre', `ERROR al actualizar: ${e.message}. Reintentar con el menú 4.`];
    }
  }
  try {
    const res = generarReporteCierre_(ss, g);
    setGeneralParam_(ss, 'REPORTE_CIERRE_GENERADO', res.url);
    return ['Reporte de cierre', `Generado ahora: ${res.url}` + (res.xlsxUrl ? ` · .xlsx: ${res.xlsxUrl}` : '') +
      (res.avisos.length ? ` · Avisos: ${res.avisos.join(' | ')}` : '')];
  } catch (e) {
    return ['Reporte de cierre', `ERROR al generar: ${e.message}. Reintentar con el menú 3.`];
  }
}

function setGeneralParam_(ss, key, value) {
  const sh = mustGetSheet_(ss, SH.CFG_GENERAL);
  const data = sh.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (asText_(data[i][0]).trim().toUpperCase() === key) { sh.getRange(i + 1, 2).setValue(value); return; }
  }
  sh.appendRow([key, value, '']);
}

/* ---------- lectura de hojas de salida ---------- */
function rcRead_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const data = sh.getDataRange().getValues();
  const hdr = data[0].map(x => asText_(x).trim());
  return data.slice(1).filter(r => !isRowEmpty_(r)).map(r => {
    const o = {};
    hdr.forEach((h, j) => { if (h) o[h] = r[j]; });
    return o;
  });
}
const rcNum_ = v => { const n = toNumberStrict_(v); return isNaN(n) ? 0 : n; };
const rcNrc_ = v => cleanNrc_(v);
const rcTitle_ = s => asText_(s).toLowerCase().replace(/(^|[\s\-'])([a-záéíóúñü])/g, (m, a, b) => a + b.toUpperCase());
const rcSentence_ = s => { const t = asText_(s).toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
const rcDias_ = s => { const m = asText_(s).match(/PERSISTE \((\d+)/); return m ? `${m[1]} días` : rcTitle_(s); };

function rcPersonas_(ss) {
  const out = new Map();
  for (const name of REPORTS.UG101.names) {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) continue;
    const t = readReportTable_(sh, REPORTS.UG101.key);
    const g = colGetter_(t);
    for (const r of t.rows) {
      const rut = cleanRut_(g.get(r, 'RUT'));
      if (!rut) continue;
      out.set(rut, {
        nombre: rcTitle_(`${asText_(g.get(r, 'NOMBRE', 'NOMBRES')).trim()} ${asText_(g.get(r, 'PATERNO')).trim()} ${asText_(g.get(r, 'MATERNO')).trim()}`.trim()),
        mail: asText_(g.get(r, 'MAIL UANDES', 'CORREO UANDES', 'MAIL')).trim()
      });
    }
    break;
  }
  return out;
}

/* ---------- armado de los datos ---------- */
function rcDatos_(ss, general) {
  const avisos = [];
  const casos = rcRead_(ss, SH.OUT_MAIN);
  if (!casos.length) throw new Error(`"${SH.OUT_MAIN}" está vacía: ejecutar la auditoría antes de generar el reporte.`);
  const per = rcPersonas_(ss);
  if (!per.size) avisos.push('Sin UG101: el reporte no trae nombre ni correo de los alumnos.');
  const P = rut => per.get(cleanRut_(rut)) || { nombre: '', mail: '' };

  const estNrc = rcRead_(ss, SH.OUT_ESTADO_NRC).filter(r => /^\d+$/.test(rcNrc_(r['NRC'])));
  const estCur = rcRead_(ss, SH.OUT_ESTADO_CURSOS);
  const solVal = rcRead_(ss, SH.OUT_SOL_VALID);
  const solNrc = rcRead_(ss, SH.OUT_SOL_NRC);
  const bajas = rcRead_(ss, SH.OUT_BAJAS).filter(r => /^\d+$/.test(rcNrc_(r['NRC'])));

  // Cupos por NRC tras desinscribir, cambiar NRC y abrir lo de la tabla A
  const abrirB = new Map();
  for (const r of estNrc) { const n = rcNum_(r['B · CUPOS A ABRIR (eliminar primero)']); if (n > 0) abrirB.set(rcNrc_(r['NRC']), n); }
  const cupos = new Map(), ins = new Map();
  for (const r of solNrc) { const n = rcNrc_(r['NRC EFECTIVO']); cupos.set(n, rcNum_(r['CUPOS NRC'])); ins.set(n, rcNum_(r['INSCRITOS NRC (UG307)'])); }
  const delta = new Map();
  const add = (n, v) => { if (n) delta.set(n, (delta.get(n) || 0) + v); };
  const vistos = new Set();
  for (const c of casos) {
    const from = rcNrc_(c['NRC INSCRITO']), k = `${cleanRut_(c.RUT)}|${from}`;
    if (vistos.has(k)) continue;
    if (RC_DES_.has(c.ISSUE_TYPE)) { add(from, -1); vistos.add(k); }
    else if (RC_MOV_.has(c.ISSUE_TYPE) && /^\d+$/.test(rcNrc_(c['NRC CORRECTO']))) { add(from, -1); add(rcNrc_(c['NRC CORRECTO']), +1); vistos.add(k); }
  }
  const libres = n => Math.round((cupos.get(n) || 0) + (abrirB.get(n) || 0) - ((ins.get(n) || 0) + (delta.get(n) || 0)));

  /* 2 DESINSCRIBIR */
  const ordDes = { REQUISITOS_FALTANTES: 0, CODIGO_PLAN_INCORRECTO_Y_FALTAN_REQUISITOS: 1, REQUISITO_EN_VERANO: 2, CODIGO_PLAN_INCORRECTO_REQUISITO_EN_VERANO: 3 };
  const des = casos.filter(c => RC_DES_.has(c.ISSUE_TYPE))
    .sort((a, b) => ordDes[a.ISSUE_TYPE] - ordDes[b.ISSUE_TYPE] || asText_(a['CODIGO INSCRITO']).localeCompare(asText_(b['CODIGO INSCRITO'])) || asText_(a.RUT).localeCompare(asText_(b.RUT)))
    .map((c, i) => {
      const msg = asText_(c['MENSAJE PARA ESTUDIANTE']).trim();
      return [i + 1, asText_(c.RUT), P(c.RUT).nombre, P(c.RUT).mail, c.CARRERA, c['PLAN DEL ALUMNO'], rcNrc_(c['NRC INSCRITO']),
        c['CODIGO INSCRITO'], c['TITULO INSCRITO'], RC_MOTIVO_[c.ISSUE_TYPE], c['DETALLE INCUMPLIMIENTO FINAL'],
        c['REQUISITOS FALTANTES (CODIGOS)'], c['INFO VERANO'], rcDias_(c.SEGUIMIENTO), '', msg,
        '', 'Pendiente', msg ? 'No' : 'No aplica', '', ''];
    });

  /* 3 CAMBIAR NRC */
  const mov = casos.filter(c => RC_MOV_.has(c.ISSUE_TYPE))
    .sort((a, b) => asText_(a['CODIGO INSCRITO']).localeCompare(asText_(b['CODIGO INSCRITO'])) || rcNrc_(a['NRC INSCRITO']).localeCompare(rcNrc_(b['NRC INSCRITO'])) || asText_(a.RUT).localeCompare(asText_(b.RUT)))
    .map((c, i) => {
      const dest = rcNrc_(c['NRC CORRECTO']);
      return [i + 1, asText_(c.RUT), P(c.RUT).nombre, c.CARRERA, c['PLAN DEL ALUMNO'], c['TITULO INSCRITO'], c['CODIGO INSCRITO'],
        rcNrc_(c['NRC INSCRITO']), c.CODIGO_ESPERADO_PLAN, dest,
        abrirB.has(dest) ? `Abrir ${abrirB.get(dest)} cupo(s) antes (ver hoja 6, tabla A)` : 'Hay cupo tras desinscripciones',
        /FLEXIBILIDAD$/.test(c.ISSUE_TYPE) ? 'Autorización por flexibilidad (hoja 4)' : '',
        c['DETALLE INCUMPLIMIENTO FINAL'], '', 'Pendiente', '', ''];
    });

  /* 4 FLEXIBILIDAD */
  const flx = casos.filter(c => RC_FLX_.has(c.ISSUE_TYPE))
    .sort((a, b) => asText_(a['CODIGO INSCRITO']).localeCompare(asText_(b['CODIGO INSCRITO'])) || asText_(a.RUT).localeCompare(asText_(b.RUT)))
    .map((c, i) => [i + 1, asText_(c.RUT), P(c.RUT).nombre, P(c.RUT).mail, c.CARRERA, c['PLAN DEL ALUMNO'], c['TITULO INSCRITO'],
      c['CODIGO INSCRITO'], rcNrc_(c['NRC INSCRITO']), /^CODIGO/.test(c.ISSUE_TYPE) ? rcNrc_(c['NRC CORRECTO']) : '',
      c['DETALLE INCUMPLIMIENTO FINAL'], '', '', '', 'Pendiente', '', '']);

  /* 5 MENCIÓN Y FUERA DEL PLAN */
  const men = [];
  for (const c of casos.filter(c => RC_MEN_[c.ISSUE_TYPE])) {
    men.push([men.length + 1, RC_MEN_[c.ISSUE_TYPE], asText_(c.RUT), P(c.RUT).nombre, c.CARRERA, c['PLAN DEL ALUMNO'], c.MENCION,
      rcNrc_(c['NRC INSCRITO']), c['CODIGO INSCRITO'], c['TITULO INSCRITO'], c['DETALLE INCUMPLIMIENTO FINAL'], '', '', 'Pendiente', '']);
  }
  for (const r of rcRead_(ss, SH.OUT_NOPLAN)) {
    men.push([men.length + 1, 'Curso fuera de su plan de estudios', asText_(r.RUT), P(r.RUT).nombre, r.CARRERA, r['PLAN DEL ALUMNO'], '',
      rcNrc_(r.NRC), r['CODIGO INSCRITO'], r['TITULO INSCRITO'], r.MOTIVO, '', '', 'Pendiente', '']);
  }
  const otrosTipos = unique_(casos.map(c => c.ISSUE_TYPE).filter(t => !RC_DES_.has(t) && !RC_MOV_.has(t) && !RC_FLX_.has(t) && !RC_MEN_[t]));
  if (otrosTipos.length) avisos.push(`Tipos de caso no incluidos en el reporte: ${otrosTipos.join(', ')}`);

  /* 6 CUPOS · A */
  const cursoDe = new Map(estNrc.map(r => [rcNrc_(r['NRC']), asText_(r['CURSO (LC o NRC)'])]));
  const estadoB = new Map(estCur.map(r => [asText_(r['CURSO (LC o NRC)']), asText_(r['B · ESTADO'])]));
  const cupA = estNrc.filter(r => rcNum_(r['A · CUPOS A ABRIR (mover antes de eliminar)']) > 0 || rcNum_(r['B · CUPOS A ABRIR (eliminar primero)']) > 0)
    .sort((a, b) => rcNum_(b['B · CUPOS A ABRIR (eliminar primero)']) - rcNum_(a['B · CUPOS A ABRIR (eliminar primero)']))
    .map(r => {
      const b = rcNum_(r['B · CUPOS A ABRIR (eliminar primero)']);
      const eb = estadoB.get(cursoDe.get(rcNrc_(r['NRC']))) || '';
      const how = b === 0 ? 'No abrir: las desinscripciones liberan el espacio. Desinscribir antes de mover.'
        : (eb.indexOf('REBALANCEAR') !== -1 ? 'Rebalancear cupos entre los NRC de la lista cruzada (el total de la LC alcanza).' : `Abrir ${b} cupo(s) en el NRC.`);
      return [rcNrc_(r['NRC']), r.CODIGO, r.TITULO, r['LISTA CRUZADA'], rcNum_(r.CUPOS), rcNum_(r['INSCRITOS HOY']),
        rcNum_(r['ENTRAN POR CORRECCION']), rcNum_(r['SE DESINSCRIBEN POR REQUISITOS']), b,
        r['CAPACIDAD SALA DE MENOR CAPACIDAD'], how, '', b === 0 ? 'No aplica' : 'Pendiente', ''];
    });

  /* 6 CUPOS · B */
  const cupB = estCur.filter(r => rcNum_(r['CUPOS FALTANTES CON SOLICITUDES']) > 0).map(r => {
    const falt = rcNum_(r['CUPOS FALTANTES CON SOLICITUDES']);
    const ampliar = rcNum_(r['CUPOS QUE SE PODRIAN ABRIR SEGUN SALA']);
    const reub = rcNum_(r['SOLICITANTES REUBICABLES EN ALTERNATIVA COMPATIBLE']);
    const sala = asText_(r['SALA DE MENOR CAPACIDAD']), cap = asText_(r['CAPACIDAD SALA DE MENOR CAPACIDAD']);
    const alt = asText_(r['DETALLE ALTERNATIVA']).split('(hay')[0].trim();
    let acc;
    if (ampliar >= falt) acc = `Abrir ${falt} cupo(s) (sala ${sala} admite ${cap}).`;
    else if (reub > 0 && ampliar + reub >= falt) acc = `Reubicar ${Math.min(reub, falt - ampliar)} solicitante(s) en la alternativa compatible` + (ampliar > 0 ? ` y abrir ${ampliar} cupo(s) en la sala.` : '.');
    else {
      const resto = falt - ampliar - Math.min(reub, falt);
      acc = (ampliar > 0 ? `Abrir ${ampliar} cupo(s) (sala ${sala} admite ${cap}). ` : `Sala ${sala} llena (${cap}). `) +
        (reub > 0 ? `Reubicar ${Math.min(reub, falt)} en la alternativa compatible. ` : '') +
        `${resto} solicitante(s) sin solución: cambiar de sala, abrir otra sección o no aprobar.`;
    }
    return [asText_(r.NRC), r.CODIGOS, r.TITULO, rcNum_(r['CUPOS CURSO']), rcNum_(r['B · INSCRITOS TRAS CORREGIR + ELIMINAR']),
      rcNum_(r['SOLICITUDES VALIDAS (alumnos)']), falt, alt, sala, cap, ampliar, acc, '', '', 'Pendiente'];
  });

  /* 7 SOLICITUDES */
  const pend = solVal.filter(s => ['VÁLIDA', 'VÁLIDA CON OBSERVACIONES', 'NO VÁLIDA'].indexOf(asText_(s.RESULTADO)) !== -1);
  pend.forEach(s => { s._ne = rcNrc_(s['NRC EFECTIVO (DONDE SE AUTORIZARIA)']) || rcNrc_(s['NRC SOLICITADO']); s._val = s.RESULTADO !== 'NO VÁLIDA'; });
  const nval = new Map();
  for (const s of pend.filter(x => x._val)) { if (!nval.has(s._ne)) nval.set(s._ne, new Set()); nval.get(s._ne).add(cleanRut_(s.RUT)); }
  pend.forEach(s => {
    if (!s._val) { s._acc = 'Rechazar'; s._cupo = ''; s._o = 3; return; }
    const lib = libres(s._ne), req = nval.get(s._ne).size;
    s._cupo = `${Math.max(lib, 0)} cupos libres para ${req} solicitud(es) válida(s)`;
    if (lib >= req) { s._acc = `Aprobar en NRC ${s._ne}`; s._o = 0; }
    else if (lib > 0) { s._acc = `Priorizar: no alcanzan los cupos (NRC ${s._ne})`; s._o = 1; }
    else { s._acc = `Sin cupo: aprobar solo si se amplía (NRC ${s._ne}, ver hoja 6)`; s._o = 2; }
  });
  pend.sort((a, b) => a._o - b._o || asText_(a.CODIGO).localeCompare(asText_(b.CODIGO)) || a._ne.localeCompare(b._ne) || asText_(a.RUT).localeCompare(asText_(b.RUT)));
  const credTxt = s => { const a = asText_(s['CREDITOS INSCRITOS']), b = asText_(s['CREDITOS CON ESTA SOLICITUD']); return a || b ? `${a} → ${b}` : ''; };
  const sol = pend.map((s, i) => [i + 1, s._acc, asText_(s.RUT), rcTitle_(s.NOMBRE), s.CARRERA, asText_(s.CATEGORIA) + (asText_(s.ORIGEN) === SH.R_CAF ? ' · vía CAF' : ''), s.ASIGNATURA, s.CODIGO,
    rcNrc_(s['NRC SOLICITADO']), s._val ? s._ne : '', s._cupo, rcTitle_(s.RESULTADO).replace('Válida Con', 'Válida con').replace('No Válida', 'No válida'),
    s['MOTIVOS NO VALIDA'], s.OBSERVACIONES, credTxt(s), asText_(s['PGAG (UG305)']), asText_(s['TIPOS DE TOPE CON SU CARGA']),
    asText_(s['SOLICITUDES PENDIENTES DEL ALUMNO']) ? `${s['SOLICITUDES PENDIENTES DEL ALUMNO']} solicitudes · ${s['TOPES PEDIDOS POR EL ALUMNO']} con tope · ${s['SOLICITUDES VALIDAS DEL ALUMNO']} válidas` : '',
    s['DETALLE SOLICITUDES DEL ALUMNO'], s['MOTIVO DEL ALUMNO'], '', 'Pendiente', '', '']);

  /* 6 CUPOS · C */
  const altNrc = new Map(solNrc.map(r => [rcNrc_(r['NRC EFECTIVO']), asText_(r['ALTERNATIVA (CUPOS CRITICOS)'])]));
  const porNe = new Map();
  for (const s of pend.filter(x => x._val)) {
    if (!porNe.has(s._ne)) porNe.set(s._ne, { cod: s.CODIGO, tit: s.ASIGNATURA, ruts: new Set(), cats: new Map() });
    const e = porNe.get(s._ne); e.ruts.add(cleanRut_(s.RUT)); incMap_(e.cats, asText_(s.CATEGORIA));
  }
  const cupC = [];
  for (const [n, e] of porNe.entries()) {
    const lib = Math.max(0, libres(n)), falt = e.ruts.size - lib;
    if (falt <= 0) continue;
    let alt = altNrc.get(n) || '';
    alt = alt.indexOf('NO APLICA') === 0 ? 'La lista cruzada tiene cupos en otro NRC: rebalancear' : rcSentence_(alt);
    cupC.push([n, e.cod, e.tit, e.ruts.size, sortedEntries_(e.cats).map(([k, v]) => `${k}: ${v}`).join(', '), lib, falt, alt, '', '', 'Pendiente']);
  }
  cupC.sort((a, b) => b[6] - a[6] || asText_(a[1]).localeCompare(asText_(b[1])));

  /* 8 BAJA INSCRIPCIÓN (una fila por curso: LC o NRC) */
  const primer = new Set(splitList_(general.reportePrimerAno).map(x => cleanCode_(x)));
  const units = new Map();
  for (const r of bajas) {
    const lc = asText_(r['LISTA CRUZADA']);
    const key = lc.indexOf('NRC sin') === 0 ? `NRC ${rcNrc_(r.NRC)}` : `LC ${lc}`;
    if (!units.has(key)) units.set(key, { key, rows: [] });
    units.get(key).rows.push(r);
  }
  const ordB = { 'Única sección del curso': 0, 'Hay otra sección con cupos': 1, 'Primer año': 2, 'Sin cupos asignados': 3 };
  const baj = Array.from(units.values()).map(u => {
    const r0 = u.rows[0];
    const codes = unique_(u.rows.map(r => cleanCode_(r.CODIGO))).sort();
    const cup = rcNum_(r0['CUPOS CURSO (LC O NRC)']), insc = rcNum_(r0['INSCRITOS CURSO (LC O NRC)']);
    const caben = asText_(r0['ALUMNOS CABEN EN OTRAS SECCIONES']);
    let cat, acc;
    if (codes.every(c => primer.has(c))) { cat = 'Primer año'; acc = 'Sin acción: se completa con la inscripción de novatos.'; }
    else if (cup === 0) { cat = 'Sin cupos asignados'; acc = 'Sin acción: práctica, inglés o ramo de matrícula.'; }
    else if (caben === 'SI') { cat = 'Hay otra sección con cupos'; acc = 'Evaluar fusionar con otra sección del mismo curso.'; }
    else { cat = 'Única sección del curso'; acc = 'Decidir si se dicta con estos inscritos.'; }
    return [cat, u.key, u.rows.map(r => rcNrc_(r.NRC)).join(', '), codes.join(', '), unique_(u.rows.map(r => asText_(r.TITULO))).sort().join(' / '),
      cup, insc, rcNum_(r0['INSCRITOS CURSO CON SOLICITUDES VALIDAS']), caben === 'SI' ? asText_(r0['DETALLE OTRAS SECCIONES']) : '', acc,
      '', '', ordB[cat] >= 2 ? 'No aplica' : 'Pendiente'];
  }).sort((a, b) => ordB[a[0]] - ordB[b[0]] || a[6] - b[6] || a[3].localeCompare(b[3]));

  /* 9 OTROS */
  const capp = rcRead_(ss, SH.OUT_CAPP).map(r => [asText_(r.RUT), r.CARRERA, r['PLAN DEL ALUMNO'], rcNrc_(r.NRC), r['CODIGO INSCRITO'], r['TITULO INSCRITO'], r['REQUISITO ACREDITADO CON']]);
  const topes = rcRead_(ss, SH.OUT_SOL_TOPES).filter(r => rcNum_(r['ESTUDIANTES CON SOLICITUD VALIDA']) >= 4)
    .map(r => [r['ASIGNATURA A'], r['TITULO A'], r['ASIGNATURA B'], r['TITULO B'], rcNum_(r['ESTUDIANTES CON SOLICITUD VALIDA']), r['TIPO DE TOPE REGULAR (A-B)'], r.CARRERAS]);
  const resumen = (ss.getSheetByName(SH.OUT_RESUMEN) || { getDataRange: () => ({ getValues: () => [] }) }).getDataRange().getValues();
  const sinCum = resumen.filter(r => asText_(r[0]) === 'ALUMNO SIN CUMPLIMIENTO MALLA').map(r => cleanRut_(r[1]));
  const sct = Math.max(0, rcRead_(ss, SH.OUT_SCT).length);
  const excl = []; let inExcl = false;
  for (const r of resumen) {
    const a = asText_(r[0]);
    if (a.indexOf('INSCRIPCIONES EXCLUIDAS') === 0) { inExcl = true; continue; }
    if (inExcl) { if (!a) break; excl.push(`${a}: ${asText_(r[1])}`); }
  }
  const alertas = [];
  if (sinCum.length) alertas.push(['Alumnos sin cumplimiento de malla (RA311)', sinCum.length,
    'Sus requisitos se evalúan sin historial académico. Solicitar que se les genere el CAPP. RUT: ' + sinCum.join(', ')]);
  if (sct) alertas.push(['Alumnos con SCT corregido', sct,
    'El script descuenta cursos que cubren varias reglas del RA311. Revisar CONTROL_SCT antes de desinscribir casos que fallan solo por SCT.']);
  if (excl.length) alertas.push(['Inscripciones no auditadas (hoja EXCLUSIONES)', '', excl.join(' · ')]);
  const discH = rcRead_(ss, SH.OUT_HORARIO_DISC).filter(r => asText_(r['AFECTA SOLICITUDES']) === 'SÍ' && HORARIO_DISC_RELEVANTES_.has(asText_(r['TIPO DE DISCREPANCIA'])));
  if (discH.length) alertas.push(['Horario: diferencias entre HORARIO y UG201', discH.length,
    `Afectan NRC de solicitudes (se usó HORARIO para los topes). Avisar a programación académica. NRC: ${unique_(discH.map(r => rcNrc_(r.NRC))).join(', ')}. Detalle en la hoja ${SH.OUT_HORARIO_DISC} del archivo de auditoría.`]);
  const ctrl = resumen.filter(r => ['FECHA LIMITE VENCIDA', 'FECHA LIMITE SIN DEFINIR', 'UG101 SIN COLUMNA DE MENCION', 'MENCIONES NO RECONOCIDAS'].indexOf(asText_(r[0])) !== -1);
  for (const r of ctrl) alertas.push([asText_(r[0]), '', asText_(r[2])]);

  const k = {
    casos: casos.length, alumnos: unique_(casos.map(c => cleanRut_(c.RUT))).length,
    movSolo: mov.length - casos.filter(c => c.ISSUE_TYPE === 'CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD').length,
    flxMov: casos.filter(c => c.ISSUE_TYPE === 'CODIGO_PLAN_INCORRECTO_CUMPLE_POR_FLEXIBILIDAD').length,
    menCasos: casos.filter(c => RC_MEN_[c.ISSUE_TYPE]).length,
    solVal: pend.filter(s => s._val).length, solNo: pend.filter(s => !s._val).length,
    bajDec: baj.filter(b => ordB[b[0]] < 2).length, bajNA: baj.filter(b => ordB[b[0]] >= 2).length,
    abrirB: cupA.reduce((a, r) => a + r[8], 0), nrcAbrirB: cupA.filter(r => r[8] > 0).length,
    icc: cupC.length ? cupC[0] : null
  };
  const lee = (label) => { const r = resumen.find(x => asText_(x[0]) === label); return r ? r[1] : ''; };
  k.periodo = lee('Período revisado');
  k.inscripciones = lee('Inscripciones analizadas'); k.inscritos = lee('Alumnos inscritos'); k.criticos = lee('NRC críticos hoy');
  k.criticosResueltos = lee('Se resuelven al corregir códigos y requisitos');
  return { des, mov, flx, men, cupA, cupB, cupC, sol, baj, capp, topes, alertas, k, avisos };
}


/* ---------- actualización: conservar lo completado y marcar cambios ---------- */
const RC_ACT_ = 'Cambios desde el corte';
const RC_VER_ = 'Verificación en UG307';
const RC_FOTO_ = 'Inscripción al corte (no editar)';   // NRC del alumno cuando el caso entró al reporte
const RC_COLS_NUEVAS_ = new Set([RC_ACT_, RC_VER_, RC_FOTO_]);   // pueden faltar en reportes antiguos

/** Valores de todas las hojas del reporte existente (antes de limpiarlas). */
function rcLeerPrevio_(out) {
  const prev = {};
  for (const sh of out.getSheets()) {
    const lr = sh.getLastRow(), lc = sh.getLastColumn();
    prev[sh.getName()] = lr && lc ? sh.getRange(1, 1, lr, lc).getValues() : [];
  }
  return prev;
}

/** Filas (como objetos por encabezado) del bloque cuyo encabezado coincide con cols. */
function rcBloquePrevio_(data, cols) {
  if (!data || !data.length) return [];
  const base = cols.filter(c => !RC_COLS_NUEVAS_.has(c));
  for (let i = 0; i < data.length; i++) {
    const row = data[i].map(v => asText_(v).trim());
    if (!base.every((c, j) => row[j] === c)) continue;
    const hdr = row;
    const out = [];
    for (let r = i + 1; r < data.length; r++) {
      if (isRowEmpty_(data[r])) break;
      const o = {};
      hdr.forEach((h, j) => { if (h) o[h] = data[r][j]; });
      out.push(o);
    }
    return out;
  }
  return [];
}

/** Limpia una hoja del reporte para volver a escribirla (contenido, formato, reglas, filtros). */
function rcLimpiarHoja_(sh) {
  const f = sh.getFilter(); if (f) f.remove();
  sh.getBandings().forEach(b => b.remove());
  sh.clearConditionalFormatRules();
  const full = sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns());
  full.breakApart(); full.clearDataValidations();
  sh.clear();
  sh.setFrozenRows(0);
  sh.showColumns(1, sh.getMaxColumns());
  sh.setRowHeights(1, sh.getMaxRows(), 21);
}

/**
 * Fusiona las filas de la auditoría actual con las del reporte existente.
 *   o.key      columnas que identifican la fila
 *   o.inputs   columnas del equipo que se conservan
 *   o.estado   columna de estado; o.cerrados = estados que significan "resuelto"
 *   o.reabrir  { columna: valor } a reponer si un caso cerrado sigue apareciendo
 *   o.obs      columna donde anotar la reapertura
 *   o.num      columna de numeración correlativa
 * Sin previas (reporte nuevo) solo completa la columna de cambios vacía.
 */
function rcFusionar_(cols, filas, previas, o, fecha, tot) {
  const n = cols.length, iAct = cols.indexOf(RC_ACT_);
  const col = c => cols.indexOf(c);
  const kOf = x => o.key.map(c => cleanNrc_(x[c]) || asText_(x[c]).trim().toUpperCase()).join('|');
  const cerrado = est => (o.cerrados || []).indexOf(asText_(est).trim()) !== -1;
  const yaNo = act => /^(Ya no aparece|Resuelto)/.test(asText_(act));
  const pad = arr => { const r = arr.slice(0, n); while (r.length < n) r.push(''); return r; };
  if (!previas) return filas.map(pad);

  const prev = new Map();
  for (const p of previas) { const k = kOf(p); if (k.replace(/\|/g, '') && !prev.has(k)) prev.set(k, p); }
  const out = [], usados = new Set();
  for (const arr of filas) {
    const r = pad(arr);
    const x = {}; cols.forEach((c, j) => { x[c] = r[j]; });
    const k = kOf(x), p = prev.get(k);
    if (!p) { r[iAct] = `NUEVO (${fecha})`; tot.nuevos++; out.push(r); continue; }
    usados.add(k);
    for (const c of (o.inputs || [])) if (col(c) >= 0 && p[c] !== undefined && asText_(p[c]) !== '') r[col(c)] = p[c];
    if (col(RC_VER_) >= 0 && p[RC_VER_] !== undefined) r[col(RC_VER_)] = p[RC_VER_];   // última verificación
    let act = asText_(p[RC_ACT_]);
    const est = o.estado ? asText_(p[o.estado]).trim() : '';
    let reab = '', motivo = '';
    if (yaNo(act)) { reab = 'había dejado de aparecer'; motivo = 'volvió a aparecer en la auditoría'; }
    else if (o.estado && cerrado(est)) { reab = `estaba "${est}"`; motivo = `sigue en la auditoría aunque estaba "${est}"`; }
    if (reab) {
      tot.reabiertos++;
      if (o.reabrir) {
        act = `REABIERTO (${fecha}): ${motivo}`;
        for (const [c, v] of Object.entries(o.reabrir)) if (col(c) >= 0) r[col(c)] = v;
        if (o.obs && col(o.obs) >= 0) r[col(o.obs)] = [asText_(r[col(o.obs)]).trim(), `Reabierto ${fecha} (${reab})`].filter(Boolean).join(' | ');
      } else {
        act = `REVISAR (${fecha}): ${motivo}`;
      }
    }
    r[iAct] = act;
    out.push(r);
  }
  // Filas del reporte que ya no están en la auditoría: se conservan
  for (const [k, p] of prev.entries()) {
    if (usados.has(k)) continue;
    const r = cols.map(c => p[c] === undefined ? '' : p[c]);
    if (!yaNo(p[RC_ACT_])) {
      const est = o.estado ? asText_(p[o.estado]).trim() : '';
      r[iAct] = cerrado(est) ? `Resuelto (${fecha})` : `Ya no aparece en la auditoría (${fecha}): verificar y cerrar`;
      tot.yaNo++;
    }
    out.push(r);
  }
  if (o.num && col(o.num) >= 0) out.forEach((r, i) => { r[col(o.num)] = i + 1; });
  return out;
}


/** Inscripciones actuales del período (UG307): RUT -> Map(NRC -> código). */
function rcInscritos_(ss, period) {
  let sh = null;
  for (const n of REPORTS.UG307.names) { const x = ss.getSheetByName(n); if (x && x.getLastRow() > 1) { sh = x; break; } }
  if (!sh) {
    const l = findReportSheets_(ss).filter(c => c.code === 'UG307').sort((a, b) => b.ts - a.ts);
    if (l.length) sh = l[0].sheet;
  }
  if (!sh) return null;
  const data = normalizeRamos_(readReportTable_(sh, REPORTS.UG307.key));
  const byRut = new Map();
  for (const r of data.slice(1)) {
    const per = cleanCatalog_(r[5]);
    if (period && per && per !== period) continue;
    const rut = cleanRut_(r[0]), nrc = cleanNrc_(r[4]);
    if (!rut || !nrc) continue;
    if (!byRut.has(rut)) byRut.set(rut, new Map());
    byRut.get(rut).set(nrc, cleanCode_(r[1]));
  }
  return { byRut, hoja: sh.getName(), ts: reportTimestamp_(sh) };
}

/**
 * Verifica contra el UG307 actual las filas que el equipo marcó como hechas
 * (o con decisión ejecutada) y deja el resultado en "Verificación en UG307".
 * Un error de ejecución devuelve el Estado a Pendiente (salvo en solicitudes)
 * y se anota en Observaciones.
 */
function rcVerificar_(tipo, cols, rows, ins, fecha, tot) {
  const iV = cols.indexOf(RC_VER_);
  if (!ins || iV < 0) return rows;
  const ci = n => cols.indexOf(n);
  const fmt = arr => arr.map(([n, c]) => `${n} ${c}`).join(', ');
  for (const r of rows) {
    const g = n => ci(n) >= 0 ? asText_(r[ci(n)]).trim() : '';
    const insc = ins.byRut.get(cleanRut_(g('RUT'))) || new Map();
    const tiene = n => !!n && insc.has(cleanNrc_(n));
    const otras = (cod, excl) => Array.from(insc.entries()).filter(([n, c]) => cod && c === cleanCode_(cod) && excl.indexOf(n) === -1);
    const sinNada = insc.size ? '' : ' (no tiene ninguna inscripción en el UG307)';
    let res = '', error = false;

    if (tipo === 'DES') {
      if (g('Estado eliminación') !== 'Hecho') { r[iV] = rcVerPrevio_(r[iV]); continue; }
      const n = cleanNrc_(g('NRC a eliminar'));
      // NRC que tenía al corte (además del que se debía eliminar) y que ya no tiene
      const foto = ci(RC_FOTO_) >= 0 ? rcLeerFoto_(r[ci(RC_FOTO_)]) : new Map();
      const perdidos = Array.from(foto.entries()).filter(([x]) => x !== n && !insc.has(x));
      const perdTxt = perdidos.length ? `${fmt(perdidos)}, que tenía al corte` : '';
      if (tiene(n)) {
        res = `SIGUE INSCRITO en el NRC ${n}: ` + (perdTxt
          ? `probable desinscripción errónea: ya no está en ${perdTxt}. Revisar si se eliminó ese NRC por error, reinscribirlo y eliminar el ${n}`
          : (foto.size ? 'no se eliminó (no falta ningún otro NRC del corte)' : 'no se eliminó o se eliminó otro NRC (sin inscripción al corte para comparar)'));
        error = true;
      } else if (perdTxt) {
        res = `REVISAR: el NRC ${n} ya no está, pero tampoco ${perdTxt}. Confirmar si el alumno lo dejó o se eliminó por error`;
      } else res = 'OK: ya no está en el NRC';
    } else if (tipo === 'MOV') {
      if (g('Estado') !== 'Hecho') { r[iV] = rcVerPrevio_(r[iV]); continue; }
      const viejo = g('NRC actual (eliminar)'), nuevo = g('NRC correcto (inscribir)');
      const enViejo = tiene(viejo), enNuevo = tiene(nuevo);
      const otraPlan = otras(g('Código de su plan'), [cleanNrc_(nuevo)]);
      const otraVieja = otras(g('Código inscrito'), [cleanNrc_(viejo)]);
      if (enNuevo && !enViejo) res = `OK: está en el NRC ${nuevo} y ya no en el ${viejo}`;
      else if (enNuevo && enViejo) { res = `EN AMBOS NRC: falta eliminar el NRC ${viejo}`; error = true; }
      else if (enViejo) { res = `SIGUE EN EL NRC ANTIGUO ${viejo}: no se inscribió el NRC ${nuevo || 'correcto'}`; error = true; }
      else if (otraPlan.length) res = `EN OTRA SECCIÓN del código de su plan (${fmt(otraPlan)}), no en el NRC ${nuevo}: revisar el cupo que ocupa`;
      else if (otraVieja.length) { res = `EN OTRA SECCIÓN DEL CÓDIGO DE OTRO PLAN (${fmt(otraVieja)}): no se cambió al código de su plan`; error = true; }
      else { res = `SIN EL CURSO: no está en el NRC ${viejo} ni en el ${nuevo || 'correcto'}${sinNada}. Inscribir el NRC ${nuevo || 'correcto'}`; error = true; }
    } else if (tipo === 'FLX' || tipo === 'MEN') {
      if (g('Estado') !== 'Hecho') { r[iV] = rcVerPrevio_(r[iV]); continue; }
      const dec = g('Decisión');
      const n = tipo === 'FLX' ? g('NRC inscrito') : g('NRC');
      const dest = tipo === 'FLX' ? g('Además cambiar a NRC') : '';
      const esperado = dest || n;
      if (dec === 'Desinscribir') {
        if (tiene(n) || tiene(dest)) { res = `SIGUE INSCRITO (NRC ${tiene(n) ? n : dest}) aunque se decidió desinscribir`; error = true; }
        else res = 'OK: desinscrito';
      } else if (dec === 'Autorizar' || dec === 'Aceptar') {
        if (tiene(esperado)) res = `OK: inscrito en el NRC ${esperado}`;
        else if (dest && tiene(n)) { res = `SIGUE EN EL NRC ${n}: falta el cambio al NRC ${dest}`; error = true; }
        else { res = `NO ESTÁ INSCRITO en el NRC ${esperado} aunque se decidió mantenerlo${sinNada}: revisar si se eliminó por error`; error = true; }
      } else { r[iV] = rcVerPrevio_(r[iV]); continue; }
    } else if (tipo === 'SOL') {
      if (g('Estado en Banner') !== 'Aprobada') { r[iV] = rcVerPrevio_(r[iV]); continue; }
      const n = g('NRC donde se autoriza') || g('NRC solicitado');
      const otra = otras(g('Código'), [cleanNrc_(n)]);
      if (tiene(n)) res = `OK: inscrito en el NRC ${n}`;
      else if (otra.length) res = `EN OTRA SECCIÓN (${fmt(otra)}), no en el NRC ${n}: revisar el cupo que ocupa`;
      else { res = `NO INSCRITO en el NRC ${n} aunque la solicitud se aprobó${sinNada}`; error = true; }
    }

    r[iV] = res;
    if (/^REVISAR/.test(res)) tot.revisar = (tot.revisar || 0) + 1;
    if (!error) continue;
    tot.errores++;
    const estCol = { DES: 'Estado eliminación', MOV: 'Estado', FLX: 'Estado', MEN: 'Estado' }[tipo];
    if (estCol && ci(estCol) >= 0) r[ci(estCol)] = 'Pendiente';
    if (tipo === 'DES' && ci('Fecha') >= 0) r[ci('Fecha')] = '';
    const obsCol = tipo === 'SOL' ? 'Comentario' : 'Observaciones';
    if (ci(obsCol) >= 0) r[ci(obsCol)] = [asText_(r[ci(obsCol)]).trim(), `Error de ejecución detectado ${fecha}`].filter(Boolean).join(' | ');
  }
  return rows;
}

/** Sin verificar ahora: se mantiene el último error (hasta que se marque de nuevo como hecho); un OK anterior se borra. */
function rcVerPrevio_(v) {
  const t = asText_(v).trim();
  return !t || /^OK/.test(t) ? '' : t;
}

/** Texto con los NRC inscritos del alumno ("5001 ICI3104, 7001 ICC3104"). */
function rcFoto_(ins, rut) {
  const m = ins ? ins.byRut.get(cleanRut_(rut)) : null;
  return m ? Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([n, c]) => `${n} ${c}`).join(', ') : '';
}
function rcLeerFoto_(txt) {
  const out = new Map();
  for (const part of asText_(txt).split(',')) {
    const m = part.trim().match(/^(\S+)\s*(\S*)/);
    if (m && m[1]) out.set(cleanNrc_(m[1]), cleanCode_(m[2]));
  }
  return out;
}

/** Colores de la columna de verificación. */
function rcVerColores_(sh, blk, n) {
  if (!n) return;
  const rg = sh.getRange(blk.r0, blk.col(RC_VER_), n, 1);
  const rules = sh.getConditionalFormatRules();
  const f = (txt, c) => SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith(txt).setBackground(c).setRanges([rg]).build();
  rules.push(f('OK', RC_COLOR_.hecho), f('EN OTRA SECCIÓN del código de su plan', RC_COLOR_.curso), f('EN OTRA SECCIÓN (', RC_COLOR_.curso),
    f('SIN EL CURSO', RC_COLOR_.alarm), f('EN AMBOS', RC_COLOR_.red), f('SIGUE', RC_COLOR_.red), f('NO ESTÁ', RC_COLOR_.alarm),
    f('NO INSCRITO', RC_COLOR_.red), f('EN OTRA SECCIÓN DEL CÓDIGO DE OTRO PLAN', RC_COLOR_.red),
    f('SIGUE INSCRITO en el NRC', RC_COLOR_.alarm), f('REVISAR', RC_COLOR_.curso));
  sh.setConditionalFormatRules(rules);
}

/* ---------- escritura ---------- */
function rcBlock_(sh, row, cols, rows, o) {
  o = o || {};
  const inputs = new Set(o.inputs || []);
  const n = cols.length;
  const hdr = sh.getRange(row, 1, 1, n);
  hdr.setValues([cols]).setFontWeight('bold').setWrap(true).setVerticalAlignment('middle').setHorizontalAlignment('center')
    .setBorder(true, true, true, true, true, true, '#bfbfbf', SpreadsheetApp.BorderStyle.SOLID);
  hdr.setBackgrounds([cols.map(c => inputs.has(c) ? RC_COLOR_.input : RC_COLOR_.navy)]);
  hdr.setFontColors([cols.map(c => inputs.has(c) ? '#000000' : '#ffffff')]);
  sh.setRowHeight(row, 36);
  const r0 = row + 1, nr = rows.length;
  if (nr) {
    const body = sh.getRange(r0, 1, nr, n);
    body.setNumberFormats(rows.map(r => r.map(v => typeof v === 'number' ? '0' : '@')));
    body.setValues(rows.map(r => r.map(v => v === null || v === undefined ? '' : v)));
    body.setVerticalAlignment('top').setWrap(false).setBorder(true, true, true, true, true, true, '#bfbfbf', SpreadsheetApp.BorderStyle.SOLID);
    if (o.zebra !== false) body.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false);
    cols.forEach((c, j) => {
      const rg = sh.getRange(r0, j + 1, nr, 1);
      if (inputs.has(c)) rg.setBackground(RC_COLOR_.inputCell);
      if ((o.wrap || []).indexOf(c) !== -1) rg.setWrap(true);
      if (o.valid && o.valid[c]) rg.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(o.valid[c], true).setAllowInvalid(false).build());
    });
    if (o.height) sh.setRowHeights(r0, nr, o.height);
  }
  (o.widths || []).forEach((w, j) => { if (w) sh.setColumnWidth(j + 1, w * 7); });
  const r1 = r0 + Math.max(nr, 1) - 1;
  if (o.filter && nr) { if (sh.getFilter()) sh.getFilter().remove(); sh.getRange(row, 1, nr + 1, n).createFilter(); }
  if (o.freeze) sh.setFrozenRows(row);
  const col = name => cols.indexOf(name) + 1;
  for (const c of (o.status || [])) rcStatusColors_(sh, sh.getRange(r0, col(c), Math.max(nr, 1), 1));
  return { r0, r1, col, letter: name => rcCol_(col(name)) };
}

/** Enlace a otra hoja del mismo archivo como texto enriquecido (no depende del idioma). */
function rcLink_(rg, text, gid) {
  rg.setRichTextValue(SpreadsheetApp.newRichTextValue().setText(text).setLinkUrl(`#gid=${gid}`).build());
  rg.setFontColor(RC_COLOR_.link);
}

function rcCol_(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

function rcStatusColors_(sh, rg) {
  const rules = sh.getConditionalFormatRules();
  const mk = (t, c) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(t).setBackground(c).setRanges([rg]).build();
  rules.push(mk('Hecho', RC_COLOR_.hecho), mk('En curso', RC_COLOR_.curso), mk('No aplica', RC_COLOR_.na),
    mk('Aprobada', RC_COLOR_.hecho), mk('Rechazada', RC_COLOR_.na));
  sh.setConditionalFormatRules(rules);
}

function rcTitleBlock_(sh, text, sub, width) {
  sh.getRange('A1').setValue(text).setFontSize(14).setFontWeight('bold').setFontColor(RC_COLOR_.navy);
  if (sub) {
    const rg = sh.getRange(2, 1, 1, width || 10);
    rg.merge(); rg.setValue(sub).setFontStyle('italic').setFontColor('#595959').setWrap(true).setVerticalAlignment('top');
    sh.setRowHeight(2, 16 * Math.max(2, Math.ceil(sub.length / 170)));
  }
  sh.setHiddenGridlines(true);
}

function rcPara_(sh, row, text, o) {
  o = o || {};
  const rg = sh.getRange(row, 1, 1, o.width || 10);
  rg.merge(); rg.setValue(text).setWrap(true).setVerticalAlignment('top');
  if (o.bold) rg.setFontWeight('bold');
  if (o.size) rg.setFontSize(o.size);
  if (o.color) rg.setFontColor(o.color);
  sh.setRowHeight(row, o.height || Math.max(18, 16 * (Math.ceil(text.length / 160) + (text.match(/\n/g) || []).length)));
}

function generarReporteCierre_(ss, general, opts) {
  opts = opts || {};
  const D = rcDatos_(ss, general);
  const tz = Session.getScriptTimeZone();
  const ahora = new Date();
  const per = cleanCatalog_(general.periodoRevision) || cleanCatalog_(D.k.periodo);
  const actualizar = !!opts.existente;
  const nombre = `Reporte de cierre toma de ramos ${per} - ${Utilities.formatDate(ahora, tz, 'yyyy-MM-dd HH.mm')}`;
  const out = actualizar ? opts.existente : SpreadsheetApp.create(nombre);
  const prev = actualizar ? rcLeerPrevio_(out) : null;
  const fechaAct = Utilities.formatDate(ahora, tz, 'dd-MM');
  const tot = { nuevos: 0, reabiertos: 0, yaNo: 0, errores: 0, revisar: 0 };
  const insAct = rcInscritos_(ss, per);
  if (!insAct) D.avisos.push(actualizar ? 'Sin UG307: no se verificó la ejecución de los casos marcados como hechos.'
    : 'Sin UG307: no se guardó la inscripción al corte (la verificación de desinscripciones no podrá detectar NRC eliminados por error).');
  const verif = (tipo, cols, rows) => actualizar ? rcVerificar_(tipo, cols, rows, insAct, fechaAct, tot) : rows;
  const fus = (hoja, cols, filas, o) => rcFusionar_(cols, filas, prev ? rcBloquePrevio_(prev[hoja], cols) : null, o, fechaAct, tot);
  // Las fórmulas se escriben en inglés (IF, COUNTIF, SUBSTITUTE, separador ","). Google
  // Sheets las interpreta según la configuración regional de la planilla, así que se
  // crea en en_US y al final se vuelve a la configuración original: las fórmulas se
  // guardan sin idioma y pasan a mostrarse en español (SI, CONTAR.SI, ";").
  const localeOriginal = out.getSpreadsheetLocale();
  if (localeOriginal !== 'en_US') out.setSpreadsheetLocale('en_US');
  const S = {};
  if (actualizar) {
    for (const k of Object.keys(RC_)) { S[k] = out.getSheetByName(RC_[k]) || out.insertSheet(RC_[k]); rcLimpiarHoja_(S[k]); }
  } else {
    const first = out.getSheets()[0]; first.setName(RC_.LEE); S.LEE = first;
    for (const k of ['PLAN', 'DES', 'MOV', 'FLX', 'MEN', 'CUP', 'SOL', 'BAJ', 'OTR']) S[k] = out.insertSheet(RC_[k]);
  }
  for (const sh of Object.values(S)) sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).setFontFamily('Arial').setFontSize(10);
  const q = name => `'${name}'`;
  const HR = 4;
  const c6Prev = prev && prev[RC_.PLAN] && prev[RC_.PLAN][5] ? asText_(prev[RC_.PLAN][5][2]).trim() : '';
  const fechaTxt = c6Prev || (general.fechaLimiteDate && dateKey_(general.fechaLimiteDate) >= dateKey_(ahora) ? general.fechaLimite
    : (!general.fechaLimiteDate && general.fechaLimiteDefinida ? general.fechaLimite : ''));
  const fechaVieja = general.fechaLimite;
  const FECHA = `${q(RC_.PLAN)}!$C$6`;
  const ESTS = RC_ESTADOS_;

  /* 2 DESINSCRIBIR */
  let sh = S.DES;
  rcTitleBlock_(sh, 'Desinscribir: alumnos sin requisitos',
    'Eliminar el NRC indicado y enviar el mensaje al estudiante. Hacer ANTES de los cambios de NRC (hoja 3): las eliminaciones liberan los cupos que usan esos cambios. ' +
    'El mensaje toma la fecha límite escrita en la hoja 1 (celda C6). Columnas amarillas = las completa el equipo.', 14);
  const desCols = ['N°', 'RUT', 'Nombre', 'Correo UANDES', 'Carrera', 'Plan', 'NRC a eliminar', 'Código', 'Asignatura', 'Motivo',
    'Detalle (qué le falta)', 'Requisitos faltantes', 'Cursando en verano', 'Detectado hace',
    'Mensaje al estudiante (listo para copiar)', 'Mensaje original (no editar)', 'Responsable', 'Estado eliminación', 'Mensaje enviado', 'Fecha', 'Observaciones', RC_ACT_, RC_VER_, RC_FOTO_];
  // Inscripción actual del alumno; para casos ya en el reporte se conserva la del corte (fus)
  D.des = D.des.map(r => { const x = r.slice(); while (x.length < desCols.length) x.push(''); x[desCols.indexOf(RC_FOTO_)] = rcFoto_(insAct, x[1]); return x; });
  D.des = fus(RC_.DES, desCols, D.des, { key: ['RUT', 'NRC a eliminar', 'Código'], num: 'N°',
    inputs: ['Responsable', 'Estado eliminación', 'Mensaje enviado', 'Fecha', 'Observaciones', RC_FOTO_],
    estado: 'Estado eliminación', cerrados: ['Hecho', 'No aplica'], obs: 'Observaciones',
    reabrir: { 'Estado eliminación': 'Pendiente', 'Mensaje enviado': 'No', 'Fecha': '' } });
  D.des = verif('DES', desCols, D.des);
  const bD = rcBlock_(sh, HR, desCols, D.des, {
    widths: [5, 11, 26, 26, 8, 11, 9, 9, 30, 26, 50, 18, 26, 10, 60, 10, 14, 13, 11, 11, 28, 30, 45, 30],
    inputs: ['Responsable', 'Estado eliminación', 'Mensaje enviado', 'Fecha', 'Observaciones'],
    wrap: ['Asignatura', 'Motivo', 'Detalle (qué le falta)', 'Cursando en verano', 'Mensaje al estudiante (listo para copiar)', 'Nombre', RC_ACT_, RC_VER_],
    valid: { 'Estado eliminación': ESTS, 'Mensaje enviado': ['Sí', 'No', 'No aplica'] }, status: ['Estado eliminación'],
    filter: true, freeze: true, height: 60 });
  if (D.des.length) {
    const cm = bD.letter('Mensaje al estudiante (listo para copiar)'), co = bD.letter('Mensaje original (no editar)');
    const esc = s => asText_(s).replace(/"/g, '""');
    // Formato automático (no texto) para que la fórmula se calcule
    sh.getRange(bD.r0, bD.col('Mensaje al estudiante (listo para copiar)'), D.des.length, 1).setNumberFormat('0.###############').setFormulas(D.des.map((_, i) => {
      const r = bD.r0 + i;
      return [`=IF(${co}${r}="","Sin mensaje automático: confirmar texto con Secretaría Académica antes de avisar",` +
        `SUBSTITUTE(${co}${r},"${esc(fechaVieja)}",IF(${FECHA}="","[COMPLETAR FECHA EN HOJA 1, CELDA C6]",${FECHA})))`];
    })).setWrap(true);
    sh.hideColumns(bD.col('Mensaje original (no editar)'));
    sh.hideColumns(bD.col(RC_FOTO_));
  }

  rcVerColores_(S.DES, bD, D.des.length);

  /* 3 CAMBIAR NRC */
  sh = S.MOV;
  rcTitleBlock_(sh, 'Cambiar al NRC correcto según su plan de estudios',
    'El alumno cumple los requisitos, pero se inscribió en el código de otro plan. Eliminar el NRC actual e inscribir el NRC correcto (mismo curso). ' +
    'Hacer DESPUÉS de las desinscripciones (hoja 2) y de abrir los cupos de la hoja 6, tabla A. Las filas con "Autorización por flexibilidad" requieren además el visto bueno de la hoja 4.', 13);
  const movCols = ['N°', 'RUT', 'Nombre', 'Carrera', 'Plan', 'Asignatura', 'Código inscrito', 'NRC actual (eliminar)', 'Código de su plan',
    'NRC correcto (inscribir)', 'Cupo en NRC destino', 'También requiere', 'Detalle', 'Responsable', 'Estado', 'Fecha', 'Observaciones', RC_ACT_, RC_VER_];
  D.mov = fus(RC_.MOV, movCols, D.mov, { key: ['RUT', 'NRC actual (eliminar)'], num: 'N°', inputs: ['Responsable', 'Estado', 'Fecha', 'Observaciones'],
    estado: 'Estado', cerrados: ['Hecho', 'No aplica'], obs: 'Observaciones', reabrir: { Estado: 'Pendiente', Fecha: '' } });
  D.mov = verif('MOV', movCols, D.mov);
  const bM = rcBlock_(sh, HR, movCols, D.mov, { widths: [5, 11, 26, 8, 11, 30, 11, 12, 11, 12, 30, 22, 55, 14, 12, 11, 28, 30, 45],
    inputs: ['Responsable', 'Estado', 'Fecha', 'Observaciones'], wrap: ['Asignatura', 'Detalle', 'Cupo en NRC destino', 'Nombre', 'También requiere', RC_ACT_, RC_VER_],
    valid: { Estado: ESTS }, status: ['Estado'], filter: true, freeze: true, height: 45 });

  rcVerColores_(S.MOV, bM, D.mov.length);

  /* 4 FLEXIBILIDAD */
  sh = S.FLX;
  rcTitleBlock_(sh, 'Casos por flexibilidad: siguen inscritos si se autorizan',
    'El alumno no cumple los requisitos de su plan, pero sí los de la lista flexible. Sigue inscrito si envía su carta por Banner (Comunicación Alumno Facultad) ' +
    'y la Facultad lo autoriza. Revisar la carta, registrar la decisión y, si no se autoriza, desinscribir. Si "Además cambiar a NRC" tiene valor, el cambio está en la hoja 3.', 12);
  const flxCols = ['N°', 'RUT', 'Nombre', 'Correo UANDES', 'Carrera', 'Plan', 'Asignatura', 'Código', 'NRC inscrito', 'Además cambiar a NRC',
    'Por qué es flexibilidad', '¿Tiene carta en Banner?', 'Decisión', 'Responsable', 'Estado', 'Fecha', 'Observaciones', RC_ACT_, RC_VER_];
  D.flx = fus(RC_.FLX, flxCols, D.flx, { key: ['RUT', 'NRC inscrito'], num: 'N°',
    inputs: ['¿Tiene carta en Banner?', 'Decisión', 'Responsable', 'Estado', 'Fecha', 'Observaciones'],
    estado: 'Estado', cerrados: ['Hecho', 'No aplica'], obs: 'Observaciones', reabrir: { Estado: 'Pendiente', Fecha: '' } });
  D.flx = verif('FLX', flxCols, D.flx);
  const bF = rcBlock_(sh, HR, flxCols, D.flx, { widths: [5, 11, 26, 26, 8, 11, 30, 10, 10, 12, 70, 13, 16, 14, 12, 11, 28, 30, 40],
    inputs: ['¿Tiene carta en Banner?', 'Decisión', 'Responsable', 'Estado', 'Fecha', 'Observaciones'], wrap: ['Asignatura', 'Por qué es flexibilidad', 'Nombre', RC_ACT_, RC_VER_],
    valid: { '¿Tiene carta en Banner?': ['Sí', 'No'], 'Decisión': ['Autorizar', 'Desinscribir', 'Esperar carta'], Estado: ESTS },
    status: ['Estado'], filter: true, freeze: true, height: 60 });

  rcVerColores_(S.FLX, bF, D.flx.length);

  /* 5 MENCIÓN Y FUERA PE */
  sh = S.MEN;
  rcTitleBlock_(sh, 'Cursos de otra mención o fuera del plan de estudios',
    'Casos que necesitan una decisión de la jefatura de carrera: aceptar el curso (como electivo u optativo) o desinscribirlo. Registrar la decisión antes de actuar.', 11);
  const menCols = ['N°', 'Tipo', 'RUT', 'Nombre', 'Carrera', 'Plan', 'Mención', 'NRC', 'Código', 'Asignatura', 'Problema', 'Decisión', 'Responsable', 'Estado', 'Observaciones', RC_ACT_, RC_VER_];
  D.men = fus(RC_.MEN, menCols, D.men, { key: ['Tipo', 'RUT', 'NRC'], num: 'N°', inputs: ['Decisión', 'Responsable', 'Estado', 'Observaciones'],
    estado: 'Estado', cerrados: ['Hecho', 'No aplica'], obs: 'Observaciones', reabrir: { Estado: 'Pendiente' } });
  D.men = verif('MEN', menCols, D.men);
  const bN = rcBlock_(sh, HR, menCols, D.men, { widths: [5, 26, 11, 26, 8, 12, 9, 8, 10, 32, 60, 16, 14, 12, 28, 30, 40],
    inputs: ['Decisión', 'Responsable', 'Estado', 'Observaciones'], wrap: ['Problema', 'Asignatura', 'Tipo', 'Nombre', RC_ACT_, RC_VER_],
    valid: { 'Decisión': ['Aceptar', 'Desinscribir', 'Consultar jefatura'], Estado: ESTS }, status: ['Estado'], filter: true, freeze: true, height: 45 });

  rcVerColores_(S.MEN, bN, D.men.length);

  /* 6 CUPOS */
  sh = S.CUP;
  rcTitleBlock_(sh, 'Cupos: qué abrir y qué decidir',
    'Tres tablas en orden de ejecución. Los cupos "tras correcciones" ya descuentan las desinscripciones (hoja 2) y suman los cambios de NRC (hoja 3).', 12);
  let row = 4;
  rcPara_(sh, row++, 'A. Cupos necesarios para ejecutar los cambios de NRC (hacer antes de la hoja 3)', { bold: true, size: 11, color: RC_COLOR_.navy, width: 12 });
  rcPara_(sh, row++, `Si se desinscribe primero, hay que abrir ${D.k.abrirB} cupo(s) en ${D.k.nrcAbrirB} NRC; en el resto las desinscripciones liberan el espacio.`, { width: 12 });
  const aCols = ['NRC destino', 'Código', 'Asignatura', 'Lista cruzada', 'Cupos hoy', 'Inscritos hoy', 'Llegan por cambio de NRC', 'Salen por desinscripción',
    'Cupos a abrir (si se desinscribe primero)', 'Capacidad sala menor', 'Cómo hacerlo', 'Responsable', 'Estado', 'Observaciones', RC_ACT_];
  D.cupA = fus(RC_.CUP, aCols, D.cupA, { key: ['NRC destino'], inputs: ['Responsable', 'Estado', 'Observaciones'], estado: 'Estado', cerrados: ['Hecho'] });
  const bA = rcBlock_(sh, row, aCols, D.cupA, { widths: [11, 10, 26, 10, 9, 9, 11, 13, 14, 11, 45, 14, 12, 26, 30],
    inputs: ['Responsable', 'Estado', 'Observaciones'], wrap: ['Cómo hacerlo', 'Asignatura', RC_ACT_], valid: { Estado: ESTS }, status: ['Estado'], zebra: false });
  row = bA.r1 + 3;
  rcPara_(sh, row++, 'B. Cursos que quedan sobre su capacidad al sumar las solicitudes de Sección Cerrada (decide la jefatura)', { bold: true, size: 11, color: RC_COLOR_.navy, width: 12 });
  rcPara_(sh, row++, '"Cupos que admite la sala" = capacidad de la sala más chica del curso menos los cupos actuales. Si es 0, hay que cambiar de sala, abrir otra sección o no aprobar.', { width: 12 });
  const bCols = ['NRC', 'Código', 'Asignatura', 'Cupos', 'Inscritos tras correcciones', 'Solicitudes válidas (Sección Cerrada)', 'Cupos faltantes', 'Alternativa',
    'Sala menor', 'Capacidad sala', 'Cupos que admite la sala', 'Acción sugerida', 'Decisión', 'Responsable', 'Estado', RC_ACT_];
  D.cupB = fus(RC_.CUP, bCols, D.cupB, { key: ['NRC'], inputs: ['Decisión', 'Responsable', 'Estado'], estado: 'Estado', cerrados: ['Hecho'] });
  const bB = rcBlock_(sh, row, bCols, D.cupB, { inputs: ['Decisión', 'Responsable', 'Estado'], wrap: ['Acción sugerida', 'Alternativa', 'Asignatura', RC_ACT_],
    valid: { 'Decisión': ['Abrir cupos', 'Reubicar', 'Cambiar sala', 'Nueva sección', 'No aprobar'], Estado: ESTS }, status: ['Estado'], zebra: false, height: 45 });
  row = bB.r1 + 3;
  rcPara_(sh, row++, 'C. NRC sin cupos para todas las solicitudes válidas (Sección Cerrada, Créditos y Tope de horario)', { bold: true, size: 11, color: RC_COLOR_.navy, width: 12 });
  rcPara_(sh, row++, 'Incluye todas las categorías de solicitud. Ordenado por solicitudes sin cupo: los primeros son los candidatos a ampliar o abrir una nueva sección.', { width: 12 });
  const cCols = ['NRC', 'Código', 'Asignatura', 'Solicitudes válidas (todas las categorías)', 'Por categoría', 'Cupos libres tras correcciones', 'Solicitudes sin cupo',
    'Alternativa del curso', 'Decisión', 'Responsable', 'Estado', RC_ACT_];
  D.cupC = fus(RC_.CUP, cCols, D.cupC, { key: ['NRC'], inputs: ['Decisión', 'Responsable', 'Estado'], estado: 'Estado', cerrados: ['Hecho'] });
  const bC = rcBlock_(sh, row, cCols, D.cupC, { inputs: ['Decisión', 'Responsable', 'Estado'], wrap: ['Por categoría', 'Alternativa del curso', 'Asignatura', RC_ACT_],
    valid: { 'Decisión': ['Ampliar cupos', 'Nueva sección', 'Reubicar en alternativa', 'Priorizar y rechazar resto'], Estado: ESTS }, status: ['Estado'], zebra: false, height: 30 });
  [11, 10, 26, 11, 30, 12, 11, 40, 12, 12, 12, 45, 18, 14, 30, 30].forEach((w, j) => sh.setColumnWidth(j + 1, w * 7));
  sh.setFrozenRows(2);

  /* 7 SOLICITUDES */
  sh = S.SOL;
  rcTitleBlock_(sh, 'Solicitudes especiales pendientes: qué responder en Banner',
    'Solo solicitudes en estado "Pendiente". "Aprobar en NRC X": hay cupo y la auditoría la valida (si el NRC autorizado difiere del solicitado, el alumno pidió el código de otro plan). ' +
    '"Priorizar": hay menos cupos que solicitudes. "Sin cupo": aprobar solo si se decide ampliar (hoja 6, tabla C). "Rechazar": ver el motivo.', 14);
  const sCols = ['N°', 'Acción sugerida', 'RUT', 'Nombre', 'Carrera', 'Categoría', 'Asignatura', 'Código', 'NRC solicitado', 'NRC donde se autoriza',
    'Cupos tras correcciones', 'Resultado auditoría', 'Motivo de rechazo', 'Observaciones de la auditoría',
    'Créditos (inscritos → con la solicitud)', 'PGAG', 'Tipo de tope con su carga', 'Solicitudes del alumno', 'Detalle de sus solicitudes',
    'Motivo del alumno', 'Responsable', 'Estado en Banner', 'Fecha', 'Comentario', RC_ACT_, RC_VER_];
  D.sol = fus(RC_.SOL, sCols, D.sol, { key: ['RUT', 'NRC solicitado', 'Categoría'], num: 'N°',
    inputs: ['Responsable', 'Estado en Banner', 'Fecha', 'Comentario'], estado: 'Estado en Banner', cerrados: ['Aprobada', 'Rechazada'] });
  D.sol = verif('SOL', sCols, D.sol);
  const bS = rcBlock_(sh, HR, sCols, D.sol, { widths: [5, 30, 11, 26, 8, 15, 28, 10, 10, 11, 22, 14, 40, 40, 13, 7, 14, 22, 40, 45, 14, 14, 11, 28, 30, 40],
    inputs: ['Responsable', 'Estado en Banner', 'Fecha', 'Comentario'],
    wrap: ['Acción sugerida', 'Asignatura', 'Motivo de rechazo', 'Observaciones de la auditoría', 'Motivo del alumno', 'Nombre', 'Cupos tras correcciones',
      'Solicitudes del alumno', 'Detalle de sus solicitudes', RC_ACT_, RC_VER_],
    valid: { 'Estado en Banner': ['Pendiente', 'Aprobada', 'Rechazada', 'En espera'] }, status: ['Estado en Banner'], filter: true, freeze: true, height: 60 });
  if (D.sol.length) {
    const rg = sh.getRange(bS.r0, bS.col('Acción sugerida'), D.sol.length, 1);
    const rules = sh.getConditionalFormatRules();
    // Reglas por texto (sin fórmulas: no dependen del idioma de la planilla)
    const f = (txt, c) => SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith(txt).setBackground(c).setRanges([rg]).build();
    rules.push(f('Aprobar', RC_COLOR_.green), f('Rechazar', RC_COLOR_.red), f('Sin cupo', RC_COLOR_.inputCell), f('Priorizar', RC_COLOR_.inputCell));
    sh.setConditionalFormatRules(rules);
  }

  rcVerColores_(S.SOL, bS, D.sol.length);

  /* 8 BAJA INSCRIPCIÓN */
  sh = S.BAJ;
  rcTitleBlock_(sh, `Cursos con menos de ${general.umbralBajas} inscritos`,
    'Ordenados por urgencia. "Única sección del curso": decidir si se dicta. "Hay otra sección con cupos": evaluar fusión. ' +
    '"Primer año" (códigos de REPORTE_CIERRE_PRIMER_ANO) y "Sin cupos asignados": no requieren acción (ya marcados como No aplica).', 10);
  const jCols = ['Categoría', 'Curso (LC o NRC)', 'NRC', 'Código(s)', 'Asignatura', 'Cupos', 'Inscritos hoy', 'Inscritos con solicitudes válidas',
    'Otras secciones con cupos', 'Acción sugerida', 'Decisión', 'Responsable', 'Estado', RC_ACT_];
  D.baj = fus(RC_.BAJ, jCols, D.baj, { key: ['Curso (LC o NRC)'], inputs: ['Decisión', 'Responsable', 'Estado'], estado: 'Estado', cerrados: ['Hecho'] });
  const bJ = rcBlock_(sh, HR, jCols, D.baj, { widths: [24, 14, 16, 18, 38, 8, 9, 12, 45, 40, 18, 14, 12, 30],
    inputs: ['Decisión', 'Responsable', 'Estado'], wrap: ['Asignatura', 'Acción sugerida', 'Otras secciones con cupos', 'Código(s)', 'NRC', RC_ACT_],
    valid: { 'Decisión': ['Se dicta', 'Fusionar', 'Cerrar', 'Consultar jefatura'], Estado: ESTS }, status: ['Estado'], filter: true, freeze: true, height: 30 });

  /* 9 OTROS */
  sh = S.OTR;
  rcTitleBlock_(sh, 'Otros detalles (información, sin acción inmediata)', null, 8);
  row = 3;
  rcPara_(sh, row++, 'A. Requisitos validados con CAPP adicional (RA307): quedan inscritos, no requieren acción', { bold: true, size: 11, color: RC_COLOR_.navy, width: 8 });
  let b = rcBlock_(sh, row, ['RUT', 'Carrera', 'Plan', 'NRC', 'Código', 'Asignatura', 'Requisito acreditado con'], D.capp, { wrap: ['Requisito acreditado con'], zebra: false });
  row = b.r1 + 3;
  rcPara_(sh, row++, 'B. Pares de asignaturas con topes de horario frecuentes (4 o más solicitudes válidas): insumo para la programación del próximo período', { bold: true, size: 11, color: RC_COLOR_.navy, width: 8 });
  b = rcBlock_(sh, row, ['Asignatura A', 'Título A', 'Asignatura B', 'Título B', 'Estudiantes con solicitud válida', 'Tipo de tope', 'Carreras'], D.topes, { wrap: ['Título A', 'Título B'], zebra: false });
  row = b.r1 + 3;
  rcPara_(sh, row++, 'C. Alertas de datos', { bold: true, size: 11, color: RC_COLOR_.navy, width: 8 });
  b = rcBlock_(sh, row, ['Alerta', 'Cantidad', 'Detalle y qué hacer'], D.alertas, { wrap: ['Detalle y qué hacer', 'Alerta'], zebra: false, height: 48 });
  [30, 10, 110, 30, 14, 20, 40].forEach((w, j) => sh.setColumnWidth(j + 1, w * 7));

  /* 1 PLAN DE ACCIÓN */
  sh = S.PLAN;
  rcTitleBlock_(sh, `Plan de acción · Toma de ramos ${per}`, null, 9);
  const resumenAct = `${tot.nuevos} nuevo(s), ${tot.reabiertos} reabierto(s) o que siguen apareciendo, ${tot.yaNo} que ya no aparecen` +
    (insAct && actualizar ? `; ${tot.errores} error(es) de ejecución y ${tot.revisar} desinscripción(es) a revisar al verificar los casos hechos contra el UG307${insAct.ts ? ` (${insAct.ts})` : ''}` : '');
  const corteTxt = actualizar
    ? `Actualizado el ${Utilities.formatDate(ahora, tz, 'dd-MM-yyyy HH:mm')} con la última ejecución de la auditoría: ${resumenAct} (columna "${RC_ACT_}" de cada hoja). Se conserva lo completado por el equipo.`
    : `Corte: auditoría ejecutada el ${Utilities.formatDate(ahora, tz, 'dd-MM-yyyy HH:mm')}.`;
  rcPara_(sh, 2, `${corteTxt} Ejecutar los pasos en orden. El avance se calcula solo a partir de la columna Estado de cada hoja.`, { width: 9 });
  sh.getRange('A4').setValue('DATO QUE FALTA SI LA CELDA C6 ESTÁ EN ROJO').setFontWeight('bold').setFontColor('#c00000');
  sh.getRange('A6:B6').merge().setValue('Fecha límite para solicitudes por canal alternativo').setFontWeight('bold').setWrap(true);
  sh.getRange('C6').setNumberFormat('@').setValue(fechaTxt).setBackground(RC_COLOR_.input).setFontWeight('bold')
    .setBorder(true, true, true, true, false, false);
  sh.getRange('D6:I6').merge().setValue('Escribir como texto, igual que en el mensaje (ej.: "lunes 05 de enero"). Reemplaza la fecha en los mensajes de la hoja 2. ' +
    'Escribir la misma fecha en CONFIG_GENERAL > FECHA_LIMITE_SOLICITUDES del archivo de auditoría.').setFontStyle('italic').setFontColor('#595959').setWrap(true);
  sh.setRowHeight(6, 48);
  const rC6 = sh.getRange('C6');
  sh.setConditionalFormatRules(sh.getConditionalFormatRules().concat([SpreadsheetApp.newConditionalFormatRule().whenCellEmpty().setBackground(RC_COLOR_.alarm).setRanges([rC6]).build()]));
  const D0 = HR + 1;
  const cnt = (name, colL, r0, r1) => `COUNTA(${q(name)}!${colL}${r0}:${colL}${r1})`;
  const done = (name, colL, r0, r1) => `COUNTIF(${q(name)}!${colL}${r0}:${colL}${r1},"Hecho")+COUNTIF(${q(name)}!${colL}${r0}:${colL}${r1},"No aplica")`;
  const lastOf = (blk, n) => Math.max(blk.r0, blk.r0 + n - 1);
  const dN = lastOf(bD, D.des.length), mN = lastOf(bM, D.mov.length), fN = lastOf(bF, D.flx.length), nN = lastOf(bN, D.men.length),
    sN = lastOf(bS, D.sol.length), jN = lastOf(bJ, D.baj.length);
  const desE = bD.letter('Estado eliminación'), desM = bD.letter('Mensaje enviado'), solE = bS.letter('Estado en Banner'), solA = bS.letter('Acción sugerida');
  const steps = [
    ['0', 'Definir la fecha límite (celda C6) y corregirla en CONFIG_GENERAL del archivo de auditoría.', RC_.PLAN, '=1', '=IF(C6="",0,1)', 'Operativo'],
    ['1', 'Desinscribir a los alumnos sin requisitos (eliminar el NRC indicado).', RC_.DES, `=${cnt(RC_.DES, 'B', D0, dN)}`, `=${done(RC_.DES, desE, D0, dN)}`, 'Operativo'],
    ['2', 'Enviar el mensaje a cada alumno desinscrito (columna "Mensaje al estudiante").', RC_.DES,
      `=COUNTIF(${q(RC_.DES)}!${desM}${D0}:${desM}${dN},"<>No aplica")-COUNTBLANK(${q(RC_.DES)}!${desM}${D0}:${desM}${dN})`, `=COUNTIF(${q(RC_.DES)}!${desM}${D0}:${desM}${dN},"Sí")`, 'Operativo'],
    ['3', 'Abrir o rebalancear los cupos de los NRC de destino (tabla A).', RC_.CUP,
      `=${cnt(RC_.CUP, 'A', bA.r0, lastOf(bA, D.cupA.length))}`, `=${done(RC_.CUP, bA.letter('Estado'), bA.r0, lastOf(bA, D.cupA.length))}`, 'Operativo'],
    ['4', 'Cambiar a los alumnos al NRC correcto según su plan.', RC_.MOV, `=${cnt(RC_.MOV, 'B', D0, mN)}`, `=${done(RC_.MOV, bM.letter('Estado'), D0, mN)}`, 'Operativo'],
    ['5', 'Revisar cartas y autorizar (o desinscribir) los casos por flexibilidad.', RC_.FLX, `=${cnt(RC_.FLX, 'B', D0, fN)}`, `=${done(RC_.FLX, bF.letter('Estado'), D0, fN)}`, 'Requiere autorización'],
    ['6', 'Resolver cursos de otra mención y cursos fuera del plan.', RC_.MEN, `=${cnt(RC_.MEN, 'B', D0, nN)}`, `=${done(RC_.MEN, bN.letter('Estado'), D0, nN)}`, 'Requiere decisión'],
    ['7', 'Decidir cupos de los cursos sobre capacidad (tabla B).', RC_.CUP,
      `=${cnt(RC_.CUP, 'A', bB.r0, lastOf(bB, D.cupB.length))}`, `=${done(RC_.CUP, bB.letter('Estado'), bB.r0, lastOf(bB, D.cupB.length))}`, 'Requiere decisión'],
    ['8', 'Decidir los NRC sin cupo para todas las solicitudes (tabla C, de arriba hacia abajo).', RC_.CUP,
      `=${cnt(RC_.CUP, 'A', bC.r0, lastOf(bC, D.cupC.length))}`, `=${done(RC_.CUP, bC.letter('Estado'), bC.r0, lastOf(bC, D.cupC.length))}`, 'Requiere decisión'],
    ['9', 'Responder las solicitudes especiales en Banner según la acción sugerida.', RC_.SOL, `=${cnt(RC_.SOL, 'C', D0, sN)}`,
      `=COUNTIF(${q(RC_.SOL)}!${solE}${D0}:${solE}${sN},"Aprobada")+COUNTIF(${q(RC_.SOL)}!${solE}${D0}:${solE}${sN},"Rechazada")`, 'Operativo'],
    ['10', 'Decidir los cursos con baja inscripción.', RC_.BAJ, `=${cnt(RC_.BAJ, 'A', D0, jN)}`, `=${done(RC_.BAJ, bJ.letter('Estado'), D0, jN)}`, 'Requiere decisión'],
    ['11', 'Volver a ejecutar la auditoría (menú Auditoría > Ejecutar auditoría completa) y revisar CAMBIOS_DEL_DIA: los casos corregidos deben pasar a RESUELTO.', 'Archivo de auditoría', '', '', 'Operativo']
  ];
  const rs = 8;
  const stHdr = ['Paso', 'Qué hacer', 'Hoja', 'Total', 'Hechos', 'Avance', 'Tipo', 'Responsable', 'Observaciones'];
  rcBlock_(sh, rs, stHdr, [], { inputs: ['Responsable', 'Observaciones'] });
  const gid = {}; for (const k of Object.keys(S)) gid[RC_[k]] = S[k].getSheetId();
  // Textos con setValues; fórmulas con setFormula (en inglés: la planilla está en en_US
  // mientras se arma) y enlaces a hojas como texto enriquecido (sin fórmula).
  const vals = steps.map(st => [st[0], st[1], st[2], '', '', '', st[5], '', '']);
  const stR = sh.getRange(rs + 1, 1, vals.length, stHdr.length);
  stR.setNumberFormat('@').setValues(vals).setWrap(true).setVerticalAlignment('top').setBorder(true, true, true, true, true, true, '#bfbfbf', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(rs + 1, 4, vals.length, 3).setNumberFormat('0');
  steps.forEach((st, i) => {
    const r = rs + 1 + i;
    if (gid[st[2]] !== undefined) rcLink_(sh.getRange(r, 3), st[2], gid[st[2]]);
    if (st[3]) sh.getRange(r, 4).setFormula(st[3]);
    if (st[4]) { sh.getRange(r, 5).setFormula(st[4]); sh.getRange(r, 6).setFormula(`=IF(D${r}=0,0,E${r}/D${r})`); }
  });
  sh.getRange(rs + 1, 6, vals.length, 1).setNumberFormat('0%');
  if (prev) {
    // Responsable y observaciones de cada paso
    const pasos = new Map(rcBloquePrevio_(prev[RC_.PLAN], stHdr).map(p => [asText_(p['Paso']).trim(), p]));
    vals.forEach((v, i) => {
      const p = pasos.get(v[0]);
      if (p) sh.getRange(rs + 1 + i, 8, 1, 2).setValues([[asText_(p['Responsable']), asText_(p['Observaciones'])]]);
    });
  }
  sh.getRange(rs + 1, 8, vals.length, 2).setBackground(RC_COLOR_.inputCell);
  sh.getRange(rs + 1, 1, vals.length, 1).setHorizontalAlignment('center');
  sh.getRange(rs + 1, 4, vals.length, 3).setHorizontalAlignment('center');
  sh.setRowHeights(rs + 1, vals.length, 34);
  sh.setConditionalFormatRules(sh.getConditionalFormatRules().concat([SpreadsheetApp.newConditionalFormatRule().whenNumberEqualTo(1)
    .setBackground(RC_COLOR_.hecho).setRanges([sh.getRange(rs + 1, 6, vals.length, 1)]).build()]));
  [6, 62, 22, 8, 8, 9, 20, 16, 30].forEach((w, j) => sh.setColumnWidth(j + 1, w * 7));

  // Cifras clave
  const K = D.k;
  let kr = rs + vals.length + 2;
  rcPara_(sh, kr, 'Cifras clave del corte', { bold: true, size: 11, color: RC_COLOR_.navy, width: 9 });
  const kpi = [
    ['Inscripciones auditadas', K.inscripciones, `de ${K.inscritos} alumnos`],
    ['Casos abiertos', K.casos, `${D.des.length} desinscribir · ${K.movSolo} cambiar NRC · ${D.flx.length} flexibilidad (${K.flxMov} también cambian NRC) · ${K.menCasos} mención`],
    ['Solicitudes especiales pendientes', `=${cnt(RC_.SOL, 'C', D0, sN)}`, `Válidas: ${K.solVal} · No válidas: ${K.solNo}`],
    ['  · con acción "Aprobar"', `=COUNTIF(${q(RC_.SOL)}!${solA}${D0}:${solA}${sN},"Aprobar*")`, 'hay cupo tras las correcciones'],
    ['  · sin cupo suficiente', `=COUNTIF(${q(RC_.SOL)}!${solA}${D0}:${solA}${sN},"Sin cupo*")+COUNTIF(${q(RC_.SOL)}!${solA}${D0}:${solA}${sN},"Priorizar*")`, 'dependen de la hoja 6, tabla C'],
    ['NRC críticos hoy (≥ umbral de ocupación)', K.criticos, `${K.criticosResueltos} se resuelven solos con las correcciones`],
    [`Cursos con menos de ${general.umbralBajas} inscritos`, D.baj.length, `${K.bajDec} requieren decisión; ${K.bajNA} son de primer año o sin cupos asignados`]
  ];
  if (insAct && actualizar) kpi.push(['Errores de ejecución (verificación en UG307)', tot.errores,
    `Casos marcados como hechos que no calzan con el UG307 actual (${tot.revisar} desinscripción(es) más a revisar por NRC que faltan respecto del corte): ver la columna "${RC_VER_}" en las hojas 2 a 5 y 7`]);
  rcBlock_(sh, kr + 1, ['Indicador', 'Valor', 'Comentario'].concat(['', '', '', '', '', '']).slice(0, 3), [], {});
  const kRange = sh.getRange(kr + 2, 1, kpi.length, 3);
  kRange.setValues(kpi.map(k => [k[0], typeof k[1] === 'string' && k[1].charAt(0) === '=' ? '' : k[1], k[2]]))
    .setBorder(true, true, true, true, true, true, '#bfbfbf', SpreadsheetApp.BorderStyle.SOLID);
  kpi.forEach((k, i) => { if (typeof k[1] === 'string' && k[1].charAt(0) === '=') sh.getRange(kr + 2 + i, 2).setFormula(k[1]); });
  sh.getRange(kr + 2, 2, kpi.length, 1).setFontWeight('bold').setHorizontalAlignment('center').setNumberFormat('#,##0');
  sh.getRange(kr + 2, 3, kpi.length, 1).setFontColor('#595959');

  /* 0 LÉEME */
  sh = S.LEE;
  [14, 22, 14, 14, 16, 12, 12, 24, 10, 10, 10, 10].forEach((w, j) => sh.setColumnWidth(j + 1, w * 7));
  rcTitleBlock_(sh, `Auditoría de toma de ramos ${per} · Reporte de cierre para el equipo`, null, 12);
  row = 3;
  const P = (t, o) => rcPara_(sh, row++, t, Object.assign({ width: 12 }, o || {}));
  const H = t => P(t, { bold: true, size: 11, color: RC_COLOR_.navy });
  H('Para qué sirve');
  P(`Este archivo dice qué hacer con cada alumno y curso que dejó la auditoría al cierre de la toma de ramos (${Utilities.formatDate(ahora, tz, 'dd-MM-yyyy')}). ` +
    'Cada hoja es una lista de trabajo: se completa la fila y se marca el Estado. El avance se ve en la hoja 1.');
  H('Cómo usarlo');
  P('1. Ir a la hoja 1 PLAN DE ACCIÓN y revisar la celda C6 (fecha límite). Si está en rojo, escribir la fecha: sin ella los mensajes a estudiantes quedan incompletos.\n' +
    '2. Ejecutar los pasos en el orden de la hoja 1. El orden importa: primero desinscribir, después abrir cupos, después cambiar NRC.\n' +
    '3. En cada hoja, completar solo las columnas amarillas: Responsable, Estado (lista desplegable), Fecha y Observaciones.\n' +
    '4. Los pasos marcados "Requiere decisión" o "Requiere autorización" no se ejecutan sin el visto bueno de la jefatura de carrera.\n' +
    '5. Al terminar cada día, volver a ejecutar la auditoría y revisar CAMBIOS_DEL_DIA en el archivo de auditoría.', { height: 90 });
  H('Colores');
  P('Encabezado azul = dato de la auditoría (no editar). Encabezado y celdas amarillas = las completa el equipo. Estado verde = Hecho; amarillo = En curso; gris = No aplica. ' +
    'En la hoja 7, la acción sugerida va en verde (aprobar), amarillo (depende de cupos) o rojo (rechazar).');
  H('Ejemplo de una fila completada (hoja 3 CAMBIAR NRC)');
  rcBlock_(sh, row, ['RUT', 'Asignatura', 'NRC actual (eliminar)', 'NRC correcto (inscribir)', 'Responsable', 'Estado', 'Fecha', 'Observaciones'],
    [['12345678-9', 'MECANICA Y ONDAS', '5815', '7942', 'Nombre Apellido', 'Hecho', '19-12-2026', 'Cambio hecho en Banner']],
    { inputs: ['Responsable', 'Estado', 'Fecha', 'Observaciones'], zebra: false });
  sh.getRange(row + 1, 1, 1, 8).setFontStyle('italic').setFontColor('#595959');
  row += 3;
  H('Qué contiene cada hoja');
  const desc = [
    [RC_.PLAN, 'Pasos en orden, avance de cada uno y cifras clave. Aquí va la fecha límite.'],
    [RC_.DES, `${D.des.length} inscripciones a eliminar por requisitos faltantes o requisito en verano, con el mensaje listo para el estudiante.`],
    [RC_.MOV, `${D.mov.length} alumnos inscritos en el código de otro plan: pasar al NRC correcto.`],
    [RC_.FLX, `${D.flx.length} alumnos que solo cumplen por la lista flexible: siguen inscritos si se autoriza su carta.`],
    [RC_.MEN, `${D.men.length} casos de cursos de otra mención o fuera del plan: requieren decisión.`],
    [RC_.CUP, 'Cupos a abrir para las correcciones (A), cursos sobre capacidad (B) y NRC sin cupo para las solicitudes (C).'],
    [RC_.SOL, `${D.sol.length} solicitudes especiales pendientes con la respuesta sugerida.`],
    [RC_.BAJ, `${D.baj.length} cursos con baja inscripción, clasificados por acción.`],
    [RC_.OTR, 'Validados con CAPP adicional, topes de horario frecuentes y alertas de datos.']
  ];
  rcBlock_(sh, row, ['Hoja', 'Contenido'], [], {});
  sh.getRange(row, 2, 1, 11).merge();
  for (const [nm, de] of desc) {
    row++;
    rcLink_(sh.getRange(row, 1), nm, gid[nm]);
    sh.getRange(row, 1).setFontWeight('bold');
    sh.getRange(row, 2, 1, 11).merge().setValue(de).setWrap(true);
  }
  row += 2;
  H('Glosario');
  const glos = [
    ['NRC correcto', 'Sección del mismo curso con el código del plan de estudios del alumno (misma lista cruzada).'],
    ['Lista cruzada (LC)', 'Grupo de NRC con distinto código que se dictan juntos. Los cupos se pueden mover entre NRC de la misma LC sin cambiar el total.'],
    ['Requisito en verano', 'El alumno está cursando el requisito en verano. Según la regla vigente, igual se desinscribe.'],
    ['Flexibilidad', 'El alumno no cumple los requisitos de su plan, pero sí los de la lista flexible. Necesita carta por Banner y autorización de la Facultad.'],
    ['Sección paralela / alternativa', 'Paralela: otra sección del mismo curso en el mismo horario. Alternativa: otro horario o un curso equivalente.'],
    ['Cupos tras correcciones', 'Cupos libres del NRC después de desinscribir (hoja 2), cambiar NRC (hoja 3) y abrir los cupos de la tabla A (hoja 6).']
  ];
  for (const [g_, de] of glos) {
    sh.getRange(row, 1).setValue(g_).setFontWeight('bold').setVerticalAlignment('top').setWrap(true);
    sh.getRange(row, 2, 1, 11).merge().setValue(de).setWrap(true).setVerticalAlignment('top');
    sh.setRowHeight(row, 30); row++;
  }
  row++;
  P(`Fuente: ${ss.getName()} (auditoría de toma de ramos, Apps Script, repositorio AUDITORIA-TOMA-DE-RAMOS), ejecución del ${Utilities.formatDate(ahora, tz, 'dd-MM-yyyy HH:mm')}. ` +
    `Para incorporar casos nuevos o reabiertos: ejecutar la auditoría y luego el menú Auditoría > 4. Actualizar reporte de cierre. Se conserva lo completado y la columna "${RC_ACT_}" indica NUEVO, REABIERTO (vuelve a Pendiente) o Ya no aparece / Resuelto (la fila se mantiene). ` +
    `La columna "${RC_VER_}" revisa los casos marcados como hechos contra el UG307 cargado: si el alumno quedó sin el curso, en ambos NRC, sigue inscrito o no fue inscrito, el Estado vuelve a Pendiente. Cargar un UG307 posterior a los cambios en Banner antes de actualizar.`, { color: '#595959' });

  // Pestañas y orden
  S.LEE.setTabColor(RC_COLOR_.navy); S.PLAN.setTabColor('#c00000');
  for (const k of ['DES', 'MOV', 'FLX', 'MEN', 'CUP', 'SOL', 'BAJ', 'OTR']) S[k].setTabColor('#8ea9db');
  out.setActiveSheet(S.LEE);
  SpreadsheetApp.flush();
  if (localeOriginal && localeOriginal !== 'en_US') out.setSpreadsheetLocale(localeOriginal);
  SpreadsheetApp.flush();

  // Carpeta y copia .xlsx
  const file = DriveApp.getFileById(out.getId());
  let folder = null;
  if (actualizar) {
    try { folder = file.getParents().next(); } catch (e) { folder = null; }
  } else {
    try {
      folder = general.reporteCarpetaId ? DriveApp.getFolderById(general.reporteCarpetaId)
        : DriveApp.getFileById(ss.getId()).getParents().next();
      file.moveTo(folder);
    } catch (e) {
      D.avisos.push(`No se pudo mover el reporte a la carpeta (${e.message}); quedó en Mi unidad.`);
    }
  }
  let xlsxUrl = '';
  if (general.reporteXlsx) {
    try {
      const resp = UrlFetchApp.fetch(`https://docs.google.com/spreadsheets/d/${out.getId()}/export?format=xlsx`,
        { headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` }, muteHttpExceptions: true });
      if (resp.getResponseCode() !== 200) throw new Error(`HTTP ${resp.getResponseCode()}`);
      const blob = resp.getBlob().setName(actualizar ? `${out.getName()} (actualizado ${Utilities.formatDate(ahora, tz, 'yyyy-MM-dd HH.mm')}).xlsx` : `${nombre}.xlsx`);
      const x = folder ? folder.createFile(blob) : DriveApp.createFile(blob);
      xlsxUrl = x.getUrl();
    } catch (e) {
      D.avisos.push(`No se pudo crear la copia .xlsx (${e.message}); se puede descargar desde Archivo > Descargar.`);
    }
  }
  return { url: out.getUrl(), id: out.getId(), xlsxUrl, avisos: D.avisos,
    resumen: actualizar ? `Cambios: ${resumenAct}.` : '' };
}

/* =========================
   UTILIDADES DE E/S
========================= */
function writeTable_(ss, name, header, rows) {
  const sh = getOrCreateSheet_(ss, name);
  sh.clearContents();
  const values = [header].concat(rows.map(r => {
    const out = r.slice(0, header.length);
    while (out.length < header.length) out.push('');
    return out;
  }));
  sh.getRange(1, 1, values.length, header.length).setValues(values);
  sh.getRange(1, 1, 1, header.length).setFontWeight('bold');
  sh.setFrozenRows(1);
  return sh;
}

function hideSheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (sh && !sh.isSheetHidden()) sh.hideSheet();
}

function headerIndex_(headerRow) {
  const m = new Map();
  for (let i = 0; i < headerRow.length; i++) {
    const key = asText_(headerRow[i]).trim().toUpperCase();
    if (key && !m.has(key)) m.set(key, i);
  }
  return m;
}

function mustCol_(headerMap, name) {
  const key = name.trim().toUpperCase();
  if (!headerMap.has(key)) throw new Error(`Falta columna requerida "${name}"`);
  return headerMap.get(key);
}

function mustColOneOf_(headerMap, candidates) {
  const idx = findColOneOf_(headerMap, candidates);
  if (idx === null) throw new Error(`Falta columna requerida (alguna de): ${candidates.join(', ')}`);
  return idx;
}

function findColOneOf_(headerMap, candidates) {
  for (const c of candidates) {
    const key = c.trim().toUpperCase();
    if (headerMap.has(key)) return headerMap.get(key);
  }
  return null;
}

function mustGetSheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error(`No existe hoja: "${name}"`);
  return sh;
}

function getOrCreateSheet_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

/* =========================
   FECHAS
========================= */
function runDate_() {
  return new Date();
}

function dateKey_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function toDateKey_(v) {
  if (v instanceof Date) return dateKey_(v);
  const s = asText_(v).trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : s;
}

function daysBetween_(fromKey, toKey) {
  const a = Date.UTC(+fromKey.slice(0, 4), +fromKey.slice(5, 7) - 1, +fromKey.slice(8, 10));
  const b = Date.UTC(+toKey.slice(0, 4), +toKey.slice(5, 7) - 1, +toKey.slice(8, 10));
  if (isNaN(a) || isNaN(b)) return 0;
  return Math.round((b - a) / 86400000);
}

/* =========================
   NORMALIZACIÓN
========================= */
function asText_(v) {
  if (v === null || v === undefined) return '';
  return String(v);
}

function cleanRut_(v) {
  let s = asText_(v).trim();
  if (!s) return '';
  if (s.endsWith('.0')) s = s.slice(0, -2);
  return s.toUpperCase().replace(/[^0-9K]/g, '');
}

function cleanCatalog_(v) {
  let s = asText_(v).trim();
  if (s.endsWith('.0')) s = s.slice(0, -2);
  return s;
}

function catalogNumber_(v) {
  const s = cleanCatalog_(v);
  return /^\d{6}$/.test(s) ? Number(s) : NaN;
}

function cleanCode_(v) {
  return asText_(v).replace(/ /g, ' ').trim().toUpperCase().replace(/\s+/g, '');
}

function cleanNrc_(v) {
  let s = asText_(v).trim();
  if (!s) return '';
  if (s.endsWith('.0')) s = s.slice(0, -2);
  return s;
}

function normalizeTitle_(s) {
  return asText_(s).toUpperCase().trim()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function normalizeHeaderToken_(v) {
  return asText_(v).trim().toUpperCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ');
}

function toNumberStrict_(v) {
  if (v === null || v === undefined || v === '') return NaN;
  if (typeof v === 'number') return v;
  const m = String(v).replace(',', '.').match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : NaN;
}

function splitList_(v) {
  return asText_(v).split(/[,;|/]+/).map(x => x.trim()).filter(Boolean);
}

function parseListSet_(v) {
  return new Set(splitList_(v).map(x => x.toUpperCase()));
}

function stopwordsSet_() {
  if (!STOPWORDS_) STOPWORDS_ = new Set(['DE', 'LA', 'Y', 'E', 'AL', 'A', 'EL', 'LOS', 'LAS', 'DEL', 'PARA', 'EN', 'I', 'II', 'III']);
  return STOPWORDS_;
}
let STOPWORDS_ = null;

function unique_(arr) {
  return Array.from(new Set(arr));
}

function incMap_(m, k) {
  m.set(k, (m.get(k) || 0) + 1);
}

function sortedEntries_(m) {
  return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
}

/* =========================
   SPLITTERS / LEVENSHTEIN
========================= */
function splitTopLevelOr_(s) {
  const parts = [];
  let buf = '';
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (depth === 0 && s.substring(i, i + 3).toLowerCase() === ' o ') {
      parts.push(buf);
      buf = '';
      i += 2;
      continue;
    }
    buf += ch;
  }
  parts.push(buf);
  return parts;
}

function splitTopLevel_(s, sep) {
  const parts = [];
  let buf = '';
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (depth === 0 && ch === sep) { parts.push(buf); buf = ''; continue; }
    buf += ch;
  }
  parts.push(buf);
  return parts;
}

function trimOuterParens_(s) {
  let t = asText_(s).trim();
  if (t.startsWith('(') && t.endsWith(')')) t = t.slice(1, -1).trim();
  return t;
}

function levenshteinSimilarity_(a, b) {
  return 1 - levenshteinDistance_(a, b) / Math.max(a.length, b.length, 1);
}

function levenshteinDistance_(a, b) {
  const n = a.length, m = b.length;
  if (n === 0) return m;
  if (m === 0) return n;
  const dp = new Array(m + 1);
  for (let j = 0; j <= m; j++) dp[j] = j;
  for (let i = 1; i <= n; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= m; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[m];
}
