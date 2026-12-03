# TaskPilot Personal

## Contexto general, especificación funcional, requisitos técnicos y criterios de aceptación

**Tipo de proyecto:** Aplicación web personal de productividad\
**Backend:** Java + Spring Boot\
**Frontend:** React + Vite\
**Base de datos:** MySQL\
**Infraestructura objetivo:** AWS EC2\
**Contenedores:** Docker\
**CI/CD:** Jenkins + GitHub\
**Infraestructura como código:** Terraform (IaC)\
**Acceso público:** DuckDNS + Nginx como proxy inverso + HTTPS mediante
Certbot\
**Funcionalidad opcional:** PWA instalable con soporte de interfaz
offline

------------------------------------------------------------------------

# 1. Contexto y visión del proyecto

## 1.1 Nombre

**TaskPilot Personal --- Organizador personal de tareas y metas.**

## 1.2 Descripción

TaskPilot Personal es una aplicación web que permite a una persona
organizar sus actividades y pendientes, definir metas a corto y mediano
plazo, dar seguimiento a su progreso y consultar resúmenes de
productividad.

La aplicación centraliza en un solo lugar las tareas diarias, las metas
diarias, semanales y mensuales, las categorías personales, las fechas
límite y el historial de actividades. Su objetivo es que el usuario
pueda identificar qué necesita hacer, qué es prioritario, qué ha
completado y cuánto ha avanzado respecto a sus objetivos.

TaskPilot no debe convertirse en una plataforma empresarial compleja ni
depender de servicios externos para sus funciones esenciales. La primera
versión debe ser clara, práctica y alcanzable, pero contar con
suficiente profundidad funcional y técnica para demostrar desarrollo
full-stack, seguridad, pruebas, automatización y despliegue DevOps.

## 1.3 Problemática

Las personas suelen distribuir sus pendientes entre notas, mensajes,
calendarios y distintas aplicaciones. Esto puede provocar que olviden
actividades, pierdan de vista sus prioridades, no den seguimiento a sus
objetivos y desconozcan cuánto han avanzado durante una semana o un mes.

## 1.4 Solución propuesta

TaskPilot Personal ofrece un espacio centralizado para:

-   Registrar, organizar, priorizar y completar tareas.
-   Definir metas diarias, semanales y mensuales.
-   Relacionar tareas con metas.
-   Consultar un dashboard con el estado del día.
-   Revisar resúmenes y estadísticas de productividad.
-   Consultar un historial de actividades.
-   Mantener los datos privados para cada cuenta.

## 1.5 Objetivo general

Desarrollar y desplegar una aplicación web segura y usable que permita a
los usuarios administrar sus tareas y metas personales, medir su
progreso y consultar resúmenes de productividad, utilizando React,
Spring Boot y MySQL, e implementando un proceso DevOps con GitHub,
Jenkins, Docker, Terraform y AWS EC2.

## 1.6 Objetivos específicos

1.  Implementar registro, inicio de sesión y control de acceso basado en
    roles.
2.  Permitir la administración de tareas personales.
3.  Permitir la creación y seguimiento de metas diarias, semanales y
    mensuales.
4.  Relacionar tareas con metas y calcular su progreso.
5.  Mostrar información resumida y estadísticas útiles.
6.  Garantizar que cada usuario solamente pueda consultar y modificar su
    propia información.
7.  Crear pruebas automatizadas para validar el funcionamiento.
8.  Automatizar la integración y despliegue mediante Jenkins y webhooks.
9.  Desplegar los componentes en AWS EC2 mediante Docker.
10. Gestionar la infraestructura mediante código.
11. Publicar la aplicación con dominio y HTTPS.
12. Implementar, como punto opcional, una PWA instalable que indique
    claramente cuándo no hay conexión.

## 1.7 Alcance

El alcance incluye una aplicación web responsive para uso personal, una
API REST, persistencia en MySQL, seguridad, pruebas, contenedores,
automatización CI/CD, infraestructura como código y publicación mediante
HTTPS.

No son necesarios para la primera versión:

-   Integración con Google Calendar.
-   Inteligencia artificial.
-   Sincronización con aplicaciones de terceros.
-   Aplicación móvil nativa.
-   Notificaciones push.
-   Colaboración entre usuarios en las mismas tareas.
-   Integración con servicios de pago.

Estas funciones pueden considerarse ampliaciones futuras y no deben
retrasar los requisitos obligatorios.

------------------------------------------------------------------------

# 2. Usuarios, roles y permisos

Aunque TaskPilot está pensado para productividad personal, debe cumplir
el requisito de contar con un mínimo de dos roles y un usuario
SuperAdmin. Se propone implementar tres roles.

## 2.1 USER

Es el usuario normal de la aplicación.

Puede:

-   Iniciar y cerrar sesión.
-   Consultar y actualizar su perfil permitido.
-   Crear, consultar, editar y eliminar sus propias tareas.
-   Marcar sus tareas como completadas o pendientes.
-   Crear, consultar, editar y eliminar sus propias metas.
-   Relacionar sus tareas con sus metas.
-   Administrar sus categorías personales.
-   Consultar su dashboard, estadísticas e historial.
-   Configurar preferencias personales disponibles.

No puede:

-   Consultar tareas, metas o categorías privadas de otras cuentas.
-   Administrar roles.
-   Crear o modificar cuentas administrativas.
-   Consultar información privada de otros usuarios.

## 2.2 ADMIN

Rol de administración operativa.

Puede:

-   Consultar el listado de usuarios.
-   Activar, desactivar o bloquear cuentas, según las reglas definidas.
-   Consultar información administrativa necesaria para operar el
    sistema.
-   Gestionar catálogos globales si se decide que existan.
-   Consultar métricas generales de uso que no expongan información
    personal innecesaria.

No debe tener acceso automático al contenido privado de tareas y metas
de todos los usuarios. Cualquier acceso administrativo excepcional debe
estar justificado, limitado y protegido.

## 2.3 SUPERADMIN

Es el usuario principal de administración y debe existir al entregar el
sistema.

Puede:

-   Crear, consultar, editar y desactivar usuarios.
-   Asignar roles.
-   Administrar los catálogos principales.
-   Administrar categorías globales, si existen.
-   Consultar el estado general de la aplicación.
-   Gestionar parámetros administrativos permitidos.

El SuperAdmin no debe poder asignar privilegios superiores a los
permitidos por las reglas del sistema ni eliminar el último SuperAdmin
activo.

## 2.4 Matriz de permisos propuesta

  -----------------------------------------------------------------------------
  Funcionalidad                      USER              ADMIN         SUPERADMIN
  -------------------- ------------------ ------------------ ------------------
  Iniciar/cerrar                       Sí                 Sí                 Sí
  sesión                                                     

  Gestionar sus tareas                 Sí          No aplica          No aplica

  Gestionar sus metas                  Sí          No aplica          No aplica

  Gestionar sus                        Sí          No aplica          No aplica
  categorías                                                 
  personales                                                 

  Consultar su                         Sí          No aplica          No aplica
  dashboard                                                  

  Consultar listado                    No                 Sí                 Sí
  administrativo de                                          
  usuarios                                                   

  Activar/desactivar                   No Sí, según política                 Sí
  usuarios                                                   

  Asignar roles                        No                 No                 Sí

  CRUD de catálogos                    No     Según política                 Sí
  globales                                                   

  Consultar datos                      No     No por defecto     No por defecto
  privados de otros                                          
  usuarios                                                   
  -----------------------------------------------------------------------------

**Nota de diseño:** La aplicación debe separar el rol administrativo del
acceso a los datos personales. Las reglas de propiedad de los registros
se deben validar en el backend, no solamente ocultando botones en React.

------------------------------------------------------------------------

# 3. Requisitos funcionales

Los siguientes requisitos describen lo que el sistema debe hacer. Cada
requisito debe poder probarse y demostrarse.

## RF-01. Registro de usuarios

El sistema debe permitir crear una cuenta de usuario.

Datos mínimos:

-   Nombre.
-   Correo electrónico.
-   Contraseña.
-   Confirmación de contraseña en el frontend.

Reglas:

-   El correo debe tener formato válido.
-   El correo debe ser único.
-   La contraseña debe cumplir una política mínima definida.
-   La contraseña nunca debe almacenarse en texto plano.
-   El usuario registrado debe recibir el rol USER por defecto.
-   El registro público nunca debe permitir elegir ADMIN o SUPERADMIN.

**Criterios de aceptación:**

