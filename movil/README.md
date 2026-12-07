# Apps de Android e iOS

Las apps son la misma web de la raíz del repositorio, empaquetada con [Capacitor 9](https://capacitorjs.com).
No hay que mantener dos versiones: cada cambio en la web entra en las apps en la siguiente compilación.

- Identificador: `io.github.luisdarp26.misviajes` · Nombre: **Mis viajes**
- `copiar-web.mjs` copia `index.html`, `app.js`, `catalogo.js`, `data.js`, `extra.css`, `movil.js`, `privacidad.html` y `vendor/` a `www/`.
- `../movil.js` solo actúa dentro de las apps: barra de estado, botón «atrás» de Android, enlaces externos en el navegador o la app de mapas, y correos de confirmación que abren la web publicada.
- Plugins: App (botón atrás), Browser (enlaces externos), SplashScreen.
- Iconos y pantalla de inicio: `assets/` → `npm run iconos`.

## Compilar

GitHub Actions lo hace solo (`.github/workflows/apps.yml`):

| Cuándo | Android | iOS |
|---|---|---|
| Cada cambio en `main` | APK de prueba (artefacto `android-apk-prueba`) | Comprueba que compila (simulador) |
| Actions → «Apps móviles» → Run workflow, o etiqueta `v1.2.3` | `.aab` firmado (artefacto `android-aab-google-play`) y, si hay cuenta de servicio, borrador en prueba interna de Google Play | Compila, firma y sube a TestFlight |

El número de compilación es el número de ejecución del workflow; la versión visible sale de `package.json` (`version`).

### Secretos (Settings → Secrets and variables → Actions)

| Secreto | Qué es |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Clave de subida de Android en base64 |
| `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | Contraseñas y alias de esa clave |
| `PLAY_SERVICE_ACCOUNT_JSON` | (Opcional) cuenta de servicio de Google Play para subir solo |
| `APPLE_TEAM_ID` | Team ID de Apple Developer (10 caracteres) |
| `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` | Clave de API de App Store Connect con rol Admin (el `.p8` completo) |

### En tu computador (opcional)

```
cd movil
npm ci
npm run sync          # copia la web y actualiza android/ e ios/
npx cap open android  # Android Studio
npx cap open ios      # Xcode (solo macOS)
```

Requiere Node 24 o superior, Java 21 y Android Studio; para iOS, un Mac con Xcode.
