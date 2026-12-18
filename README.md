<div align="center">

# SIGA

**Sistema Integrado de Gestión Administrativa: un dashboard para controlar inventario, lotes, compras y ventas de un almacén.**

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![.NET](https://img.shields.io/badge/.NET_10-512BD4?logo=dotnet&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![License](https://img.shields.io/badge/license-GPL--3.0-blue)

[**Demo en vivo**](https://siga-eta.vercel.app/auth/login) · [**Reportar un error**](../../issues)

</div>

![Vista de inicio de SIGA con el resumen financiero y las transacciones recientes](./docs/siga-home.png)

---

## Sobre el proyecto

SIGA centraliza la operación de un almacén: el catálogo de productos, la entrada de mercancía por lotes y la salida por ventas. Cada venta descuenta existencias de los lotes disponibles y registra el costo de cada lote utilizado, de modo que el resumen financiero refleja el costo real de los bienes vendidos y no un promedio.

## Características

- Resumen financiero por rango de fechas: beneficio bruto, ganancia total y costo de los bienes vendidos.
- Compras que generan lotes con su costo unitario y ventas que los consumen por PEPS (Primeras Entradas, Primeras Salidas).
- Cancelación de compras y ventas.
- Catálogos de productos, categorías, unidades de medida y proveedores.
- Roles con permisos distintos: administrador (gestión completa) y auditor (solo lectura).

## Tech Stack

| Capa          | Tecnología                                  | Por qué                                                                                                                                           |
| ------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend      | Next.js 16 (App Router) + React 19          | Las páginas se renderizan en el servidor con los datos ya precargados y el proxy `/api/backend` mantiene la cookie de sesión en el mismo dominio  |
| Datos         | TanStack Query                              | Caché por consulta e invalidación tras cada mutación                                                                                              |
| Cliente API   | @hey-api/openapi-ts                         | Genera tipos, esquemas Zod, queries y mutaciones desde el contrato OpenAPI del backend: un cambio en la API rompe la compilación, no la ejecución |
| Formularios   | React Hook Form + Zod                       | Valida con los mismos esquemas generados desde la API                                                                                             |
| UI            | Tailwind CSS 4 + shadcn/ui + TanStack Table | Componentes accesibles basados en Radix y tablas con paginación en el servidor                                                                    |
| Backend       | ASP.NET Core 10 (Minimal APIs)              | Los resultados tipados (`Results<Ok, NotFound>`) documentan cada respuesta en el contrato OpenAPI                                                 |
| Autenticación | ASP.NET Core Identity                       | Sesión por cookie y autorización por roles en cada endpoint                                                                                       |
| Persistencia  | EF Core + PostgreSQL                        | Migraciones versionadas y concurrencia optimista en los lotes (`xmin`) para que dos ventas no consuman la misma existencia                        |
| Entorno       | devenv (Nix)                                | Un solo comando instala .NET, Node, pnpm y PostgreSQL y arranca todo el entorno                                                                   |

## Arquitectura

<details>
<summary>Estructura del proyecto</summary>

```
.
├── SigaBackend/          # API ASP.NET Core
│   ├── Endpoints/        # Rutas por recurso
│   ├── Services/         # Lógica de negocio
│   ├── Models/ DTOs/     # Entidades y contratos de la API
│   ├── Data/             # DbContext y datos semilla
│   └── Migrations/       # Migraciones de EF Core
├── siga-frontend/        # Aplicación Next.js
│   ├── app/              # Rutas (App Router)
│   ├── features/         # Componentes por módulo (ventas, compras, lotes…)
│   ├── components/ui/    # Componentes base (shadcn/ui)
│   ├── lib/client/       # Cliente API generado (no editar a mano)
│   └── stores/ hooks/    # Estado global y hooks compartidos
├── devenv.nix            # Entorno de desarrollo
└── .github/              # CI y Dependabot
```

</details>

## Primeros pasos

### Requisitos

- [.NET SDK 10](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js 24](https://nodejs.org/) y [pnpm](https://pnpm.io/installation)
- [PostgreSQL](https://www.postgresql.org/download/) con una base de datos `sigadb` accesible como `postgres` en `localhost:5432`
- [Nix](https://nixos.org/download) y [devenv](https://devenv.sh/getting-started/) (incluyen lo anterior)

### Instalación

```bash
git clone https://github.com/oscar370/siga.git
cd siga
```

Backend:

```bash
cd SigaBackend
dotnet user-secrets set "SeedPasswords:Admin" "Admin123!"
dotnet user-secrets set "SeedPasswords:Auditor" "Auditor123!"
dotnet watch
```

Frontend, en otra terminal:

```bash
cd siga-frontend
cp .env.example .env.local
pnpm install
pnpm dev
```

La cadena de conexión de desarrollo está en `SigaBackend/appsettings.Development.json`.

**Con devenv:**

```bash
devenv shell
cd siga-frontend && pnpm install && cd ..
devenv up
```

`devenv up` arranca PostgreSQL, el backend (`dotnet watch`) y el frontend (`pnpm dev`), con las variables de entorno ya configuradas.

Al iniciar, el backend aplica las migraciones y crea datos de ejemplo. Abre http://localhost:3000 e inicia sesión con una de las cuentas de desarrollo:

| Rol           | Correo               | Contraseña    |
| ------------- | -------------------- | ------------- |
| Administrador | `admin@correo.com`   | `Admin123!`   |
| Auditor       | `auditor@correo.com` | `Auditor123!` |

### Comandos

| Comando                              | Descripción                                             |
| ------------------------------------ | ------------------------------------------------------- |
| `devenv up`                          | Arranca PostgreSQL, backend y frontend                  |
| `devenv processes list`              | Muestra el estado y los puertos de cada proceso         |
| `pnpm dev`                           | Servidor de desarrollo del frontend                     |
| `pnpm build`                         | Compila el frontend para producción                     |
| `pnpm lint` / `pnpm typecheck`       | Linter y comprobación de tipos                          |
| `pnpm format`                        | Formatea el frontend con Prettier                       |
| `pnpm openapi-ts`                    | Regenera el cliente API (requiere el backend en marcha) |
| `dotnet watch`                       | Backend con recarga en caliente                         |
| `dotnet format --exclude Migrations` | Formatea el backend                                     |

## Despliegue

Variables de entorno del backend:

- `ConnectionStrings__DefaultConnection`: cadena de conexión a PostgreSQL.
- `SeedPasswords__Admin`: contraseña de la cuenta de administrador.
- `SeedPasswords__Auditor`: contraseña de la cuenta de auditor.
- `Cors__AllowedOrigins__0`: dominio autorizado para interactuar con la API.

Variables de entorno del frontend:

- `BACKEND_URL`: dominio del backend.

## Licencia

Distribuido bajo la licencia GPL-3.0. Consulta [`LICENSE`](./LICENSE) para más detalles.