-   Un registro válido crea una cuenta.
-   Un correo duplicado es rechazado.
-   Datos inválidos producen mensajes claros.
-   La contraseña almacenada está cifrada mediante BCrypt.
-   Un usuario nuevo no puede asignarse privilegios administrativos.

## RF-02. Inicio y cierre de sesión

El sistema debe permitir autenticar usuarios mediante correo y
contraseña.

Requisitos:

-   Autenticación implementada en Spring Boot.
-   Contraseñas verificadas con BCrypt.
-   Emisión de token JWT después de autenticar correctamente.
-   Validación del token en endpoints protegidos.
-   Manejo de token expirado o inválido.
-   Cierre de sesión en el frontend y eliminación segura del estado de
    autenticación.
-   Rutas protegidas en React como complemento de la seguridad del
    backend.

**Criterios de aceptación:**

-   Credenciales correctas permiten ingresar.
-   Credenciales incorrectas no permiten ingresar.
-   Un endpoint privado rechaza solicitudes sin token.
-   Un token inválido o expirado es rechazado.
-   El frontend redirige a login cuando la sesión deja de ser válida.

## RF-03. Gestión de perfil

El usuario podrá consultar y modificar los datos personales permitidos,
como nombre y preferencias.

No se permitirá que un usuario cambie su rol desde su perfil.

## RF-04. Gestión de tareas

El usuario podrá crear, consultar, editar y eliminar sus tareas.

Campos recomendados:

-   Identificador.
-   Usuario propietario.
-   Título.
-   Descripción.
-   Fecha de creación.
-   Fecha límite.
-   Prioridad.
-   Estado.
-   Categoría.
-   Fecha de finalización, cuando corresponda.

Estados propuestos:

-   PENDING: pendiente.
-   IN_PROGRESS: en progreso.
-   COMPLETED: completada.
-   CANCELLED: cancelada.

Prioridades:

-   LOW: baja.
-   MEDIUM: media.
-   HIGH: alta.

Operaciones:

-   Crear tarea.
-   Consultar listado.
-   Consultar detalle.
-   Editar tarea.
-   Eliminar tarea.
-   Cambiar estado.
-   Marcar como completada.
-   Filtrar por fecha, estado, prioridad y categoría.
-   Buscar por título.
-   Ordenar por fecha límite o prioridad.

**Criterios de aceptación:**

-   El usuario puede crear una tarea válida.
-   Los campos obligatorios se validan.
-   El usuario puede editar sus propias tareas.
-   El usuario puede completar una tarea.
-   Una tarea completada registra su fecha de finalización.
-   Los filtros devuelven los resultados esperados.
-   Un usuario no puede consultar, modificar ni eliminar tareas ajenas,
    aunque conozca su ID.

## RF-05. Gestión de categorías

Las categorías permiten organizar tareas, por ejemplo:

-   Trabajo.
-   Estudio.
-   Personal.
-   Salud.
-   Ejercicio.
-   Hogar.
-   Finanzas.
-   Otros.

Se recomienda permitir categorías personales creadas por cada usuario y,
si se necesita cumplir el CRUD administrativo de catálogos, un catálogo
global administrado por SuperAdmin.

Campos recomendados:

-   ID.
-   Nombre.
-   Descripción opcional.
-   Color.
-   Propietario, cuando sea personal.
-   Indicador de categoría global, cuando corresponda.
-   Estado activo/inactivo.

**Criterios de aceptación:**

-   El usuario puede administrar sus categorías personales.
-   El sistema impide nombres duplicados según la regla elegida.
-   El usuario no puede modificar categorías personales de otra cuenta.
-   SuperAdmin puede administrar el catálogo global.
-   No se deben eliminar categorías que estén siendo utilizadas sin una
    política definida.

## RF-06. Gestión de metas

El usuario podrá crear metas personales de distintos periodos.

Tipos de meta:

-   DAILY: diaria.
-   WEEKLY: semanal.
-   MONTHLY: mensual.

Campos recomendados:

-   ID.
-   Usuario propietario.
-   Título.
-   Descripción.
-   Tipo de periodo.
-   Fecha de inicio.
-   Fecha de fin.
-   Estado.
-   Fecha de creación.
-   Fecha de cumplimiento, cuando aplique.

Estados sugeridos:

-   ACTIVE.
-   COMPLETED.
-   PAUSED.
-   CANCELLED.

Ejemplos:

-   Diaria: estudiar 30 minutos.
-   Semanal: completar tres módulos de un curso.
-   Mensual: terminar un curso de Spring Boot.

Operaciones:

-   Crear meta.
-   Consultar metas.
-   Editar meta.
-   Eliminar meta.
-   Cambiar estado.
-   Consultar avance.
-   Filtrar por periodo y estado.

**Criterios de aceptación:**

-   El usuario puede crear metas de los tres periodos.
-   Las fechas deben ser coherentes.
-   Una meta completada debe reflejar su estado.
-   El usuario solo puede gestionar sus propias metas.
-   Las metas vencidas deben identificarse correctamente sin alterar
    silenciosamente su historial.

## RF-07. Relación entre tareas y metas

El usuario podrá asociar tareas con una o más metas, de acuerdo con la
regla de negocio que se elija. Para simplificar el desarrollo inicial,
se recomienda permitir que una tarea contribuya a una meta principal; la
relación puede ampliarse después.

El progreso debe calcularse a partir de las tareas asociadas.

Fórmula inicial:

`progreso = (tareas completadas asociadas / total de tareas asociadas) * 100`

Reglas:

-   Si una meta no tiene tareas asociadas, mostrar "Sin tareas
    asociadas" o 0 %, según la decisión de interfaz.
-   Evitar división entre cero.
-   Las tareas canceladas no deben contarse como completadas.
-   Al completar o reabrir una tarea, recalcular el progreso.
-   La meta debe pertenecer al mismo usuario que la tarea asociada.

**Criterios de aceptación:**

-   Se puede asociar una tarea propia a una meta propia.
-   No se puede relacionar información de usuarios distintos.
-   El progreso cambia al completar o reabrir tareas.
-   El porcentaje nunca es menor que 0 % ni mayor que 100 %.

## RF-08. Dashboard / Mi día

El dashboard es la pantalla principal después del login.

Debe mostrar:

-   Saludo y fecha actual.
-   Total de tareas del día.
-   Tareas completadas.
-   Tareas pendientes.
-   Tareas vencidas.
-   Porcentaje de cumplimiento diario.
-   Tareas prioritarias.
-   Metas activas de la semana.
-   Metas activas del mes.
-   Acceso rápido para crear tarea.
-   Acceso rápido para crear meta.
-   Resumen visual de progreso.

**Criterios de aceptación:**

-   La información corresponde al usuario autenticado.
-   Los conteos coinciden con las tareas almacenadas.
-   Los datos se actualizan al completar o crear tareas.
-   Si no existen tareas, se muestra un estado vacío útil y no un error.
-   La pantalla funciona en escritorio y móvil.

## RF-09. Resumen diario

El usuario podrá consultar un resumen del día con:

-   Tareas programadas.
-   Tareas completadas.
-   Tareas pendientes.
-   Tareas vencidas.
-   Porcentaje de cumplimiento.
-   Metas diarias y su avance.

El resumen debe usar una definición consistente de "tarea del día", por
ejemplo, tareas cuya fecha límite corresponde al día seleccionado.

## RF-10. Resumen semanal

El usuario podrá consultar:

-   Tareas completadas durante la semana.
-   Tareas pendientes al cierre o al momento de consulta.
-   Tareas vencidas.
-   Porcentaje de cumplimiento.
-   Metas semanales activas.
-   Progreso de cada meta.
-   Comparación por día de la semana.

La aplicación debe definir claramente si la semana comienza el lunes o
el domingo y utilizar la misma regla en todos los reportes.

## RF-11. Resumen mensual

El usuario podrá consultar:

-   Total de tareas creadas en el periodo.
-   Total de tareas completadas.
-   Total de tareas pendientes.
-   Total de tareas vencidas.
-   Porcentaje de cumplimiento.
-   Metas mensuales y su avance.
-   Gráfica de actividad por semana o día.
-   Categorías con mayor actividad.

Los reportes deben filtrar por el usuario autenticado y por el periodo
seleccionado.

## RF-12. Historial

El usuario podrá consultar tareas completadas y actividades anteriores.

Debe permitir filtros por:

-   Rango de fechas.
-   Categoría.
-   Estado.
-   Prioridad.

