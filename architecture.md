# Arquitectura vigente y cambios de análisis

## Aplicación existente

El panel administrativo es independiente de la landing pública. Usa React, TypeScript y Vite en `client/`; Express y tRPC en `server/`; Drizzle ORM y MySQL para persistencia. Las consultas de negocio están protegidas. El sistema se aloja en Manus (servidor Express en contenedor y base MySQL administrada); ya no depende de Docker Compose, Railway ni cron del VPS. La autenticación es la contraseña compartida (`server/_core/sharedAuth.ts`) y la del editor (`server/_core/editorAuth.ts`); la autenticación de Manus queda disponible para las llamadas programadas (`sdk.authenticateRequest`).

La vista y navegación principal están en `client/src/pages/Home.tsx`; los estilos compartidos, en `client/src/index.css`. `trpc.business.products` devuelve el inventario activo y `trpc.business.sales` devuelve ventas no anuladas con sus ítems. La base de datos y sus migraciones son datos persistentes compartidos: esta funcionalidad no requiere escribir en ellas.

## Capital por rubro

Usar el inventario activo ya consultado por la pantalla (`allProducts`) y agruparlo en cliente por `category`. Para cada producto, el valor actual es `stock × cost`; sumar valores por rubro y calcular el porcentaje sobre el total valorizado con costo positivo. La aplicación ya usa esta misma regla para el KPI actual de inventario. Los sabores/variantes comparten el costo unitario del producto padre y su stock ya se sincroniza con el stock del producto.

El resumen es independiente del período seleccionado para ventas. Los productos con stock pero costo cero se informan aparte y no se les atribuye una proporción ficticia. No se agrega consulta, tabla ni migración.

## Historial de compras del cliente

Reutilizar las ventas no anuladas y sus ítems que Home ya carga para la vista de Ventas. `CustomersView` filtra por `customerId` y abre una ventana de solo lectura con fecha, total, estado, descripciones, variante y cantidad. No se agrega endpoint ni mutación, porque el conjunto de ventas ya está disponible en la sesión y contiene el detalle necesario.

## Validación

Agregar pruebas unitarias a la función pura de agrupación/porcentajes y ejecutar `pnpm check`, `pnpm test` y `pnpm build`. No conectarse a MySQL ni probar mutaciones sobre los registros compartidos. Revisar la UI en escritorio y ancho móvil antes de publicar.
## Respaldo diario en Excel y GitHub

`server/backup.ts` arma el snapshot (JSON), lo convierte en Excel con `server/excelBackup.ts` (exceljs, una hoja por tabla más "Inicio"), guarda copias privadas en el almacenamiento del proyecto (`private/backups/...`, servidas solo con URL firmada vía `backup.download`) y sube `pointdesk-AAAA-MM-DD.xlsx|json|sha256` a `daily/` en `ThePointCompany/ThePointCompany-backups` mediante la API de contenidos de GitHub (`server/githubBackup.ts`, token `GITHUB_BACKUP_TOKEN`). `backup_snapshots.storageKey` guarda la clave del Excel y `storageUrl` la del JSON. La programación usa el endpoint `/api/scheduled/daily-backup` con cron `0 59 2 * * *` (UTC), creado con `manus-heartbeat` después de publicar.
