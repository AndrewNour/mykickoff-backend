import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from './env';

let ioInstance: SocketIOServer | null = null;

export function initSocket(httpServer: HttpServer): SocketIOServer {
  const allowedOrigins = env.FRONTEND_URL.split(',').map((o) => o.trim());
  ioInstance = new SocketIOServer(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (
          !origin ||
          allowedOrigins.includes(origin) ||
          (env.NODE_ENV === 'development' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))
        ) {
          callback(null, true);
        } else {
          callback(new Error('Socket CORS blocked'));
        }
      },
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  ioInstance.on('connection', (socket) => {
    socket.on('match:subscribe', (matchId: string) => {
      if (matchId) socket.join(`match:${matchId}`);
    });

    socket.on('match:unsubscribe', (matchId: string) => {
      if (matchId) socket.leave(`match:${matchId}`);
    });

    socket.on('team:subscribe', (teamId: string) => {
      if (teamId) socket.join(`team:${teamId}`);
    });

    socket.on('draw:subscribe', (tournamentId: string) => {
      if (tournamentId) socket.join(`draw:${tournamentId}`);
    });
  });

  return ioInstance;
}

export function getIO(): SocketIOServer | null {
  return ioInstance;
}