El historial debe distinguir entre una tarea completada y una tarea
eliminada. Si se requiere conservar evidencia de eliminaciones,
implementar borrado lógico o un registro de auditoría.

## RF-13. Calendario

Como funcionalidad complementaria, mostrar las tareas en una vista de
calendario.

Al seleccionar una fecha se deben consultar las tareas correspondientes.
La vista puede comenzar con un calendario mensual sencillo y no necesita
sincronización externa.

## RF-14. Tareas recurrentes

Como ampliación recomendable, permitir configurar recurrencia:

-   Diaria.
-   Semanal.
-   Mensual.

Se debe definir cómo se generan las próximas ocurrencias y evitar crear
duplicados. Si el tiempo es limitado, esta funcionalidad puede dejarse
para una versión posterior.

## RF-15. Administración de usuarios y catálogos

SuperAdmin debe contar con pantallas para:

-   Listar usuarios.
-   Consultar detalle administrativo.
-   Crear usuarios administrativos si la política lo permite.
-   Editar datos permitidos.
-   Activar o desactivar cuentas.
-   Asignar roles.
-   Administrar categorías globales u otros catálogos principales.

Debe existir al menos un usuario SuperAdmin inicial, creado mediante un
mecanismo seguro de inicialización o despliegue. No se deben publicar
credenciales predeterminadas en el repositorio.

------------------------------------------------------------------------

# 4. Requisitos no funcionales

## RNF-01. Seguridad

-   Autenticación obligatoria para las funciones privadas.
-   Contraseñas cifradas con BCrypt.
-   Autorización por roles.
-   Validación de propiedad de los registros.
-   Validación de entradas en backend.
-   Protección de endpoints.
-   Manejo seguro de errores.
-   No exponer contraseñas, tokens ni secretos en logs.
-   No almacenar secretos en el repositorio.
-   Uso de HTTPS en el despliegue público.
-   Política de CORS restringida a los orígenes necesarios.
-   Consultas parametrizadas mediante JPA/Hibernate.
-   Protección frente a asignación masiva: no aceptar rol o propietario
    arbitrario desde DTO públicos.
-   Limitar intentos de autenticación si el alcance lo permite.

## RNF-02. Usabilidad y accesibilidad

-   Interfaz consistente.
-   Navegación sencilla.
-   Diseño responsive.
-   Formularios con etiquetas y mensajes de error.
-   Contraste y tamaños de texto legibles.
-   Estados vacíos claros.
-   Confirmación antes de operaciones destructivas.
-   Acciones frecuentes accesibles en pocos pasos.
-   Indicadores visuales de prioridad y estado.
-   No depender únicamente del color para comunicar información.

## RNF-03. Rendimiento y confiabilidad

-   Consultas paginadas para listados extensos.
-   Índices para campos de búsqueda y relaciones frecuentes.
-   Manejo de errores de API consistente.
-   Validación de integridad referencial.
-   Configuración de conexión a MySQL mediante variables de entorno.
-   Registro de eventos técnicos sin filtrar información sensible.

## RNF-04. Mantenibilidad

-   Código organizado por responsabilidades.
-   Separación entre controladores, servicios, repositorios, entidades y
    DTOs.
-   Componentes React reutilizables.
-   Convenciones de nombres consistentes.
-   README actualizado.
-   Historial de commits creíble y progresivo.
-   Pruebas automatizadas.
-   Configuración separada por ambiente.

## RNF-05. Compatibilidad

-   Interfaz usable en navegadores modernos.
-   Diseño adaptable a escritorio, tablet y móvil.
-   Manejo correcto de fechas y zona horaria.
-   La aplicación debe mostrar claramente los errores de conexión.

## RNF-06. HTTPS

Todo proyecto debe ejecutarse bajo HTTPS en el acceso público, conforme
a la rúbrica. La terminación TLS se realizará en el proxy inverso Nginx,
con certificados administrados por Certbot.

## RNF-07. Variables y credenciales

Las variables de entorno de los proyectos y las credenciales de GitHub
deben manejarse como Credentials dentro de Jenkins, según la rúbrica.
Los archivos `.env` reales con secretos no deben versionarse. Se debe
proporcionar un `.env.example` con nombres de variables y valores de
ejemplo no sensibles.

------------------------------------------------------------------------

# 5. Requisitos técnicos y arquitectura

## 5.1 Tecnologías

### Frontend

-   React.
-   Vite.
-   JavaScript o TypeScript (se recomienda TypeScript si el equipo lo
    domina).
-   React Router.
-   Cliente HTTP como Axios o Fetch.
-   Librería de gráficas, si se necesita.
-   CSS Modules, Tailwind CSS o una estrategia consistente de estilos.
-   Validación de formularios.

### Backend

-   Java 21, si coincide con el entorno elegido.
-   Spring Boot.
-   Spring Web.
-   Spring Data JPA.
-   Spring Security.
-   Spring Validation.
-   Spring Boot Actuator, recomendable para health checks.
-   JWT.
-   BCrypt.
-   Maven.

### Base de datos

-   MySQL.
-   Migraciones de esquema con Flyway o Liquibase, recomendable.
-   Datos iniciales controlados para roles y SuperAdmin.

### DevOps e infraestructura

-   GitHub.
-   Jenkins.
-   Docker.
-   Docker Compose.
-   AWS EC2.
-   Terraform.
-   Nginx.
-   DuckDNS.
-   Certbot.

## 5.2 Arquitectura lógica

``` text
Usuario / Navegador
        |
        | HTTPS
        v
Dominio DuckDNS
        |
        v
Nginx (proxy inverso)
        |
        +----------------------+
        |                      |
        v                      v
React / Frontend          Spring Boot / API
                              |
                              | JPA
                              v
                            MySQL
```

El navegador debe acceder mediante el dominio y HTTPS. Nginx recibe las
solicitudes y las dirige al frontend o al backend según las rutas
configuradas.

Los contenedores internos no deben exponerse directamente a Internet. La
comunicación entre servicios debe realizarse mediante la red interna de
Docker.

## 5.3 Organización sugerida del repositorio

``` text
taskpilot-personal/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── routes/
│   │   └── utils/
│   ├── public/
│   ├── Dockerfile
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/.../
│   │   │   │   ├── config/
│   │   │   │   ├── security/
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   ├── repository/
│   │   │   │   ├── entity/
│   │   │   │   ├── dto/
│   │   │   │   ├── mapper/
│   │   │   │   └── exception/
│   │   │   └── resources/
│   │   └── test/
│   ├── Dockerfile
│   └── pom.xml
│
├── infra/
│   ├── terraform/
│   └── nginx/
│
├── deploy/
│   ├── docker-compose.yml
│   └── scripts/
│
├── Jenkinsfile
├── .env.example
├── .gitignore
└── README.md
```

La estructura puede adaptarse, pero debe conservar una separación clara
entre frontend, backend, infraestructura y despliegue.

## 5.4 Entidades de base de datos propuestas

### users

-   id
-   name
-   email
-   password_hash
-   role_id
-   enabled
-   created_at
-   updated_at

### roles

-   id
-   name

Valores iniciales: USER, ADMIN, SUPERADMIN.

### tasks

-   id
-   user_id
-   category_id
-   title
-   description
-   due_date
-   priority
-   status
-   completed_at
-   created_at
-   updated_at

### goals

-   id
-   user_id
-   title
-   description
-   period_type
-   start_date
-   end_date
-   status
-   created_at
-   updated_at

### goal_tasks

-   id
-   goal_id
-   task_id

La restricción de propiedad debe comprobar que la meta y la tarea
pertenecen al mismo usuario.

### categories

-   id
-   user_id nullable, según la estrategia de categorías globales y
    personales
-   name
-   description
-   color
-   active
-   created_at

Se pueden agregar tablas para preferencias, auditoría o recurrencias
cuando las funcionalidades correspondientes estén implementadas.

## 5.5 Reglas de negocio importantes

1.  Cada tarea debe tener un propietario.
2.  Cada meta debe tener un propietario.
3.  Un usuario solo puede operar sobre sus propios registros.
4.  Una tarea solo puede asociarse a una meta del mismo usuario.
5.  El progreso de una meta se calcula con base en sus tareas asociadas.
6.  Una tarea completada debe guardar la fecha de finalización.
7.  Reabrir una tarea debe retirar su condición de completada y
    actualizar el progreso.
