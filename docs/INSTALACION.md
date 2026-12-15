# Guía de instalación — Demo Formón (AndeanCode)

> Qué instalar en tu computador para trabajar en la demo, con qué versión y de dónde descargarlo.
> Sistema: **Windows 10/11 de 64 bits**. Versiones revisadas el 29-nov-2026.
> Regla: si al instalar aparece un **parche** más nuevo de la misma línea (por ejemplo 24.22.4 en vez de 24.22.3), instala ese. Los parches son correcciones de seguridad. **No** cambies de línea (por ejemplo de Node 24 a 26) sin registrarlo en `DECISIONES.md`.

---

## 0. Resumen

| Herramienta | Versión | Para qué | Dónde se instala |
|---|---|---|---|
| Git for Windows | **2.56.0** | Control de versiones; Claude Code lo usa en Windows | Tu máquina |
| Node.js | **24.22.3 LTS ("Krypton")**, con nvm para Windows | Ejecuta Astro, las pruebas y las herramientas | Tu máquina |
| pnpm | **11.x** (la más reciente de la línea 11) | Instala las dependencias del proyecto | Tu máquina |
| Visual Studio Code | Última estable (mínimo **1.94**) | Editor | Tu máquina |
| Extensión Claude Code | Última | Claude Code dentro de VS Code | VS Code |
| GitHub CLI (`gh`) | Última | Crear y revisar PR desde la terminal (opcional, recomendado) | Tu máquina |
| Astro, Preact, Tailwind, TypeScript, Vitest, Playwright, ESLint, Prettier, Wrangler | Las fija el proyecto | Todo lo de la demo | **Dentro del proyecto** (no se instalan a mano) |

**No necesitas:** Docker, base de datos, ni instalar Astro de forma global.

---

## 1. Git for Windows 2.56.0

1. Descarga: <https://git-scm.com/install/windows> → "Click here to download" (x64).
2. En el instalador, deja todo por defecto **excepto**:
   - *Default editor* → **Visual Studio Code**.
   - *Initial branch name* → **Override… → `main`**.
   - *PATH* → "Git from the command line and also from 3rd-party software" (la opción recomendada).
3. Cierra y vuelve a abrir la terminal. Verifica:
   ```powershell
   git --version
   ```
4. Configura tu identidad. **Ojo: el repositorio es público**, así que usa el correo privado que te da GitHub y no tu correo personal:
   - En GitHub → *Settings → Emails* → activa **"Keep my email addresses private"** y copia el correo que termina en `@users.noreply.github.com`.
   ```powershell
   git config --global user.name "Samuel Giraldo Villada"
   git config --global user.email "TU_ID+TU_USUARIO@users.noreply.github.com"
   git config --global init.defaultBranch main
   ```

---

## 2. Node.js 24.22.3 LTS

**Por qué la 24 y no la 26:** la 24 es LTS (soporte largo) hasta abril de 2028. Es la línea más probada por Astro, pnpm y GitHub Actions, y cumple el mínimo de Astro 7 (Node 22.23.4). La 26 apenas pasó a LTS en octubre de 2026; no la necesitamos.

Tú ya usas **nvm para Windows** (tienes 22.23.4, 22.12.0 y 20.18.0), así que agregamos la 24 sin tocar las otras. Inmuebles El Guarzo sigue con la suya.

