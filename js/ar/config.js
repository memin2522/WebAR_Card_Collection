// Settings of the AR engine: icons, texts, timings and resources.
export const ICONS = {
  cameraOn: 'assets/icons/camera-ON.svg',
  cameraOff: 'assets/icons/camera-OFF.svg',
  badgeQr: 'assets/icons/qr.svg',
  badgeLoading: 'assets/icons/qr.svg',
};

export const STATUS_MESSAGES = {
  requestingCamera:
    'Solicitando acceso a la cámara... Por favor permite el acceso a la cámara.',
  scanning: 'Busca una carta con la cámara.',
  paused: 'Cámara en pausa. Toca el botón para continuar.',
  startError: 'No se pudo iniciar la cámara. Usa localhost o HTTPS y acepta los permisos.',
  targetDetected: (label) => `¡Encontraste ${label}!`,
  modelLoadError: (label) => `No se pudo cargar el modelo de ${label}.`,
  skeletonLoadError: (label) => `No se pudo cargar la silueta de ${label}.`,
};

export const UI_TEXT = {
  cameraStarting: 'Iniciando cámara AR',
  cameraPause: 'Pausar cámara AR',
  cameraResume: 'Reanudar cámara AR',
  cameraStart: 'Iniciar cámara AR',
  loading: 'Cargando',
  ready: 'Listo para comenzar',
  capture: 'Capturar',
  restart: 'REINICIAR',
  detected: (title) => `Carta detectada: ${title}`,
  cardUnlocked: (title) => `¡Carta desbloqueada: ${title}!`,
  engineLoadError: 'No se pudo cargar la experiencia AR. Revisa tu conexión e inténtalo de nuevo.',
  // Font of the 3D information panel (loaded by the page from Google Fonts)
  panelFont: '"Jersey 20", sans-serif',
};

export const TIMING = {
  particleGravity: 0.002,
  particleDecay: 0.95,
  pulseFadeMs: 400,
  skeletonHoldMs: 2000,
  skeletonFadeMs: 400,
};

export const DEFAULT_MODEL_SCALE = 1;
export const DEFAULT_MODEL_ROTATION = { x: Math.PI / 2, y: 0, z: 0 };
export const DEFAULT_SKELETON_ROTATION = { x: Math.PI / 2, y: 0, z: 0 };
export const IDENTITY_ROTATION = { x: 0, y: 0, z: 0 };

// Resource paths (relative to scanner.html). Empty sound = synthesized tone.
export const PATHS = {
  mind: 'assets/targets/targets.mind',
  captureSound: '',
  foundSound: '',
};
