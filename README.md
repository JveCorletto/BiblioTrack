# BiblioTrack

**Sistema de Control Bibliotecario con Integración RFID y Código QR**

![.NET 7](https://img.shields.io/badge/.NET-7.0-512BD4)
![C%23](https://img.shields.io/badge/C%23-11-239120)
![SQL Server](https://img.shields.io/badge/SQL%20Server-2022-CC2927)
![Versión](https://img.shields.io/badge/versi%C3%B3n-1.0.0%20acad%C3%A9mica-2563EB)

BiblioTrack es una aplicación web para centralizar la administración del acervo bibliográfico de una biblioteca académica. Permite gestionar títulos y ejemplares, reservas, préstamos, devoluciones, multas y comprobantes de pago, mediante una arquitectura que separa la interfaz de usuario, la lógica de negocio y la persistencia de datos.

El sistema incorpora control de acceso basado en roles, generación de códigos QR para identificar ejemplares e integración con dispositivos RFID mediante comunicación serial y SignalR.

Proyecto desarrollado por el equipo **Hydra — Grupo 10**, en la asignatura **Implementación de Metodologías de Desarrollo de Software para Negocios**, Universidad Francisco Gavidia, ciclo II-2026.

## Índice

- [Funcionalidades](#funcionalidades)
- [Arquitectura](#arquitectura)
- [Tecnologías](#tecnologías)
- [Requisitos](#requisitos)
- [Instalación local](#instalación-local)
- [Integración RFID](#integración-rfid)
- [Verificación del funcionamiento](#verificación-del-funcionamiento)
- [Mantenimiento](#mantenimiento)
- [Equipo y metodología](#equipo-y-metodología)
- [Autoría y condiciones de uso](#autoría-y-condiciones-de-uso)

## Funcionalidades

| Módulo | Descripción |
| --- | --- |
| Autenticación y seguridad | Inicio de sesión, autenticación JWT, menús dinámicos y parametrización de permisos por rol. |
| Usuarios y empleados | Consulta y mantenimiento de cuentas y datos personales. |
| Inventario bibliográfico | Administración de libros, ejemplares, autores, editoriales y géneros literarios. |
| Ubicación física | Administración de secciones, estanterías, niveles y ubicaciones de libros. |
| Reservas y préstamos | Búsqueda de disponibilidad, solicitud de reservas y entrega de ejemplares. |
| Devoluciones | Recepción de ejemplares y evaluación del vencimiento del préstamo. |
| Multas y pagos | Cálculo de mora a razón de USD 0.50 por día de retraso, cobro físico, carga y aprobación de comprobantes. No incluye una pasarela bancaria integrada. |
| Reportes | Consulta de préstamos activos y finalizados, filtros y exportación a Excel. |
| Identificación | Generación de códigos QR e integración serial RFID para identificar ejemplares. |

### Roles de usuario

| Rol funcional | Rol en la base de datos | Propósito |
| --- | --- | --- |
| Administrador | `Administrador` | Administrar seguridad, inventario, circulación y reportes. |
| Bibliotecario | `Empleado` | Ejecutar operaciones de circulación, consultar inventario y gestionar multas y reportes según los permisos asignados. |
| Lector | `Usuario` | Buscar y reservar libros, consultar sus préstamos y multas, cargar comprobantes y gestionar su perfil. |

La parametrización depurada de la entrega académica contiene 20 registros de menú y 31 asociaciones rol-menú. Los permisos se administran mediante `Roles`, `Menus` y `Link_Rol_Menu`. La visibilidad de un menú no sustituye la autorización de las operaciones en el servidor.

## Arquitectura

```mermaid
flowchart TD
    U[Usuario / Navegador] --> UI[SysBiblioteca.UI / MVC y Razor]
    U -->|Peticiones HTTPS / JSON / JWT| API[SysBiblioteca.API / REST]
    UI -->|Comunicación HTTP| API
    API -->|Entity Framework Core| DB[(SQL Server / SysBiblioteca)]
    RFID[Arduino y lector RFID] -->|Puerto serial| UI
    UI -->|SignalR / rfidHub| U
```

- **SysBiblioteca.API:** controladores REST, servicios de aplicación, DTO, modelos, lógica de negocio y acceso a datos.
- **SysBiblioteca.UI:** controladores MVC, vistas Razor, JavaScript, sesiones e integración serial.
- **SysBiblioteca:** base de datos relacional de 22 tablas y 27 relaciones foráneas. Las reservas, préstamos y devoluciones se representan mediante los estados de `Prestamos`; las reservas no requieren una tabla independiente.

### Estructura del código fuente

```text
BiblioTrack/
├── SysBiblioteca.sln
├── SysBiblioteca.API/
│   ├── Controllers/
│   ├── DTO/
│   ├── Management/
│   ├── Models/
│   ├── Services/
│   ├── dbContext/
│   └── Program.cs
├── SysBiblioteca.UI/
│   ├── Controllers/
│   ├── Management/
│   ├── Middlewares/
│   ├── Models/
│   ├── RDIF_Module/
│   ├── Views/
│   ├── wwwroot/
│   └── Program.cs
├── .gitignore
└── README.md
```

Los scripts SQL definitivos se entregan en `SCRIPT BD/` y el manual en `DOCUMENTO/Manual_de_Instalacion.docx` dentro del paquete académico. Si se mantienen copias de los scripts en el repositorio, deben corresponder a las mismas versiones depuradas.

## Tecnologías

| Componente | Tecnología |
| --- | --- |
| Lenguaje y framework | C# 11 / .NET 7 / ASP.NET Core 7 |
| Backend | ASP.NET Core Web API |
| Frontend | ASP.NET Core MVC, Razor, HTML, CSS, Bootstrap, jQuery y AJAX |
| Persistencia | SQL Server 2022 (compatibilidad 160), Entity Framework Core 7.0.10 |
| Autenticación | JwtBearer 7.0.10 |
| Documentación de API | Swagger / Swashbuckle.AspNetCore 6.5.0 |
| Serialización | Newtonsoft.Json 13.0.3 |
| Códigos QR | QRCoder 1.6.0 |
| Integración RFID | RJCP.SerialPortStream y SignalR |
| Desarrollo | Visual Studio 2022, Git y SQL Server Management Studio |

Se conserva .NET 7 por compatibilidad con las dependencias de la versión académica. Esta versión de .NET ya no recibe soporte oficial; cualquier despliegue de producción deberá evaluar una actualización y las correspondientes pruebas de compatibilidad y seguridad.

## Requisitos

Dimensionamiento propuesto para un entorno local que ejecute SQL Server, API, UI, navegador y herramientas de desarrollo simultáneamente. No representa un benchmark de rendimiento.

| Recurso | Mínimo propuesto | Recomendado |
| --- | --- | --- |
| Procesador | x64, 4 núcleos lógicos | x64, 6–8 núcleos lógicos |
| Memoria RAM | 8 GB | 16–32 GB |
| Almacenamiento libre | 60 GB | 100 GB en SSD |
| Pantalla | 1366 × 768 | 1920 × 1080 |
| Sistema operativo | Windows 11 x64 | Windows 11 Pro x64 |

Software requerido:

- [.NET 7 SDK](https://dotnet.microsoft.com/download/dotnet/7.0), con los runtimes .NET y ASP.NET Core 7.
- [Visual Studio 2022](https://visualstudio.microsoft.com/vs/) con la carga de trabajo de ASP.NET y desarrollo web, o CLI de .NET.
- [SQL Server 2022](https://www.microsoft.com/sql-server/sql-server-downloads), preferiblemente Developer para evaluación y desarrollo.
- [SQL Server Management Studio](https://learn.microsoft.com/sql/ssms/download-sql-server-management-studio-ssms).
- Navegador web moderno y acceso a NuGet para restaurar dependencias.
- Git, si se obtiene el código mediante clonación.

El lector RFID y las etiquetas son opcionales para la evaluación de los flujos manuales.

## Instalación local

El procedimiento completo está disponible en `Manual_de_Instalacion.docx`. Los siguientes pasos resumen la instalación reproducible.

### 1. Preparar la base de datos

Abrir SSMS con una cuenta administrativa, habilitar autenticación mixta si se utilizará el login de servicio y reiniciar la instancia de SQL Server después del cambio. Ejecutar los scripts definitivos, uno por uno, en este orden:

| Orden | Archivo del entregable | Finalidad |
| --- | --- | --- |
| 01 | `01_SysBiblioteca_Schema.sql` | Crear base de datos, tablas y restricciones. |
| 02 | `02_SysBiblioteca_Data.sql` | Cargar catálogos, roles, menús, permisos y cuentas ficticias. |
| 03 | `03_SysBiblioteca_BooksData.sql` | Cargar el catálogo bibliográfico de ejemplo. |
| 04 | `04_SysBiblioteca_Permissions.sql` | Crear el login `bibliotrack_app`, su usuario de base de datos y el rol `bibliotrack_runtime`. |

Los prefijos numéricos identifican el orden; si los archivos del paquete SQL no los tienen, utilizar sus equivalentes sin prefijo. No utilizar las copias anteriores del repositorio. Antes del cuarto script, sustituir el marcador de `@Password` por una contraseña propia de al menos 12 caracteres y compatible con la política de SQL Server. El login de servicio no requiere `sysadmin` ni `db_owner`.

> Realizar un respaldo antes de trabajar con una instancia que contenga datos existentes. No ejecutar los scripts de instalación sobre una base en uso sin revisar su contenido. El parche de menú para instalaciones existentes no forma parte del procedimiento de instalación nueva.

### 2. Configurar la API

Crear `SysBiblioteca.API/appsettings.json` junto al archivo `.csproj`:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "SysBiblioteca_Context": "Server=localhost;Database=SysBiblioteca;User Id=bibliotrack_app;Password=CAMBIAR_CLAVE_SQL;Encrypt=True;TrustServerCertificate=True;"
  },
  "JWT": {
    "JWT_EXPIRE_MINUTES": 120,
    "JWT_EXPIRE_DAYS_SERVICES": 1,
    "JWT_ISSUER_TOKEN": "ufg.edu.sv",
    "JWT_AUDIENCE_TOKEM": "ufg.edu.sv",
    "JWT_SUBJECT_TOKEN": "BiblioTrack_Auth",
    "JWT_SECRET_KEY": "CAMBIAR_CLAVE_JWT"
  }
}
```

Sustituir el servidor y la contraseña SQL por los valores de la instancia local. `TrustServerCertificate=True` se utiliza para este entorno de desarrollo, no como configuración recomendada de producción.

Generar una clave JWT aleatoria de 32 bytes mediante PowerShell:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Copiar el resultado en `JWT_SECRET_KEY`. Mantener el nombre `JWT_AUDIENCE_TOKEM`, tal como está definido en el código. No utilizar los marcadores como credenciales reales.

### 3. Configurar la interfaz web

Crear `SysBiblioteca.UI/appsettings.json`:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "API_Configs": {
    "URL": "https://localhost:7174/SysBiblioteca/API/",
    "AppToken": ""
  },
  "SerialPortConfig": {
    "PortName": "COM4",
    "BaudRate": 9600
  }
}
```

Mantener la barra final en `API_Configs.URL`. `COM4` es un ejemplo que debe adaptarse al puerto del lector, si está disponible. Los archivos `appsettings.json` locales están excluidos por `.gitignore`; no publicar claves privadas ni cadenas de conexión reales.

### 4. Restaurar y compilar

Desde la raíz del repositorio:

```powershell
dotnet --list-sdks
dotnet --list-runtimes
dotnet restore SysBiblioteca.sln
dotnet build SysBiblioteca.sln
dotnet dev-certs https --trust
```

Verificar que estén instalados el SDK y los runtimes correspondientes a .NET 7. Aceptar la confianza del certificado de desarrollo cuando Windows lo solicite.

### 5. Ejecutar

En Visual Studio 2022, abrir `SysBiblioteca.sln`, configurar ambos proyectos como proyectos de inicio múltiples y seleccionar sus perfiles `https`.

Alternativamente, desde dos terminales independientes situadas en la raíz del repositorio:

```powershell
# Terminal 1 — API
dotnet run --project SysBiblioteca.API/SysBiblioteca.API.csproj --launch-profile https
```

```powershell
# Terminal 2 — UI
dotnet run --project SysBiblioteca.UI/SysBiblioteca.UI.csproj --launch-profile https
```

| Servicio | URL local |
| --- | --- |
| Swagger (modo Development) | https://localhost:7174/swagger |
| API REST | https://localhost:7174/SysBiblioteca/API/ |
| Interfaz web | https://localhost:7271/ |

Las direcciones corresponden a los perfiles `https` de `launchSettings.json`. Si cambia el puerto de la API, actualizar también `API_Configs.URL`.

### 6. Acceder al sistema

Utilizar las cuentas de evaluación `admin.demo`, `admin2.demo`, `empleado.demo`, `lector.demo` y `lector2.demo`, creadas por el script de datos depurado. Sus contraseñas se encuentran en el manual de instalación distribuido con el entregable académico. No reutilizar dichas cuentas en producción.

## Integración RFID

El componente `RDIF_Module` reside en la UI. `SerialPortHostedService` inicia `SerialPortListener`, que recibe líneas del puerto serial con el formato `Ejemplar:<codigo>`. La lectura se comunica a los clientes mediante SignalR, en el hub `/rfidHub` y el evento `ReceiveTag`.

Para configurar el hardware se requiere un Arduino compatible, lector MFRC522, etiquetas compatibles y conexión USB. Identificar el puerto COM en Windows, configurar `SerialPortConfig` a 9600 baudios y cerrar otros programas que estén utilizando el puerto antes de iniciar la UI.

Los flujos manuales se validaron sin lector físico. La integración física RFID queda pendiente de prueba por disponibilidad de hardware. Si un problema del puerto impide iniciar la UI, consultar el procedimiento de diagnóstico del manual. La generación de QR no equivale a una prueba de lectura RFID.

## Verificación del funcionamiento

La preparación de la versión académica incluyó la ejecución de los cuatro scripts depurados, instalación local y comprobaciones manuales con los tres roles. Las evidencias se encuentran en el documento consolidado del proyecto.

Comprobaciones sugeridas para una instalación nueva:

- Confirmar las 22 tablas, 27 relaciones foráneas, 20 menús y 31 asociaciones rol-menú.
- Iniciar sesión con cada perfil y comprobar su navegación.
- Consultar libros y ejemplares, realizar una reserva y registrar su entrega.
- Registrar una devolución a tiempo y otra fuera del plazo.
- Comprobar el cálculo de mora: 5 días posteriores al vencimiento corresponden a USD 2.50.
- Cargar y aprobar un comprobante ficticio; consultar los pagos finalizados.
- Consultar los reportes de préstamos activos y finalizados.

La validación manual observada no constituye una certificación exhaustiva de seguridad, cobertura automatizada ni rendimiento. Las pruebas de autorización directa, escenarios adicionales y validación física RFID deben completarse según los guiones de prueba.

## Mantenimiento

- Mantener separados los cambios de API, UI y esquema de base de datos.
- Revisar los contratos JSON y el tratamiento de errores AJAX al modificar endpoints.
- Conservar la regla de mora centralizada en `SysBiblioteca.API/Management/LoanFineCalculator.cs`.
- Actualizar de manera congruente los scripts, permisos, documentación y guiones de prueba cuando se incorporen cambios funcionales.
- Excluir `.vs/`, `bin/`, `obj/`, archivos de usuario, respaldos con datos reales y configuraciones privadas de las entregas de código fuente.
- Conservar un respaldo de la base de datos y del repositorio antes de aplicar cambios.

## Equipo y metodología

El desarrollo se organizó bajo el marco de trabajo Scrum, con planificación iterativa, Product Backlog y sprints de dos semanas, conforme a la propuesta académica del grupo.

**Hydra — Grupo 10**

| Integrante |
| --- |
| Kenneth Isaías Callejas Campos |
| Angie Michelle Díaz Urías |
| Nelson Manuel García Cerritos |
| Javier André Martínez Melgar — Moderador |

Universidad Francisco Gavidia · Facultad de Ingeniería y Sistemas · Ciclo II-2026.

## Autoría y condiciones de uso

**Copyright © 2026 — Hydra / BiblioTrack. Todos los derechos reservados respecto de los materiales originales cuyos derechos correspondan a sus autores y titulares.**

La entrega académica del código fuente tiene como finalidad permitir la instalación, ejecución, revisión, mantenimiento de prueba y evaluación del proyecto. Su entrega no implica por sí misma una cesión de derechos de propiedad intelectual ni una autorización general para explotación comercial, redistribución o reutilización fuera de la evaluación.

Cualquier utilización adicional deberá contar con la autorización de los titulares correspondientes, sin perjuicio de las disposiciones legales, acuerdos institucionales y licencias aplicables. Los componentes de terceros conservan sus respectivas licencias y avisos de autoría. Se solicita mantener los créditos del proyecto y no atribuir su creación a personas ajenas a su desarrollo.

Las condiciones específicas de distribución deberán quedar establecidas en el archivo `LICENSE.txt`, una vez aprobadas por los titulares. Este aviso no constituye una licencia de código abierto.

---

**BiblioTrack | Hydra — Grupo 10 | Versión académica 1.0.0 | 2026**