8.  Los porcentajes deben permanecer entre 0 y 100.
9.  Las fechas de inicio y fin de una meta deben ser coherentes.
10. Los reportes deben usar periodos definidos de manera uniforme.
11. La zona horaria debe configurarse y documentarse.
12. La eliminación de categorías en uso debe tener una política
    definida.
13. Los roles no deben poder modificarse mediante los endpoints normales
    de perfil.
14. El último SuperAdmin activo no debe poder eliminarse o
    deshabilitarse accidentalmente.

------------------------------------------------------------------------

# 6. API REST propuesta

La API debe estar versionada, por ejemplo, bajo `/api/v1`.

## Autenticación

  Método   Endpoint                  Descripción
  -------- ------------------------- -------------------------------
  POST     `/api/v1/auth/register`   Registrar usuario
  POST     `/api/v1/auth/login`      Iniciar sesión
  GET      `/api/v1/auth/me`         Consultar usuario autenticado

El cierre de sesión debe invalidar o eliminar el estado del token según
la estrategia JWT seleccionada. Si se usa JWT completamente stateless,
documentar que el logout del cliente elimina el token y considerar una
lista de revocación si se requiere invalidación inmediata en servidor.

## Usuarios

  -----------------------------------------------------------------------------------
  Método                  Endpoint                            Descripción
  ----------------------- ----------------------------------- -----------------------
  GET                     `/api/v1/users/me`                  Consultar perfil

  PUT                     `/api/v1/users/me`                  Actualizar perfil

  GET                     `/api/v1/admin/users`               Listar usuarios

  GET                     `/api/v1/admin/users/{id}`          Consultar usuario

  PUT                     `/api/v1/admin/users/{id}`          Actualizar usuario

  PATCH                   `/api/v1/admin/users/{id}/status`   Activar/desactivar

  PATCH                   `/api/v1/admin/users/{id}/role`     Asignar rol, solo
                                                              SuperAdmin
  -----------------------------------------------------------------------------------

## Tareas

  Método   Endpoint                      Descripción
  -------- ----------------------------- ------------------------
  POST     `/api/v1/tasks`               Crear tarea
  GET      `/api/v1/tasks`               Listar tareas propias
  GET      `/api/v1/tasks/{id}`          Consultar tarea propia
  PUT      `/api/v1/tasks/{id}`          Editar tarea propia
  DELETE   `/api/v1/tasks/{id}`          Eliminar tarea propia
  PATCH    `/api/v1/tasks/{id}/status`   Cambiar estado

Filtros sugeridos: `date`, `from`, `to`, `status`, `priority`,
`categoryId`, `search`, `page`, `size`, `sort`.

## Categorías

  ---------------------------------------------------------------------------------
  Método                  Endpoint                          Descripción
  ----------------------- --------------------------------- -----------------------
  POST                    `/api/v1/categories`              Crear categoría
                                                            personal

  GET                     `/api/v1/categories`              Listar categorías
                                                            disponibles

  PUT                     `/api/v1/categories/{id}`         Editar categoría propia

  DELETE                  `/api/v1/categories/{id}`         Eliminar categoría
                                                            propia

  POST                    `/api/v1/admin/categories`        Crear categoría global

  PUT                     `/api/v1/admin/categories/{id}`   Editar categoría global

  DELETE                  `/api/v1/admin/categories/{id}`   Desactivar/eliminar
                                                            categoría global
  ---------------------------------------------------------------------------------

## Metas

  Método   Endpoint                              Descripción
  -------- ------------------------------------- -----------------------
  POST     `/api/v1/goals`                       Crear meta
  GET      `/api/v1/goals`                       Listar metas propias
  GET      `/api/v1/goals/{id}`                  Consultar meta propia
  PUT      `/api/v1/goals/{id}`                  Editar meta propia
  DELETE   `/api/v1/goals/{id}`                  Eliminar meta propia
  PATCH    `/api/v1/goals/{id}/status`           Cambiar estado
  POST     `/api/v1/goals/{id}/tasks/{taskId}`   Asociar tarea
  DELETE   `/api/v1/goals/{id}/tasks/{taskId}`   Desasociar tarea

## Dashboard y reportes

  Método   Endpoint                    Descripción
  -------- --------------------------- ---------------------
  GET      `/api/v1/dashboard`         Resumen general
  GET      `/api/v1/reports/daily`     Resumen diario
  GET      `/api/v1/reports/weekly`    Resumen semanal
  GET      `/api/v1/reports/monthly`   Resumen mensual
  GET      `/api/v1/history`           Historial de tareas

Todos los endpoints privados deben identificar al usuario desde el
contexto de seguridad. No deben confiar en un `userId` enviado por el
cliente para decidir la propiedad de los datos.

------------------------------------------------------------------------

# 7. Diseño de interfaz y experiencia de usuario

## 7.1 Navegación principal

-   Dashboard.
-   Mi día.
-   Mis tareas.
-   Mis metas.
-   Calendario.
-   Estadísticas.
-   Historial.
-   Configuración.

Los elementos administrativos solo deben mostrarse a los roles
autorizados.

## 7.2 Pantallas mínimas

1.  Registro.
2.  Login.
3.  Recuperación de acceso, si se implementa.
4.  Dashboard.
5.  Mi día.
6.  Listado de tareas.
7.  Formulario de creación/edición de tarea.
8.  Detalle de tarea.
9.  Listado de metas.
10. Formulario de creación/edición de meta.
11. Detalle de meta y tareas asociadas.
12. Calendario.
13. Estadísticas.
14. Historial.
15. Perfil y configuración.
16. Administración de usuarios.
17. Administración de roles y catálogos.

## 7.3 Dashboard esperado

Debe presentar de forma clara:

-   Saludo y fecha.
-   Progreso del día.
-   Conteo de tareas completadas y pendientes.
-   Tareas vencidas.
-   Lista de tareas prioritarias.
-   Metas activas.
-   Progreso semanal y mensual.
-   Gráfica de productividad.
-   Accesos rápidos.

Los datos deben provenir de la API, no de valores fijos o simulados en
el frontend.

## 7.4 Estados de interfaz

Cada pantalla debe contemplar:

-   Cargando.
-   Datos disponibles.
-   Sin resultados.
-   Error de conexión.
-   Error de validación.
-   Sesión expirada.
-   Operación exitosa.
-   Usuario sin permisos.

------------------------------------------------------------------------

# 8. Pruebas y aseguramiento de calidad

La aplicación no debe considerarse terminada únicamente porque se pueda
abrir. Debe contar con pruebas que verifiquen las reglas funcionales y
de seguridad.

## 8.1 Pruebas de backend

Se recomienda usar JUnit y Mockito para pruebas unitarias, y pruebas de
integración para endpoints y persistencia.

Casos mínimos:

### Autenticación

-   Registro correcto.
-   Registro con correo duplicado.
-   Registro con correo inválido.
-   Contraseña inválida.
-   Login correcto.
-   Login incorrecto.
-   Endpoint privado sin token.
-   Token inválido.
-   Token expirado.

### Tareas

-   Crear tarea válida.
-   Rechazar título vacío.
-   Consultar tareas del usuario autenticado.
-   Editar tarea propia.
-   Rechazar edición de tarea ajena.
-   Eliminar tarea propia.
-   Rechazar eliminación de tarea ajena.
-   Completar y reabrir tarea.
-   Filtrar por estado, fecha y prioridad.

### Metas

-   Crear meta diaria.
-   Crear meta semanal.
-   Crear meta mensual.
-   Rechazar fechas incoherentes.
-   Asociar tarea propia.
-   Rechazar asociación de tarea ajena.
-   Recalcular progreso.
-   Evitar porcentajes inválidos.

### Roles y permisos

-   USER no puede administrar usuarios.
-   USER no puede asignar roles.
-   ADMIN puede ejecutar solamente las operaciones administrativas
    permitidas.
-   SUPERADMIN puede administrar roles y catálogos.
-   Un usuario no puede elevar sus privilegios modificando el cuerpo de
    una petición.

### Reportes

-   Resumen diario correcto.
-   Resumen semanal correcto.
-   Resumen mensual correcto.
-   Reportes aislados por usuario.
-   Periodos sin actividad.
-   Límites de fecha y cambio de mes/año.

## 8.2 Pruebas de frontend

-   Renderizado de pantallas principales.
-   Validación de formularios.
-   Navegación entre módulos.
-   Protección visual de rutas.
-   Manejo de errores de API.
-   Actualización de dashboard tras completar una tarea.
-   Diseño responsive.
-   Indicadores de carga y estados vacíos.

La protección de rutas en frontend no sustituye la autorización del
backend.

