# CEDI Agenda

Calendario en React para alumnos de preparatoria del CEDI. Al elegir grupo durante el registro, el alumno recibe su horario sin capturar las clases una por una. Puede añadir tareas, exámenes y actividades privadas, consultar fechas y comparar horarios de otros grupos.

## Publicar en Vercel

1. Abre el proyecto existente de Vercel conectado a https://github.com/leosangue/organizadordehorarios. En Storage, conecta una base PostgreSQL de Neon mediante Marketplace. Habilita Production. Para Preview usa una rama separada de la base.
2. Verifica en Settings → Environment Variables que exista DATABASE_URL o POSTGRES_URL en Production. Usa la conexión agrupada de Neon con TLS. Nunca uses el prefijo VITE_ para credenciales.
3. En Neon, selecciona la rama y base de producción. Pega todo el contenido de schema.sql en SQL Editor y pulsa Run. El script crea las tablas si faltan y se puede repetir. Haz lo mismo para cada base independiente.
4. En Vercel usa Vite, la raíz del repositorio, Node 22.12+ o 24, npm run build y dist. La carpeta api se publica como función del servidor. Comprueba que main sea la rama de producción.
5. Sube los cambios a main. Si conectaste la base después de la publicación, vuelve a desplegar desde Deployments → Redeploy. Abre el dominio de producción y prueba el registro y la agenda en una ventana privada. Si aparece un error de conexión, comprueba el entorno, la rama de Neon y los registros de la función.
6. No hay cuenta de demostración. Las cuentas del prototipo solo existían en cada navegador. Se requiere registro nuevo. Antes del cambio, anota los eventos propios que quieras volver a capturar. La aplicación no importa ni borra el almacenamiento antiguo. Tras rescatar los datos, borra los datos del sitio antiguo en cada navegador compartido porque incluían contraseñas en texto plano. Usa una contraseña nueva.

## Desarrollo y pruebas

Usa Node 22.12+ o 24. Crea una base PostgreSQL de desarrollo, ejecuta schema.sql en ella y guarda su conexión en .env.local como DATABASE_URL=postgresql://usuario:clave@localhost:5432/cedi. Sustituye los datos de ejemplo. El archivo está excluido de Git.

Ejecuta npm ci y npm run dev. La aplicación local incluye la API. Para verificar el proyecto usa npm run lint, npm test y npm run build. Para incluir la prueba de privacidad, con el servidor en ejecución y una base de pruebas usa TEST_URL=http://localhost:5173 npm test en otra terminal. Ajusta el puerto si cambia. La prueba registra dos cuentas ficticias. No apuntes a producción.

## Estructura

- src/main.jsx monta React y admite /crear-cuenta.
- src/OrganizerApp.jsx controla formularios, sesión y calendario. GroupSelect.jsx comparte el selector entre el registro y la consulta de horarios. El cambio de consulta es temporal.
- src/cediSchedules.js contiene los diez grupos del PDF de agosto a diciembre de 2026. Se repite el patrón semanal sin descontar vacaciones ni festivos. Actualiza los horarios al cambiar de semestre.
- src/classes.js adapta las clases al formato de la agenda. src/agenda.js filtra por fecha y ordena por hora. src/dates.js arma la cuadrícula de lunes a domingo.
- src/api.js comunica React con api/agenda.js. El servidor identifica al usuario por una cookie HttpOnly de siete días. La cuenta enviada por la pantalla solo detecta cambios de sesión. Las consultas usan el usuario autenticado. server/password.js usa scrypt con una sal aleatoria.
- schema.sql crea usuarios, sesiones y eventos. Las tablas cedi_categories y cedi_schedules almacenan los catálogos compartidos. cedi_tasks y cedi_progress se consultan por usuario.

## Demostración de la rúbrica

Explica a quién ayuda la agenda y qué evita capturar. Registra dos cuentas ficticias del mismo grupo. Muestra un día hábil y un domingo, las flechas, Hoy y la consulta de otro grupo. Abre y cancela el formulario. Intenta una hora final anterior al inicio, corrígela y guarda una tarea. Recarga la página. Cambia de cuenta y demuestra que las clases coinciden y la tarea es privada. Vuelve a la primera cuenta y elimina la tarea.

La tabla de evaluación asigna 80 % a la participación individual, 5 % a la justificación, 10 % a la demostración en vivo y 5 % al diseño. Cada integrante debe realizar, probar y explicar su propia aportación. Entreguen el ZIP actualizado, el enlace del repositorio y el enlace público de producción.

## Actualización de calendario y estudio

Si ya tienes la versión anterior, ejecuta el nuevo schema.sql completo en la misma base de Neon antes de desplegar. Usa una transacción, añade columnas sin borrar eventos y actualiza las cuatro categorías y las 300 clases por grupo, día y hora. No ejecutes DROP TABLE. Para regenerar los datos tras editar los catálogos locales, ejecuta node scripts/schedules.mjs y revisa el cambio en schema.sql. Si se retiran bloques horarios completos hay que retirar sus filas anteriores por separado.

Consulta Manual.txt para el recorrido de usuario. PlannerViews.jsx muestra los intervalos, planner.js calcula empalmes, rachas y avisos, Reminders.jsx gestiona los permisos y Study.jsx comparte tareas entre Kanban y Deep Work. El servidor actualiza cada tarea y su registro de progreso en una operación SQL. El temporizador es temporal y los recordatorios requieren la web abierta.
