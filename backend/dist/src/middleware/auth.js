export function authenticate(req, _res, next) {
    req.userId = req.headers['x-demo-user'] || undefined;
    next();
}
export async function authenticateSocket(socket, next) {
    const token = socket.handshake.auth?.token || socket.handshake.headers['x-demo-token'];
    socket.userId = token ? 'demo-user' : undefined;
    next();
}
//# sourceMappingURL=auth.js.map