## 8.3 Pruebas de integración

-   React puede consumir la API desplegada.
-   Spring Boot puede conectarse a MySQL.
-   La creación de tareas persiste en la base de datos.
-   Las metas y sus relaciones se guardan correctamente.
-   El sistema de autenticación funciona entre frontend y backend.
-   Nginx enruta correctamente las solicitudes.
-   Los servicios se comunican por la red Docker interna.

## 8.4 Pruebas de aceptación

Una prueba de extremo a extremo debe demostrar este flujo:

1.  El usuario abre TaskPilot mediante HTTPS.
2.  Registra una cuenta o inicia sesión.
3.  Crea una categoría personal.
4.  Crea una meta mensual.
5.  Crea una meta semanal.
6.  Crea una tarea para hoy.
7.  Relaciona la tarea con una meta.
8.  Marca la tarea como completada.
9.  Comprueba que el progreso de la meta se actualiza.
10. Consulta el dashboard.
11. Consulta el resumen semanal.
12. Cierra sesión.
13. Comprueba que una ruta privada ya no es accesible.

También debe realizarse una prueba negativa: un segundo usuario intenta
acceder al ID de una tarea del primero y el backend debe impedirlo.

------------------------------------------------------------------------

# 9. DevOps: Git, ramas y flujo de trabajo

La rúbrica establece el flujo:

`main → develop → test → prod`

El flujo debe respetarse mediante Pull Requests según corresponda.

## 9.1 Estrategia de ramas

-   `main`: rama de subida inicial; después de esa subida no se debe
    seguir trabajando directamente sobre ella.
-   `develop`: rama de integración del desarrollo.
-   `test`: rama destinada al ambiente de pruebas.
-   `prod`: rama destinada a producción.

Flujo esperado:

1.  El desarrollo se realiza en ramas de trabajo derivadas de `develop`.
2.  Los cambios se integran a `develop`.
3.  Se abre Pull Request de `develop` hacia `test`.
4.  Jenkins ejecuta las validaciones correspondientes.
5.  Después de aprobar las pruebas, se abre Pull Request de `test` hacia
    `prod`.
6.  La integración en `prod` activa el despliegue de producción.

Se deben documentar las reglas de protección de ramas, revisiones y
responsables de aprobación.

## 9.2 Historial de desarrollo

El repositorio debe tener un historial creíble de desarrollo.

Esto implica:

-   Commits pequeños y descriptivos.
-   Cambios progresivos.
-   Pull Requests reales.
-   Correcciones documentadas.
-   Separación entre funcionalidades.
-   No subir todo el proyecto en un único commit final.
-   No inventar actividad ni fechas de desarrollo.

Ejemplos de mensajes:

-   `feat: agregar registro de usuarios`
-   `feat: implementar autenticación JWT`
-   `feat: crear CRUD de tareas`
-   `feat: agregar metas semanales`
-   `fix: validar propiedad de tareas`
-   `test: agregar pruebas de servicios`
-   `ci: configurar pipeline de test`
-   `infra: agregar configuración de Terraform`

------------------------------------------------------------------------

# 10. Jenkins y pipelines

La rúbrica requiere pipelines de test y prod, además de webhooks
correctamente configurados.

## 10.1 Jenkins

Jenkins debe estar instalado y disponible en EC2. Debe poder obtener el
código del repositorio y ejecutar las tareas de construcción, pruebas y
despliegue.

## 10.2 Pipeline de test

Etapas sugeridas:

1.  Checkout del repositorio.
2.  Preparación de Java y Node.
3.  Instalación de dependencias del frontend.
4.  Ejecución de pruebas del frontend.
5.  Compilación del frontend.
6.  Compilación y pruebas del backend.
7.  Análisis adicional de calidad, si se incorpora.
8.  Construcción de imágenes Docker de prueba.
9.  Despliegue al ambiente de test.
10. Pruebas de humo.
11. Publicación del resultado del pipeline.

El pipeline debe fallar si las pruebas o la compilación fallan.

## 10.3 Pipeline de producción

Etapas sugeridas:

1.  Obtener el commit aprobado en `prod`.
2.  Validar que la versión pueda construirse.
3.  Construir imágenes Docker identificadas por versión o commit.
4.  Publicar imágenes en un registro, si se utiliza.
5.  Respaldar o conservar la versión anterior.
6.  Desplegar la nueva versión.
7.  Verificar health checks.
8.  Ejecutar prueba de humo.
9.  Informar éxito o fallo.

No se debe desplegar una versión que no haya superado las validaciones
requeridas.

## 10.4 Webhooks

Configurar GitHub para notificar a Jenkins cuando ocurran los eventos
definidos.

Verificar:

-   URL del webhook correcta.
-   Conectividad entre GitHub y Jenkins.
-   Eventos configurados.
-   Autenticación o secreto del webhook, si aplica.
-   Ejecución automática del job.
-   Registro de la ejecución en Jenkins.

## 10.5 Jenkins Credentials

Las credenciales de GitHub, variables sensibles y secretos de despliegue
deben almacenarse en Jenkins Credentials.

Ejemplos de valores que no deben quedar escritos directamente en el
Jenkinsfile:

-   Token de GitHub.
-   Usuario y contraseña de base de datos.
-   Claves de despliegue.
-   Secretos JWT.
-   Credenciales de registro de imágenes.
-   Otras claves privadas.

El Jenkinsfile debe referenciar los identificadores de credenciales, no
incluir sus valores.

------------------------------------------------------------------------

# 11. Docker y despliegue en EC2

La rúbrica solicita que los proyectos estén montados y desplegados
dentro del EC2 con Docker, y que cuenten con sus Dockerfiles,
Jenkinsfile, docker-compose.yml, `.env`, entre otros elementos.

## 11.1 Contenedores propuestos

-   Frontend React.
-   Backend Spring Boot.
-   MySQL.
-   Nginx como proxy inverso, según la estrategia de despliegue.
-   Jenkins en el host o según la instalación definida para el entorno.

## 11.2 Dockerfiles

Debe existir un Dockerfile para frontend y otro para backend.

Requisitos:

-   Construcción reproducible.
-   Imágenes base adecuadas.
-   No copiar secretos dentro de la imagen.
-   Usar usuario no privilegiado cuando sea viable.
-   Exponer únicamente los puertos internos necesarios.
-   Mantener imágenes razonablemente pequeñas.
-   Definir comandos de inicio correctos.

## 11.3 Docker Compose

Debe describir los servicios y redes necesarios.

Debe incluir:

-   Servicio frontend.
-   Servicio backend.
-   Servicio MySQL.
-   Volumen persistente para MySQL.
-   Red interna.
-   Variables de entorno.
-   Dependencias y health checks cuando sea posible.
-   Política de reinicio adecuada.

Los puertos internos de los contenedores no deben publicarse
directamente en el host hacia Internet. Nginx debe ser el punto de
entrada web.

## 11.4 Persistencia

La base de datos debe utilizar un volumen persistente. Reiniciar o
recrear el contenedor no debe borrar los datos de la aplicación.

Debe existir un procedimiento documentado de respaldo y restauración de
MySQL.

## 11.5 Variables de entorno

Ejemplos de nombres:

``` env
# Backend
SPRING_PROFILES_ACTIVE=prod
DB_HOST=mysql
DB_PORT=3306
DB_NAME=taskpilot
DB_USER=taskpilot_user
DB_PASSWORD=REEMPLAZAR
JWT_SECRET=REEMPLAZAR

# Frontend
VITE_API_BASE_URL=/api/v1
```

Este bloque es únicamente un ejemplo de nombres. Los valores reales
deben configurarse de forma segura y no subirse al repositorio.

------------------------------------------------------------------------

# 12. AWS EC2, red y exposición de puertos

## 12.1 Infraestructura EC2

La instancia EC2 debe contar con recursos suficientes para Jenkins,
Docker y los servicios de los proyectos. La capacidad debe comprobarse
mediante pruebas de carga y consumo; no se debe asumir que cualquier
tamaño de instancia será suficiente.

## 12.2 Reglas de entrada del Security Group

La rúbrica indica que los únicos puertos accesibles desde fuera serán:

  Puerto   Uso
  -------- --------------------------------------------------
  8080     Jenkins
  80       HTTP
  443      HTTPS
  3306     MySQL, según la indicación expresa de la rúbrica

La misma rúbrica indica que los puertos de los contenedores no deben
estar expuestos en el host.

