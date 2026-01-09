import type { Request, Response, NextFunction } from 'express';
import type { Socket } from 'socket.io';
export declare function authenticate(req: Request, _res: Response, next: NextFunction): void;
export declare function authenticateSocket(socket: Socket, next: (err?: any) => void): Promise<void>;
//# sourceMappingURL=auth.d.ts.map