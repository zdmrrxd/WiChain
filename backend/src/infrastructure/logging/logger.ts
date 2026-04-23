type LogLevel = 'info' | 'warn' | 'error' | 'debug';

const write = (level: LogLevel, message: string, meta?: unknown) => {
  const payload = meta === undefined ? '' : ` ${JSON.stringify(meta)}`;
  const line = `[${new Date().toISOString()}] ${level.toUpperCase()} ${message}${payload}`;

  if (level === 'error') {
    console.error(line);
    return;
  }

  if (level === 'warn') {
    console.warn(line);
    return;
  }

  console.log(line);
};

export const logger = {
  info: (message: string, meta?: unknown) => write('info', message, meta),
  warn: (message: string, meta?: unknown) => write('warn', message, meta),
  error: (message: string, meta?: unknown) => write('error', message, meta),
  debug: (message: string, meta?: unknown) => {
    if (process.env.NODE_ENV !== 'production') {
      write('debug', message, meta);
    }
  }
};