1. Revisa la versión de nvm (si es muy vieja, actualízala desde <https://github.com/coreybutler/nvm-windows/releases>):
   ```powershell
   nvm version
   ```
2. Instala y activa Node 24:
   ```powershell
   nvm install 24.22.3
   nvm use 24.22.3
   node -v
   ```
   `node -v` debe mostrar `v24.22.3`. Si `nvm use` falla por permisos, abre la terminal **como administrador** y repítelo: nvm para Windows necesita permisos para cambiar el acceso directo de Node.
3. **Ten en cuenta:**
   - En nvm para Windows, la versión activa es **la misma para todo el computador**. Si después trabajas en El Guarzo, vuelve con `nvm use 22.23.4`.
   - nvm para Windows **no cambia solo** al entrar a la carpeta del proyecto. Acostúmbrate a ejecutar `nvm use 24.22.3` al empezar a trabajar en Formón. El repositorio traerá un `.nvmrc` con la versión, como referencia y para GitHub Actions.
   - Los paquetes globales (como pnpm) se instalan **por versión de Node**. Por eso pnpm se instala en el paso 3 *después* de activar la 24.

---

## 3. pnpm 11

**Qué es:** el gestor de paquetes del proyecto, como npm pero más rápido y estricto.

**Por qué la 11 y no la 12:** la 12 es estable desde agosto de 2026, pero la etiqueta `latest` de npm todavía apunta a la 11 y winget no la ofrecía al salir. La 11 es la opción "por defecto" estable.

Con Node 24 activo (`nvm use 24.22.3`):
```powershell
npm install -g pnpm@11
pnpm -v
```
Debe mostrar `11.x.x`. La última que vimos fue **11.28.5** (6-oct-2026); si hay una 11 más nueva, se instala sola con ese comando.

> **Detalle de pnpm 11:** por seguridad, por defecto **no instala paquetes publicados hace menos de 24 horas**. Si algún día una instalación "no encuentra" una versión recién salida, es por eso. Es normal.

El proyecto fija la versión exacta de pnpm en `package.json` (campo `packageManager`), y GitHub Actions usa esa misma.

---

## 4. Visual Studio Code

1. Descarga: <https://code.visualstudio.com/> → **Windows x64, User Installer**.
2. En el instalador marca: **"Add to PATH"** y **"Add 'Open with Code' action"**.
3. Verifica (mínimo **1.94**, lo que pide la extensión de Claude Code):
   ```powershell
   code --version
   ```

### Extensiones

Instálalas con `Ctrl+Shift+X` y la búsqueda por nombre, o con el comando de la última columna. El repositorio traerá un `.vscode/extensions.json` que te las sugiere solo.

| Extensión | Para qué | Comando |
|---|---|---|
| **Claude Code** (Anthropic) | El asistente que escribe el código | Buscar "Claude Code" en el Marketplace |
| **Astro** | Colores, autocompletado y errores en archivos `.astro` | `code --install-extension astro-build.astro-vscode` |
| **Tailwind CSS IntelliSense** | Autocompleta las clases de Tailwind | `code --install-extension bradlc.vscode-tailwindcss` |
| **ESLint** | Muestra los errores del linter mientras escribes | `code --install-extension dbaeumer.vscode-eslint` |
| **Prettier** | Formatea el código al guardar | `code --install-extension esbenp.prettier-vscode` |
| Playwright Test *(opcional)* | Ejecutar las pruebas de navegador desde VS Code | `code --install-extension ms-playwright.playwright` |
| GitHub Pull Requests *(opcional)* | Revisar los PR de Juan Camilo dentro de VS Code | `code --install-extension GitHub.vscode-pull-request-github` |

### Claude Code: notas
- Necesita una suscripción paga de Claude (**Pro** sirve) y se inicia sesión la primera vez que abres el panel. No hace falta clave de API.
- La extensión trae su propia copia de Claude Code. Solo si quieres escribir `claude` en la terminal integrada debes instalar la versión de terminal aparte (no es necesario para la demo).
- En Windows, Claude Code usa Git for Windows (paso 1), así que instala Git antes.
- Documentación: <https://code.claude.com/docs/en/vs-code>

---

## 5. GitHub CLI (opcional, recomendado)

Sirve para que tú, o Claude Code, creen y revisen pull requests desde la terminal.
```powershell
winget install --id GitHub.cli
```
Cierra y vuelve a abrir la terminal:
```powershell
gh --version
gh auth login
```
En `gh auth login` elige: **GitHub.com → HTTPS → Login with a web browser**.

---

## 6. Lo que instala el proyecto (no lo instales a mano)

Cuando el repositorio exista, todo esto se instala con un solo comando dentro de la carpeta:
```powershell
pnpm install
```
Las versiones exactas quedan escritas en `pnpm-lock.yaml`, para que tu máquina, la de Juan Camilo y GitHub Actions usen exactamente lo mismo.

Versiones de `package.json` al 14-dic-2026 (después de las actualizaciones de Dependabot #12 y #13):

| Paquete | Versión | Qué es |
|---|---|---|
| `astro` | 7.5.0 (línea 7, D-25) | El framework del sitio |
| `@astrojs/preact` + `preact` | 6.1.7 · 10.29.8 | Las islas interactivas (plano de la ficha y cotizador) |
| `@astrojs/sitemap` | 3.7.7 | El `sitemap.xml` |
| `tailwindcss` + `@tailwindcss/vite` | 4.3.5 | Los estilos |
| `typescript` | 6.0.3 (la línea que aceptan `@astrojs/check` y `typescript-eslint`) | Tipos |
| `vitest` + `@vitest/coverage-v8` | 5.1.2 | Pruebas unitarias y cobertura |
| `@playwright/test` + `@axe-core/playwright` | 1.66.0 · 4.14.1 | Pruebas de navegador y de accesibilidad |
| `eslint`, `typescript-eslint`, `prettier` y sus plugins de Astro | 10.16.0 · 8.75.0 · 3.10.2 | Calidad y formato del código |
| `wrangler` | 4.173.1 | Publicar en Cloudflare |

Playwright necesita descargar un navegador **una sola vez** (y otra vez cuando sube de versión, como la 1.66, que trae Chromium 160):
```powershell
pnpm exec playwright install chromium
```

---

## 7. Cuentas

| Cuenta | Para qué | Estado |
|---|---|---|
| GitHub (personal, owner de `andeancode-studio`) | Repositorio y PR | ✅ Activa la **verificación en dos pasos** si no la tienes |
| Cloudflare (de la agencia) | Publicar la demo | ✅ El repo se conecta a Cloudflare en el bloque B1 del `PLAN.md` |
| Claude (Pro compartido) | Claude Code | ✅ Tu horario: 5–10 p. m. |

---

## 8. Verificación final

Copia esto en PowerShell y anota los resultados en la tabla de abajo:
```powershell
git --version
node -v
pnpm -v
code --version
gh --version
```

| Herramienta | Versión instalada (llenar) | Fecha |
|---|---|---|
| Git | 2.56.1.windows.1 | 30-nov-2026 |
| Node.js | v24.22.3 (nvm para Windows 1.2.2) | 30-nov-2026 |
| pnpm | 11.29.0 | 30-nov-2026 |
| VS Code | 1.148.0 (extensión Claude Code 2.1.332) | 30-nov-2026 |
| GitHub CLI | 2.106.0 | 30-nov-2026 |

---

## 9. Problemas comunes

- **"pnpm : no se puede cargar el archivo… la ejecución de scripts está deshabilitada"**. Ejecuta esto una vez y vuelve a abrir la terminal:
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
  ```
- **"pnpm no se reconoce" justo después de `nvm use`**: pnpm se instaló en otra versión de Node. Con la 24 activa, vuelve a ejecutar `npm install -g pnpm@11`.
- **"node / git / pnpm no se reconoce como comando"**: cierra **todas** las terminales y VS Code y ábrelos de nuevo para que se actualice el PATH.
- **Saltos de línea (CRLF/LF)**: el repositorio traerá un `.gitattributes` que los normaliza. No cambies nada en Git.
