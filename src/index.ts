import net from 'net';
import { Client } from './client';
import { ClientManager } from './clientmanager';

const PORT = process.env.PORT || 8080;

const clientManager = new ClientManager();

const server = net.createServer((socket) => {
  new Client(socket, clientManager);
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