**Importante:** Aunque el documento menciona 3306 como puerto permitido,
MySQL no debería exponerse públicamente si no es indispensable. Se
recomienda restringirlo al origen estrictamente necesario o mantenerlo
accesible únicamente por la red interna de Docker. Esta recomendación de
seguridad no modifica el texto de la rúbrica; debe confirmarse con el
docente cómo evaluará el puerto 3306.

Jenkins debe protegerse con autenticación y acceso administrativo
restringido. Si es posible, limitar su acceso por IP o mediante un
mecanismo adicional de seguridad.

## 12.3 Despliegue HTTP interno

La rúbrica indica que los proyectos deben estar montados en HTTP dentro
del EC2, sin salida a Internet por el host según la redacción del
documento. La aplicación pública debe ser accesible mediante dominio y
HTTPS a través del proxy inverso.

Se debe validar con el docente el significado exacto de "sin salida a
internet por el host" para configurar la red sin contradecir el diseño
de despliegue.

------------------------------------------------------------------------

# 13. Dominio DuckDNS, Nginx y Certbot

## 13.1 DuckDNS

-   Crear un subdominio.
-   Configurar el subdominio para apuntar a la IP pública de EC2.
-   Configurar la actualización de IP si corresponde.
-   Verificar resolución DNS desde fuera de EC2.

## 13.2 Nginx como proxy inverso

Nginx debe recibir las solicitudes HTTP/HTTPS y dirigirlas a los
servicios internos.

Ejemplo conceptual:

-   `/` → frontend React.
-   `/api/` → backend Spring Boot.

La configuración debe evitar exponer directamente los puertos internos
de React y Spring Boot.

## 13.3 Certbot

-   Configurar Certbot para emitir certificados.
-   Configurar Nginx para utilizar el certificado.
-   Configurar renovación automática.
-   Probar la renovación.
-   Documentar cómo verificar el estado del certificado.

## 13.4 Criterios de aceptación de publicación

-   El dominio resuelve a la instancia correcta.
-   La aplicación abre desde una red externa.
-   HTTPS funciona sin advertencias de certificado.
-   Nginx enruta frontend y API correctamente.
-   La API privada no queda expuesta en un puerto público independiente.
-   La renovación de certificados está configurada y comprobada.

------------------------------------------------------------------------

# 14. Infraestructura como código (IaC)

La rúbrica solicita IaC correctamente configurada para los tres
proyectos. Para TaskPilot se propone Terraform.

La infraestructura debe describirse en archivos versionados, por
ejemplo:

``` text
infra/terraform/
├── main.tf
├── variables.tf
├── outputs.tf
├── providers.tf
├── security_groups.tf
├── ec2.tf
└── README.md
```

Según los recursos y permisos disponibles en AWS Academy, Terraform
puede administrar:

-   Configuración del proveedor.
-   Instancia EC2.
-   Security Group.
-   Reglas de entrada y salida.
-   Key Pair o referencia a una clave existente, según la política.
-   Outputs de IP o DNS.
-   Variables de configuración.

No se deben guardar claves privadas, credenciales AWS ni secretos en
Terraform o en el repositorio.

Criterios de aceptación:

-   `terraform fmt` no reporta problemas de formato.
-   `terraform validate` finaliza correctamente.
-   `terraform plan` muestra los cambios esperados.
-   El código permite reproducir la infraestructura dentro de los
    permisos de AWS Academy.
-   Los recursos creados coinciden con la configuración documentada.
-   No se publican secretos en el estado o en el repositorio.
-   Se documenta cómo inicializar, planear, aplicar y destruir recursos.

Si AWS Academy restringe la creación de algún recurso, se debe
documentar la limitación y acordar con el docente la alternativa
aceptada.

------------------------------------------------------------------------

# 15. PWA opcional

La rúbrica ofrece puntos extra si el frontend es una PWA. El requisito
específico indica que debe permitir la instalación en dispositivos y
controlar el modo offline mostrando en la interfaz que el usuario está
fuera de línea.

## 15.1 Requisitos

-   Web App Manifest.
-   Nombre e iconos.
-   `start_url`.
-   `display` apropiado.
-   Service Worker.
-   HTTPS en producción.
-   Instalación desde un navegador compatible.
-   Caché de recursos estáticos esenciales.
-   Detección de conectividad.
-   Indicador visible de modo offline.

## 15.2 Comportamiento offline esperado

Si el usuario pierde conexión:

-   La interfaz debe indicar claramente "Estás sin conexión".
-   La aplicación debe evitar mostrar un error inexplicable.
-   Los recursos estáticos previamente almacenados deben poder cargarse
    cuando sea viable.
-   Las operaciones que requieran API deben informar que no pueden
    sincronizarse.

No se debe afirmar que las tareas se guardan offline si no existe una
estrategia real de almacenamiento local y sincronización. Como alcance
opcional avanzado, se puede implementar una cola de operaciones offline,
pero debe resolver conflictos y sincronización de forma explícita.

## 15.3 Pruebas de PWA

-   La aplicación ofrece opción de instalación en navegadores
    compatibles.
-   El manifest es válido.
-   El service worker se registra.
-   Los recursos esenciales se cargan desde caché.
-   Al desconectar la red aparece el indicador offline.
-   Al recuperar la conexión desaparece el indicador.
-   Las operaciones no disponibles offline informan al usuario.

------------------------------------------------------------------------

# 16. Estrategia de entregas de desarrollo

Se recomienda desarrollar en entregas pequeñas y verificables.

## Entrega 1. Definición y repositorio

-   Crear repositorio.
-   Documentar objetivo y alcance.
-   Definir estructura.
-   Crear ramas.
-   Crear proyectos base de React y Spring Boot.
-   Crear esquema inicial de base de datos.

**Salida verificable:** frontend y backend arrancan localmente y el
repositorio tiene estructura clara.

## Entrega 2. Base de datos y autenticación

-   Crear entidades User y Role.
-   Crear registro y login.
-   Configurar BCrypt.
-   Configurar JWT.
-   Configurar Spring Security.
-   Crear usuario SuperAdmin inicial de forma segura.

**Salida verificable:** registro, login y endpoints protegidos
funcionan.

## Entrega 3. Tareas y categorías

-   CRUD de tareas.
-   CRUD de categorías personales.
-   Filtros y búsqueda.
-   Validaciones.
-   Control de propiedad.

**Salida verificable:** un usuario administra sus propias tareas y
categorías.

## Entrega 4. Metas

-   CRUD de metas.
-   Tipos diario, semanal y mensual.
-   Asociación de tareas.
-   Cálculo de progreso.
-   Validación de fechas.

**Salida verificable:** las metas reflejan el avance de las tareas
asociadas.

## Entrega 5. Dashboard y reportes

-   Dashboard.
-   Resumen diario.
-   Resumen semanal.
-   Resumen mensual.
-   Historial.
-   Gráficas.

**Salida verificable:** los indicadores coinciden con los datos
persistidos.

## Entrega 6. Administración y seguridad completa

-   Pantallas de administración.
-   Gestión de usuarios.
-   Gestión de roles.
-   CRUD de catálogos globales.
-   Pruebas de permisos.
-   Pruebas de aislamiento entre usuarios.

**Salida verificable:** cada rol puede realizar únicamente las
operaciones permitidas.

## Entrega 7. Pruebas y calidad

-   Pruebas unitarias backend.
-   Pruebas de integración.
-   Pruebas frontend.
-   Pruebas de aceptación.
-   Corrección de defectos.

**Salida verificable:** suite de pruebas reproducible y documentada.

## Entrega 8. Docker

-   Dockerfile frontend.
-   Dockerfile backend.
-   Docker Compose.
-   Red interna.
-   Volumen MySQL.
-   Variables de entorno.
-   Health checks.

**Salida verificable:** toda la aplicación funciona mediante
contenedores.

## Entrega 9. Jenkins y GitHub

-   Instalar/configurar Jenkins.
-   Configurar credenciales.
-   Crear pipeline de test.
-   Crear pipeline de prod.
-   Configurar webhooks.
-   Configurar flujo de ramas y Pull Requests.

**Salida verificable:** los cambios aprobados ejecutan pipelines y
despliegan el ambiente correspondiente.

## Entrega 10. Terraform y EC2

-   Definir IaC.
-   Crear o configurar EC2.
-   Configurar Security Group.
-   Instalar Docker y dependencias.
-   Desplegar servicios.

**Salida verificable:** infraestructura reproducible y aplicación
desplegada.

## Entrega 11. Dominio y HTTPS

