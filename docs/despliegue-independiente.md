# The Point Company fuera de Manus (Render + Neon + GitHub)

El código queda en tu GitHub y la aplicación corre en Render. La base de datos usa PostgreSQL gratuito de Neon y los respaldos diarios se guardan en tu repositorio privado `ThePointCompany/ThePointCompany-backups`.

## 1. Crear la base de datos gratuita

1. Entrá a [neon.tech](https://neon.tech) y creá una cuenta con tu GitHub.
2. Creá un proyecto nuevo, por ejemplo `the-point-company`.
3. Copiá la **connection string** que muestra Neon. Tiene este formato:
   `postgresql://usuario:contraseña@host/base?sslmode=require`.
4. No pegues esa dirección en el chat; se carga solamente como secreto en Render y GitHub Actions.

## 2. Crear el token privado de respaldos

En GitHub → foto de perfil → Settings → Developer settings → Personal access tokens → Fine-grained tokens:

- Elegí únicamente el repositorio privado `ThePointCompany/ThePointCompany-backups`.
- Otorgá permiso **Contents: Read and write**.
- Copiá el token una sola vez y guardalo en un administrador de contraseñas.

## 3. Conectar Render con tu repositorio

1. Entrá a [render.com](https://render.com) e iniciá sesión con GitHub.
2. Elegí **New → Blueprint**.
3. Seleccioná `ThePointCompany/The-Point-Company`, rama `main`.
4. Render leerá `render.yaml`. Completá estas variables:
   - `DATABASE_URL`: la connection string de Neon.
   - `THE_POINT_SHARED_PASSWORD`: contraseña principal.
   - `THE_POINT_EDITOR_PASSWORD`: contraseña del editor restringido.
   - `GITHUB_BACKUP_TOKEN`: token de GitHub.
   - `JWT_SECRET`: una cadena larga aleatoria.
   - `BACKUP_TRIGGER_SECRET`: otra cadena larga aleatoria.
5. Ejecutá el deploy. La aplicación puede tardar unos segundos en despertar porque Render Free se duerme cuando no se usa.

## 4. Importar los datos originales

En el repositorio `ThePointCompany/The-Point-Company` → Settings → Secrets and variables → Actions, creá:

- `DATABASE_URL`: la misma connection string de Neon.
- `GITHUB_BACKUP_TOKEN`: el token de GitHub.

Después abrí Actions → **Importar datos del respaldo a PostgreSQL** → Run workflow. El workflow descarga el JSON del repositorio privado, crea las tablas y carga los datos conservando los identificadores. Debe mostrar aproximadamente:

- 128 productos
- 138 variantes
- 85 clientes
- 109 ventas
- 311 ítems de venta
- 367 movimientos de stock
- 38 gastos
- 8 préstamos
- 8 cuentas por cobrar

El workflow se detiene si la tabla `sales` ya tiene datos, para evitar duplicados.

## 5. Activar respaldos diarios

En los secretos de Actions agregá también:

- `APP_URL`: la URL pública de Render.
- `BACKUP_TRIGGER_SECRET`: exactamente el mismo valor configurado en Render.

El workflow diario se ejecuta a las 02:59 UTC, que corresponde a las 23:59 en Argentina. También se puede iniciar manualmente desde Actions. Cada ejecución genera JSON, Excel y sus hashes SHA-256 en el repositorio privado de respaldos.

## 6. Usarlo desde el celular

Abrí la URL de Render en Chrome, iniciá sesión con la contraseña principal y elegí **Agregar a pantalla de inicio**. El sistema es responsive y funciona desde el teléfono.

## Importante

No se debe considerar terminada la migración hasta comprobar que Render responde, Neon contiene los datos importados, el acceso móvil funciona y Actions generó al menos un archivo Excel válido. Manus no es el destino final de este despliegue.
