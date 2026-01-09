import type { Request, Response, NextFunction } from 'express';
import type { Socket } from 'socket.io';

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  // TODO: verify JWT/Firebase; in demo, pass-through
  (req as any).userId = (req.headers['x-demo-user'] as string) || undefined;
  next();
}

export async function authenticateSocket(socket: Socket, next: (err?: any) => void) {
  // TODO: verify token; in demo, attach optional userId
  const token = (socket.handshake.auth as any)?.token || (socket.handshake.headers['x-demo-token'] as string);
  (socket as any).userId = token ? 'demo-user' : undefined;
  next();
}
