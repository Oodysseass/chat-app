import net from 'net'
import { ClientManager } from './clientmanager'

const PORT = process.env.PORT || 8080

const clientManager = new ClientManager();

const server = net.createServer((socket) => {
	clientManager.addClient(socket)
});

server.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`)
});
