# WebAR Card Collection

Sitio web con un álbum de cartas coleccionables y un escáner de realidad
aumentada (WebAR). El usuario apunta la cámara del teléfono a una carta
impresa: la aplicación la reconoce, muestra encima un modelo 3D con un panel
de información y la desbloquea en su colección. Funciona en el navegador, sin
instalar una app ni compilar nada.

## Funciones

- **Inicio** (`index.html`): carrusel con las cartas destacadas y accesos a la
  colección y al escáner.
- **Cartas** (`cards.html`): todas las cartas de la colección. Las bloqueadas
  muestran el dorso y "???"; las desbloqueadas se voltean la primera vez que
  aparecen en pantalla y después quedan descubiertas. Incluye una cuenta
  regresiva configurable.
- **Escáner** (`scanner.html`): abre la cámara a pantalla completa.
  - Al detectar una carta muestra una silueta brillante durante 2 s y luego el
    modelo 3D con una explosión de estrellas, un sonido y un panel con el
    título y los datos de la carta, que siempre mira a la cámara.
  - Reconoce varias cartas a la vez (hasta el número de cartas configuradas).
  - El botón **Capturar** retira el modelo con partículas y un sonido; el botón
    pasa a **REINICIAR**, que lo vuelve a mostrar.
  - La primera vez que se detecta una carta aparece el aviso "¡Carta
    desbloqueada!" con un enlace a la colección.
  - **VOLVER**, la tecla Escape o el botón atrás del teléfono cierran la
    cámara.
- **Colección en el navegador**: las cartas desbloqueadas se guardan en
  `localStorage`; si el navegador lo bloquea, duran mientras la página esté
  abierta.
- **Métricas de uso (opcional)**: envía a una hoja de cálculo de Google tres
  eventos anónimos (visita, apertura de la cámara y carta detectada), una sola
  vez por sesión. Con la URL vacía no se envía nada.

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html`, `cards.html`, `scanner.html` | Páginas del sitio |
| `css/style.css`, `css/ar.css` | Estilos del sitio y del escáner |
| `js/config/cards.js` | **Cartas de la colección**: título, imagen, target, modelo 3D, escala, rotación y datos del panel |
| `js/config/site.js` | Textos del sitio, prefijo de almacenamiento y eventos |
| `js/config/env.js` | Configuración en tiempo de ejecución (métricas y cuenta regresiva) |
| `js/pages/` | Lógica de cada página (`home`, `cards`, `scanner`) y la común (`common`) |
| `js/lib/` | Lógica sin interfaz: colección, cuenta regresiva, métricas y ciclo del botón Capturar |
| `js/ar/` | Motor AR: `main.js` (MindAR + Three.js), `config.js` (textos, tiempos, íconos, sonidos) y `target-config.js` |
| `apps-script/Code.gs` | Receptor de las métricas (Google Apps Script sobre una hoja de cálculo) |
| `assets/cards/` | Imágenes de las cartas que se ven en el sitio |
| `assets/targets/targets.mind` | Cartas compiladas para el reconocimiento de imagen |
| `assets/targets/source/` | Imágenes originales de las cartas, para imprimir y para recompilar el `.mind` |
| `assets/models/` | Modelos 3D (`.glb`), uno por carta |
| `assets/img/`, `assets/icons/` | Logo, decoraciones e íconos |
| `docker/` | nginx con `/health` y script que genera `env.js` |
| `tests/` | Pruebas automáticas (`node:test`) |

Las 12 cartas incluidas son de ejemplo: imágenes abstractas numeradas del 01
al 12, cada una asociada a un modelo 3D.

## Requisitos

- Para usarla: un teléfono con cámara (Chrome en Android o Safari en iOS),
  conexión a internet (Three.js, MindAR, Bootstrap, Swiper y las fuentes se
  cargan desde CDN) y la página servida por **HTTPS** o desde `localhost`.
- Para servirla: Docker con Compose v2.24 o superior, o Node.js 20 o superior.
- Las cartas impresas (o mostradas en otra pantalla): `assets/targets/source/`.

## Instalación

### Con Docker

```bash
cp .env.example .env
docker compose up --build -d
curl http://localhost:8000/health      # OK
docker compose down                    # para detener
```

El sitio queda en `http://localhost:8000`.

### Sin Docker

```bash
npm start            # sirve la carpeta en http://localhost:8000
```

Cualquier servidor de archivos estáticos sirve. Sin Docker, la configuración
se edita a mano en `js/config/env.js`.

### Probar en el teléfono

La cámara solo funciona por HTTPS. Publica el contenedor detrás de un proxy
inverso o un túnel con HTTPS, o sube la carpeta a un hosting estático con
HTTPS.

## Configuración

Variables del archivo `.env` (el contenedor las escribe en `js/config/env.js`
al arrancar):

