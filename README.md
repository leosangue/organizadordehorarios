# CEDI Agenda

**Calendario escolar para los alumnos de preparatoria del Centro de Desarrollo Integral Arboledas (CEDI).**

CEDI Agenda reúne el horario de clases, las fechas de entrega y los pendientes de cada alumno. Al registrarse, el alumno elige su grupo y la página carga automáticamente las materias de la semana. Así puede planear sus actividades desde el primer día sin capturar cada clase a mano.

## Un horario compartido y una agenda personal

Dos alumnos de 5C ven las mismas clases, pero cada uno organiza su tiempo por separado. Si uno reserva una hora para repasar antes de un examen, solo él ve ese evento, su descripción y su recordatorio. También puede consultar el horario de otro grupo sin cambiar el grupo de su perfil.

La versión actual incluye **300 bloques de clase de 10 grupos** de primero, tercero y quinto semestre. Los datos provienen del [horario del CEDI de agosto a diciembre de 2026](src/assets/horarioscedi.pdf). El calendario repite el horario semanal sin descontar vacaciones ni días festivos.

## El calendario

| Vista | Qué muestra |
| --- | --- |
| Día | Las 24 horas del día, con las clases y los eventos ordenados por hora de inicio. |
| Semana | Los siete días de lunes a domingo, para comparar horarios e identificar espacios libres. |
| Mes | El total de actividades visibles de cada fecha y un punto azul en los días con eventos propios. |

Las categorías **Clase**, **Tarea**, **Examen** y **Personal** tienen colores y filtros independientes. Al crear o editar un evento, la agenda avisa si coincide con otra actividad, incluso cuando su categoría está oculta. El alumno decide si conserva el empalme o cambia la hora.

Los recordatorios aparecen dentro de la página y, con permiso del usuario, también como notificaciones del navegador. Requieren que la agenda permanezca abierta.

## Organización del estudio

El calendario indica **cuándo** ocurre una actividad y el tablero **Kanban** muestra **qué falta por hacer**. Por ejemplo, la fecha de exposición de un proyecto puede estar en el calendario, mientras que investigar, preparar las diapositivas y ensayar son tareas independientes en el tablero.

- **Kanban** organiza los pendientes en tres columnas llamadas *Por hacer*, *En proceso* y *Completado*.
- **Deep Work** combina las tareas pendientes del tablero con un temporizador de concentración de 1 a 60 minutos. El reloj sigue corriendo al cambiar de sección.
- **Racha de progreso** cuenta los días consecutivos en que el alumno completa al menos una tarea, según la hora de Ciudad de México.

## Cómo está construido

La interfaz está desarrollada con **React**, **JavaScript** y **CSS**, y se adapta a computadoras y celulares. **Vite** prepara la aplicación para su publicación en **Vercel**.

La [API de la agenda](api/agenda.js) identifica al alumno mediante una cookie de sesión y verifica la propiedad de sus datos en el servidor. [PostgreSQL en Neon](schema.sql) almacena los horarios y las categorías compartidas, además de las cuentas, los eventos, las tareas y el progreso de cada alumno.

## Equipo

Proyecto de la materia de **Desarrollo Web** de quinto semestre del CEDI, desarrollado por **Leonardo Sandoval Guevara, Gauss, Iván y Heriberto**.