-   Configurar DuckDNS.
-   Configurar Nginx.
-   Configurar Certbot.
-   Verificar renovación.
-   Comprobar acceso externo.

**Salida verificable:** TaskPilot es accesible por dominio HTTPS.

## Entrega 12. PWA y revisión final

-   Manifest.
-   Service Worker.
-   Instalación.
-   Caché.
-   Indicador offline.
-   Pruebas offline.
-   Auditoría final de la rúbrica.

**Salida verificable:** PWA instalable y checklist final aprobado.

------------------------------------------------------------------------

# 17. Matriz de trazabilidad de la rúbrica

Esta sección relaciona cada punto del documento de evaluación con la
evidencia que debe existir en TaskPilot.

  -----------------------------------------------------------------------
  Requisito de la rúbrica Implementación          Evidencia para evaluar
                          propuesta               
  ----------------------- ----------------------- -----------------------
  Objetivo alcanzable que Organización de tareas  Documento de objetivo,
  resuelve problemática o y metas personales      problemática, solución
  aporta innovación                               y demostración
                                                  funcional

  Backend, frontend y     Spring Boot, React y    Código, API funcionando
  conexión a BD           MySQL                   y registros persistidos

  Desplegado en AWS EC2   Instancia EC2           Consola AWS y
                                                  aplicación accesible

  Contexto de seguridad   Login, validaciones,    Pruebas de
                          JWT, roles y permisos   autenticación y
                                                  autorización

  Módulos funcionales     USER, ADMIN y           Matriz de permisos y
  repartidos entre roles  SUPERADMIN              pruebas por rol

  Usuario SuperAdmin con  Administración de       Cuenta SuperAdmin y
  CRUD de catálogos       usuarios, roles y       demostración de CRUD
  principales             categorías globales     

  Mínimo dos roles        USER y ADMIN, más       Datos de roles y
                          SUPERADMIN              pruebas de acceso

  UI/UX funcional y       Dashboard responsive y  Demostración en
  atractiva               navegación clara        escritorio y móvil

  EC2 con Jenkins, Docker Infraestructura         Servicios instalados y
  y Git                   configurada             funcionando

  Los tres proyectos      Despliegue de los tres  `docker ps`,
  desplegados en EC2 con  proyectos requeridos    configuración y accesos
  Docker                  por la materia          

  Pipelines de test y     Jobs o pipelines        Historial de
  prod para los tres      correspondientes        ejecuciones exitosas
  proyectos                                       

  Webhooks configurados   GitHub conectado con    Evento de webhook y
                          Jenkins                 ejecución automática

  IaC para los tres       Terraform y archivos de Código,
  proyectos               infraestructura         `terraform validate` y
                                                  `terraform plan`

  Proyectos montados en   Servicios internos y    Configuración de red y
  HTTP dentro de EC2 sin  proxy, según            validación con docente
  salida a internet por   interpretación acordada 
  el host                                         

  Dominio DuckDNS         Registro DNS            Resolución del dominio
  apuntando a EC2                                 

  Entorno Certbot para    Certbot configurado     Certificado y prueba de
  renovación SSL                                  renovación

  Proxy inverso y HTTPS   Nginx y TLS             Configuración y acceso
                                                  HTTPS

  Acceso externo por      Publicación final       Prueba desde red
  dominio y HTTPS                                 externa

  PWA instalable y        Manifest, service       Instalación y prueba
  offline (opcional)      worker e indicador      sin conexión
                          offline                 
  -----------------------------------------------------------------------

**Advertencia importante:** La rúbrica menciona explícitamente "los 3
proyectos" en los requisitos de pipelines, IaC y despliegue. TaskPilot
es la especificación de uno de esos proyectos. Si la entrega exige tres
aplicaciones independientes, será necesario aplicar una estrategia
equivalente a las otras dos aplicaciones. No se debe afirmar que un solo
TaskPilot satisface por sí mismo el requisito de tres proyectos.

------------------------------------------------------------------------

# 18. Checklist de evaluación final

Marcar cada punto únicamente después de comprobarlo.

## A. Producto y funcionalidades

-   [ ] El objetivo y la problemática están documentados.
-   [ ] El frontend React funciona.
-   [ ] El backend Spring Boot funciona.
-   [ ] MySQL persiste los datos.
-   [ ] Registro de usuario funciona.
-   [ ] Login y logout funcionan.
-   [ ] CRUD de tareas funciona.
-   [ ] CRUD de metas funciona.
-   [ ] Existen metas diarias, semanales y mensuales.
-   [ ] Las tareas se pueden relacionar con metas.
-   [ ] El progreso se calcula correctamente.
-   [ ] Dashboard muestra datos reales.
-   [ ] Resumen diario funciona.
-   [ ] Resumen semanal funciona.
-   [ ] Resumen mensual funciona.
-   [ ] Historial funciona.
-   [ ] Filtros y búsquedas funcionan.
-   [ ] Categorías funcionan.
-   [ ] La administración de usuarios funciona.
-   [ ] El CRUD de catálogos funciona.

## B. Seguridad

-   [ ] Las contraseñas se almacenan con BCrypt.
-   [ ] JWT se genera y valida correctamente.
-   [ ] Endpoints privados rechazan solicitudes no autenticadas.
-   [ ] Existen al menos dos roles.
-   [ ] Existe un usuario SuperAdmin.
-   [ ] USER no puede ejecutar operaciones administrativas.
-   [ ] ADMIN tiene permisos limitados.
-   [ ] SUPERADMIN puede administrar roles y catálogos.
-   [ ] El backend valida la propiedad de cada tarea.
-   [ ] El backend valida la propiedad de cada meta.
-   [ ] Se impide acceder a datos de otros usuarios.
-   [ ] Se validan los datos de entrada.
-   [ ] No hay secretos en el repositorio.
-   [ ] Las respuestas de error no exponen información sensible.

## C. Calidad y pruebas

-   [ ] Existen pruebas unitarias backend.
-   [ ] Existen pruebas de integración.
-   [ ] Existen pruebas frontend.
-   [ ] Se prueban los permisos de cada rol.
-   [ ] Se prueban accesos a registros ajenos.
-   [ ] Se prueban los cálculos de progreso.
-   [ ] Se prueban los reportes.
-   [ ] Las pruebas se pueden ejecutar con instrucciones documentadas.
-   [ ] Los errores detectados se corrigen antes de producción.

## D. Git y proceso

-   [ ] Existe rama main.
-   [ ] Existe rama develop.
-   [ ] Existe rama test.
-   [ ] Existe rama prod.
-   [ ] Se respeta el flujo main → develop → test → prod.
-   [ ] Las integraciones se realizan mediante Pull Requests según el
    flujo.
-   [ ] El historial de commits es progresivo y creíble.
-   [ ] El repositorio tiene README.
-   [ ] Las reglas de ramas están documentadas.

## E. Jenkins y CI/CD

-   [ ] Jenkins está instalado y operativo.
-   [ ] Jenkins puede acceder al repositorio.
-   [ ] Las credenciales están configuradas en Jenkins Credentials.
-   [ ] Las variables sensibles no están escritas en Jenkinsfile.
-   [ ] Existe pipeline de test.
-   [ ] Existe pipeline de prod.
-   [ ] Los pipelines ejecutan pruebas.
-   [ ] Los pipelines construyen las aplicaciones.
-   [ ] Los pipelines construyen o actualizan imágenes Docker.
-   [ ] Los pipelines despliegan el ambiente correcto.
-   [ ] Los webhooks funcionan.
-   [ ] Se conserva evidencia de ejecuciones exitosas.
-   [ ] Se comprueba el resultado del despliegue.

## F. Docker y EC2

-   [ ] Existe Dockerfile del frontend.
-   [ ] Existe Dockerfile del backend.
-   [ ] Existe docker-compose.yml.
-   [ ] Existe `.env.example`.
-   [ ] Los secretos reales no están versionados.
-   [ ] MySQL tiene volumen persistente.
-   [ ] Los servicios usan red interna.
-   [ ] Los contenedores se inician correctamente.
-   [ ] Los servicios se recuperan después de reiniciar cuando
    corresponde.
-   [ ] La aplicación está desplegada en EC2.
-   [ ] Los puertos internos no están expuestos públicamente.
-   [ ] Las reglas del Security Group cumplen la rúbrica y la política
    de seguridad acordada.
-   [ ] Existe procedimiento de respaldo y restauración.

## G. Infraestructura, dominio y HTTPS

