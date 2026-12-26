import { version } from '../package.json';

const levels = ['debug', 'info', 'warn', 'error'] as const;
type Level = (typeof levels)[number];
const configured = import.meta.env.LOG_LEVEL as Level;
const level = levels.includes(configured) ? configured : 'info';
const sceneId = Math.round(performance.timeOrigin);

export function gravityLog(
  severity: Level,
  message: string,
  context: Record<string, unknown> = {},
) {
  if (levels.indexOf(severity) < levels.indexOf(level)) return;
  console[severity](
    `${new Date().toISOString()} ${severity.toUpperCase()} [gravity] scene=${sceneId} ${message}`,
    context,
  );
}

function errorDetails(reason: unknown, depth = 0): Record<string, unknown> {
  const clean = (text: string) =>
    text.replace(
      /(bearer\s+|(?:password|token|api[_-]?key|cookie|authorization|cvv)\s*[:=]\s*)[^\s&]+/gi,
      '$1***',
    );
  if (!(reason instanceof Error)) return { message: clean(String(reason)) };
  const error = reason as Error & { code?: string; cause?: unknown };
  return {
    name: error.name,
    message: clean(error.message),
    code: error.code,
    stack: error.stack && clean(error.stack),
    cause: error.cause != null && depth < 5 ? errorDetails(error.cause, depth + 1) : undefined,
  };
}

export function observeGravityErrors() {
  const start = performance.now();
  const onError = (event: ErrorEvent) =>
    gravityLog(
      'error',
      'Необработанная ошибка страницы',
      errorDetails(event.error ?? event.message),
    );
  const onRejection = (event: PromiseRejectionEvent) =>
    gravityLog('error', 'Необработанное отклонение Promise', errorDetails(event.reason));
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  gravityLog('info', 'Инициализация сцены', {
    version,
    mode: import.meta.env.MODE,
    port: location.port,
    level,
  });
  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
    gravityLog('info', 'Сцена размонтирована', {
      durationMs: Math.round(performance.now() - start),
    });
  };
}

export function gravityImage(name: string, href: string) {
  const report = (loaded: boolean) => {
    const url = new URL(href, document.baseURI);
    const [entry] = performance.getEntriesByName(
      url.href,
      'resource',
    ) as PerformanceResourceTiming[];
    gravityLog(
      loaded ? 'debug' : 'error',
      loaded ? 'Текстура загружена' : 'Ошибка загрузки текстуры',
      {
        name,
        path: url.protocol === 'data:' ? 'inline' : url.pathname,
        durationMs: entry && Math.round(entry.duration),
        status: entry?.responseStatus,
        bytes: entry?.decodedBodySize,
      },
    );
  };
  return { href, onLoad: () => report(true), onError: () => report(false) };
}
