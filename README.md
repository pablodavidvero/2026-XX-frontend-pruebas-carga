# 2026-XX-frontend-pruebas-carga

Frontend de las pruebas de carga de los módulos de Servicios MP. Desde aquí se
lanza una corrida (qué escenario, en qué ambiente, con cuántos usuarios y qué
mezcla de comportamientos), se sigue su avance, se revisa el resultado y se
descarga el reporte. Habla con `2026-XX-back-pruebas-carga`.

La herramienta está armada como un módulo especializado que corre por su
cuenta: la sesión la resuelve `2026-47-sesion-react-siamp` en modo
independiente (acceso con la cuenta institucional del SSO, elección de rol,
vigilancia del token y reingreso al caducar), y las peticiones al backend salen
de `crearHttpConSesion`. Por ahora no se monta dentro de Servicios MP; cuando
tenga su propio tag en el SSO, `VITE_TAG_SYSTEM` y el cliente OAuth pasan a ser
los suyos (hoy se entra con los del portal). Los usuarios de prueba con los que
corre cada escenario los administra el backend.

## Preparación

1. `nvm use` (Node 22.12.0) y `yarn install`.
2. Copiar `.env.ejemplo` a `.env.localhost` y completar `VITE_PASS_OAUTH` y
   `VITE_CRYPTO_KEY` con los valores del portal del ambiente. Para `yarn dev:dev`
   o un build de DE, lo mismo en `.env.development`.
3. Levantar el backend (`yarn dev:backend`, asume la carpeta hermana) y luego
   `yarn dev` (http://localhost:5190).

## Pantallas

- **Corridas**: historial, la más reciente primero; indica si hay una en curso.
- **Nueva corrida**: escenario, ambiente, usuarios, rampa, pausas, peso de cada
  variante y opciones del escenario. Incluye el reinicio del escenario cuando
  el módulo lo expone; si no, muestra el procedimiento manual.
- **Detalle**: avance mientras corre; al terminar, indicadores, tiempos del
  proceso completo, por variante, por paso, errores inesperados, por usuario y
  descarga del reporte en Markdown.

## Convenciones

- Componentes de `2026-40-ui-react-siamp`; MUI solo para los iconos y el tema.
- Sesión de `2026-47-sesion-react-siamp`: ninguna pantalla lee el token ni
  implementa login, rol o reingreso propios.
- Alias `@/` para importar desde `src`.
- Lint con las reglas de SonarQube del pipeline (`yarn lint`), pruebas con
  Vitest (`yarn test:run`), cobertura con `yarn test:coverage`.