-   [ ] Existe código Terraform.
-   [ ] `terraform fmt` se ejecuta correctamente.
-   [ ] `terraform validate` se ejecuta correctamente.
-   [ ] `terraform plan` muestra cambios esperados.
-   [ ] La infraestructura corresponde al código.
-   [ ] DuckDNS apunta a la IP de EC2.
-   [ ] Nginx funciona como proxy inverso.
-   [ ] Certbot emite el certificado.
-   [ ] La renovación automática está configurada.
-   [ ] La renovación se ha probado.
-   [ ] La aplicación abre mediante HTTPS desde una red externa.
-   [ ] La API se enruta correctamente a través del proxy.

## H. PWA opcional

-   [ ] Existe manifest válido.
-   [ ] Existe service worker.
-   [ ] La aplicación se puede instalar.
-   [ ] Los recursos estáticos esenciales se almacenan en caché.
-   [ ] Se detecta pérdida de conexión.
-   [ ] Se muestra un indicador offline.
-   [ ] La interfaz se recupera al volver la conexión.
-   [ ] No se pierden ni se simulan operaciones offline no
    implementadas.

------------------------------------------------------------------------

# 19. Cómo determinar si el proyecto está realmente completo

No basta con que todos los módulos estén programados. Se deben evaluar
cuatro niveles.

## Nivel 1. Funcionalidad

El sistema está funcional cuando los usuarios pueden completar los
flujos principales sin errores y la información se guarda correctamente
en MySQL.

Prueba mínima:

-   Crear cuenta.
-   Iniciar sesión.
-   Crear una tarea.
-   Crear una meta.
-   Relacionar tarea y meta.
-   Completar tarea.
-   Ver progreso actualizado.
-   Consultar resumen.
-   Cerrar sesión.

## Nivel 2. Seguridad

El sistema es seguro cuando las restricciones se cumplen en el backend.

Prueba mínima:

-   Iniciar sesión como USER.
-   Intentar acceder a un endpoint administrativo.
-   Comprobar que se rechaza.
-   Iniciar sesión con otra cuenta.
-   Intentar acceder a la tarea de la primera cuenta.
-   Comprobar que se rechaza.
-   Intentar modificar el rol desde un endpoint de perfil.
-   Comprobar que se rechaza.

## Nivel 3. Automatización y despliegue

El sistema está desplegado correctamente cuando un cambio aprobado puede
recorrer el flujo de GitHub y Jenkins, superar pruebas y llegar al
ambiente correspondiente sin pasos manuales no documentados.

Prueba mínima:

-   Crear un cambio en una rama de trabajo.
-   Integrarlo mediante Pull Request.
-   Comprobar el pipeline de test.
-   Aprobar el paso hacia producción.
-   Comprobar el pipeline de prod.
-   Verificar la nueva versión desde el dominio HTTPS.

## Nivel 4. Infraestructura y operación

El proyecto está preparado para operación cuando puede reiniciarse,
recuperarse y mantenerse sin perder datos.

Prueba mínima:

-   Reiniciar los contenedores.
-   Comprobar que la aplicación vuelve a funcionar.
-   Comprobar que los datos persisten.
-   Comprobar el health check.
-   Verificar Nginx y HTTPS.
-   Comprobar el procedimiento de respaldo.
-   Comprobar la renovación del certificado.

------------------------------------------------------------------------

# 20. Evidencias que deben prepararse para la presentación

Se recomienda crear una carpeta de evidencias y guardar capturas o
registros de:

1.  Dashboard de TaskPilot.
2.  Registro e inicio de sesión.
3.  CRUD de tareas.
4.  Metas diarias, semanales y mensuales.
5.  Progreso de una meta al completar una tarea.
6.  Resumen diario.
7.  Resumen semanal.
8.  Resumen mensual.
9.  Panel de SuperAdmin.
10. Prueba de acceso denegado por rol.
11. Prueba de aislamiento entre usuarios.
12. Ejecución exitosa de pruebas backend.
13. Ejecución exitosa de pruebas frontend.
14. Pipeline de test en Jenkins.
15. Pipeline de prod en Jenkins.
16. Webhook de GitHub.
17. Pull Requests y ramas.
18. Contenedores activos.
19. Volumen de MySQL.
20. Archivos Terraform.
21. DuckDNS apuntando a EC2.
22. Configuración Nginx.
23. Certificado HTTPS.
24. Prueba de acceso desde una red externa.
25. Instalación y modo offline de PWA, si se implementa.

Las capturas deben acompañarse de una explicación breve de qué criterio
demuestran. No se debe presentar una captura de código como sustituto de
una prueba funcional.

------------------------------------------------------------------------

# 21. Riesgos y decisiones que deben confirmarse con el docente

Hay puntos de la rúbrica que requieren atención especial:

1.  **Tres proyectos:** la rúbrica menciona tres proyectos con
    pipelines, IaC y despliegue en EC2. Confirmar si deben ser tres
    aplicaciones independientes o si el docente utiliza "proyectos" para
    referirse a otra división.
2.  **Puerto 3306:** el documento lo incluye entre los puertos
    permitidos desde fuera, pero por seguridad conviene restringirlo.
    Confirmar el alcance esperado.
3.  **"Sin salida a internet por el host":** confirmar la interpretación
    exacta de esta frase para no diseñar una red que contradiga la
    evaluación.
4.  **IaC:** confirmar qué recursos debe administrar Terraform y qué
    restricciones impone AWS Academy.
5.  **Ambientes test y prod:** confirmar si deben ser dos despliegues
    simultáneos o si se permite desplegar versiones distintas en el
    mismo EC2 con rutas, redes o nombres de servicio diferentes.

Estas aclaraciones son importantes porque no deben asumirse detalles que
la rúbrica no define.

------------------------------------------------------------------------

# 22. Definición de terminado (Definition of Done)

TaskPilot Personal podrá considerarse terminado cuando:

-   Todas las funcionalidades obligatorias estén implementadas.
-   Los datos se almacenen y recuperen correctamente.
-   Los roles y permisos estén comprobados.
-   Los usuarios no puedan acceder a datos ajenos.
-   Las pruebas automatizadas estén implementadas y aprobadas.
-   El repositorio respete el flujo de ramas indicado.
-   Jenkins ejecute pipelines de test y prod.
-   Los webhooks estén funcionando.
-   Los secretos se administren mediante Jenkins Credentials.
-   Los Dockerfiles y Docker Compose estén completos.
-   La aplicación esté desplegada en EC2.
-   La infraestructura esté descrita mediante Terraform.
-   DuckDNS apunte correctamente a EC2.
-   Nginx funcione como proxy inverso.
-   HTTPS funcione y Certbot tenga renovación configurada.
-   Los puertos expuestos respeten la rúbrica y las restricciones
    acordadas.
-   Existan evidencias de cada criterio.
-   El README permita comprender, instalar, ejecutar, probar y desplegar
    el proyecto.
-   Si se busca el punto extra, la PWA sea instalable y muestre
    correctamente el estado offline.
-   Si la materia exige tres proyectos independientes, los tres cumplan
    los requisitos que la rúbrica les asigna.

**Criterio final:** el proyecto no está completo por tener muchas
pantallas, sino cuando cada requisito tiene una implementación
verificable, una prueba o evidencia y documentación suficiente para que
otra persona pueda reproducir el proceso.

------------------------------------------------------------------------

# 23. Resumen ejecutivo

TaskPilot Personal será una aplicación web de productividad individual
construida con React, Spring Boot y MySQL. Permitirá administrar tareas,
metas diarias, semanales y mensuales, relacionar objetivos con
actividades y consultar resúmenes de productividad.

Contará con tres roles ---USER, ADMIN y SUPERADMIN---, autenticación
JWT, contraseñas protegidas, validaciones y autorización en backend. Su
interfaz ofrecerá un dashboard, gestión de tareas, metas, calendario,
historial y estadísticas.

El proyecto se desarrollará con un proceso DevOps basado en GitHub,
ramas y Pull Requests, Jenkins, pipelines de test y producción,
webhooks, Docker y Terraform. Se desplegará en AWS EC2, con Nginx como
proxy inverso, dominio DuckDNS y HTTPS mediante Certbot. Como
funcionalidad opcional, se implementará una PWA instalable con indicador
de modo offline.

La prioridad será entregar una aplicación realmente funcional, segura,
probada, automatizada y reproducible, demostrando tanto las competencias
de desarrollo full-stack como los criterios de infraestructura y DevOps
establecidos en la rúbrica.
