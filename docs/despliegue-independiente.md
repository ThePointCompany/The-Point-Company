# The Point Company en un servidor propio (Render + Aiven), sin depender de Manus

El código y los respaldos viven en tu GitHub (ThePointCompany). El sistema corre en Render
(plan gratuito) y la base de datos MySQL en Aiven (plan gratuito). Todos los días, a las 23:59
(hora de Argentina), GitHub Actions pide el respaldo; el sistema genera el Excel y lo guarda en
el repositorio privado `ThePointCompany/ThePointCompany-backups` (carpeta `daily`).

## 1. Token de GitHub

github.com → foto → Settings → Developer settings → Personal access tokens → **Tokens (classic)**
→ Generate new token (classic) → vencimiento 1 año → tildar **repo** → Generate token.
Copiar el token (empieza con `ghp_`). Se usa en los pasos 3, 4 y 5.

## 2. Base de datos gratis (Aiven)

1. aiven.io → crear cuenta gratis → New service → **MySQL** → plan **Free**.
2. Cuando esté activa, en Overview copiar el **Service URI** (`mysql://usuario:clave@host:puerto/defaultdb?ssl-mode=REQUIRED`).
3. El nombre de la base es `defaultdb`.

## 3. Servidor gratis (Render)

1. render.com → crear cuenta con GitHub → New → **Blueprint** → elegir el repositorio `The-Point-Company`.
2. Render lee `render.yaml` y pide las variables:
   - `DATABASE_URL`: el Service URI de Aiven (del paso 2).
   - `THE_POINT_SHARED_PASSWORD`: contraseña de los socios.
   - `THE_POINT_EDITOR_PASSWORD`: contraseña del editor restringido.
   - `GITHUB_BACKUP_TOKEN`: el token del paso 1.
   - `BACKUP_TRIGGER_SECRET`: cualquier frase larga (la misma en GitHub, paso 5).
3. Deploy. La dirección queda como `https://the-point-company.onrender.com`.

## 4. Importar tus datos (una sola vez)

GitHub → repositorio `The-Point-Company` → Settings → Secrets and variables → Actions →
New repository secret:
- `DATABASE_URL` (igual que en Render)
- `GITHUB_BACKUP_TOKEN` (token del paso 1)

Después: pestaña **Actions** → “Importar datos del VPS a la base nueva” → **Run workflow**.
Al final el log muestra los totales (productos 128, ventas 109, clientes 85).

## 5. Respaldo diario automático

En el mismo lugar (Secrets):
- `APP_URL`: la dirección de Render, por ejemplo `https://the-point-company.onrender.com`
- `BACKUP_TRIGGER_SECRET`: la misma frase larga del paso 3

Listo: “Respaldo diario en Excel” corre todos los días a las 02:59 UTC (23:59 en Argentina) y
también se puede lanzar a mano desde Actions → Run workflow.

## Notas

- El plan gratuito de Render “duerme” el servidor cuando nadie lo usa: la primera visita del día
  puede tardar 30–60 segundos en cargar.
- Si cambiás la contraseña, actualizá `THE_POINT_SHARED_PASSWORD` en Render y redeploy.
- Instalar en el celular: abrir la dirección en Chrome → menú → “Instalar app” (o “Agregar a pantalla de inicio”).