| Variable | Por defecto | Descripción |
|---|---|---|
| `WEB_PORT` | `8000` | Puerto publicado |
| `ANALYTICS_URL` | vacío (sin métricas) | URL `/exec` de la aplicación web de Apps Script |
| `ANALYTICS_PROJECT` | `card-collection` | Nombre del proyecto en cada evento; debe coincidir con `PROYECTO` de `Code.gs` |
| `COUNTDOWN_DATE` | vacío ("Próximamente") | Fecha objetivo de la cuenta regresiva, en ISO 8601 (por ejemplo `2026-12-31T12:00:00-05:00`) |

### Cambiar las cartas

1. Diseña las imágenes de las cartas (con buen contraste y muchos detalles; se
   reconocen mejor).
2. Compílalas en un solo archivo `.mind` con el compilador de MindAR
   (<https://hiukim.github.io/mind-ar-js-doc/tools/compile>), en el orden en
   que quieras numerarlas, y reemplaza `assets/targets/targets.mind`.
3. En `js/config/cards.js`, deja una entrada por carta. `targetIndex` es la
   posición de la imagen dentro del `.mind` (empezando en 0); con `null`, la
   carta aparece en el álbum pero no se puede escanear.
4. Ajusta `scale` y `rotation` de cada modelo hasta que se vea bien sobre la
   carta, y marca con `featured: true` las que van en el carrusel del inicio.

### Textos, sonidos y estilos

- Textos del escáner, tiempos y sonidos: `js/ar/config.js`. Con `PATHS.foundSound`
  y `PATHS.captureSound` vacíos, los sonidos se sintetizan en el navegador;
  para usar archivos propios, pon su ruta.
- Marca de la barra de navegación, pie de página y prefijo de almacenamiento:
  `js/config/site.js`.
- Colores: variables CSS al inicio de `css/style.css`.

### Métricas en Google Sheets

1. Crea una hoja de cálculo de Google y abre **Extensiones → Apps Script**.
2. Pega el contenido de `apps-script/Code.gs` y guarda.
3. Ejecuta una vez la función `configurar` (crea las hojas *Eventos* y
   *Resumen*) y acepta los permisos.
4. **Implementar → Nueva implementación → Aplicación web**, con "Ejecutar
   como: yo" y "Quién tiene acceso: cualquier usuario".
5. Copia la URL que termina en `/exec` en `ANALYTICS_URL`.

Cada evento guarda: fecha, evento (`visita`, `inicio_ar`, `carta_detectada`),
identificador aleatorio del dispositivo y de la sesión, sistema operativo y
versión, navegador, tipo de dispositivo, modelo (solo Android), página, carta
y userAgent. La hoja *Resumen* cuenta dispositivos únicos por evento y
sistema. Quien publique el sitio debe informar a los usuarios de esta
recolección según la normativa aplicable.

## Pruebas

```bash
npm test
```

Resultado esperado: `pass 22`, `fail 0`. Revisan la configuración de las
cartas (que existan imágenes, modelos y targets), la colección, la cuenta
regresiva, las métricas (con `fetch` simulado), el ciclo del botón Capturar,
las rutas locales de las páginas y el script `docker/env.sh`. El
reconocimiento de imágenes real solo se puede probar con un teléfono y las
cartas.

Para reiniciar la colección en un navegador, abre la consola en la página de
cartas y ejecuta `cardCollection.reset()`.

## Solución de problemas

| Síntoma | Causa | Solución |
|---|---|---|
| "No se pudo iniciar la cámara" | La página no está en HTTPS o se negó el permiso | Servir por HTTPS o `localhost` y aceptar el permiso |
| "No se pudo cargar la experiencia AR" | Sin conexión a las CDN | Revisar la conexión y tocar el botón de la cámara |
| No reconoce la carta | Poca luz, reflejos o carta distinta de las del `.mind` | Mejor luz, sin brillo, y usar las imágenes de `assets/targets/source/` |
| El modelo se ve muy grande, pequeño o girado | `scale` o `rotation` de la carta | Ajustarlos en `js/config/cards.js` |
| La carta no aparece desbloqueada en el álbum | El navegador bloquea `localStorage` (modo privado) | Usar una ventana normal |
| No llegan eventos a la hoja | `ANALYTICS_URL` vacía, URL de prueba (`/dev`) o `ANALYTICS_PROJECT` distinto de `PROYECTO` | Usar la URL `/exec` y el mismo nombre de proyecto |
| `/health` no responde | El contenedor no arrancó | `docker compose logs web` |

## Licencias de terceros

Three.js 0.160.0 (MIT), MindAR 1.2.5 (MIT), Bootstrap 5.3.3 y Bootstrap Icons
1.11.3 (MIT) y Swiper 11 (MIT), todos por CDN. Fuentes Bungee, Press Start 2P
y Jersey 20 de Google Fonts (SIL Open Font License 1.1).
