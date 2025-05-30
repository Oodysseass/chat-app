import net from 'net'
import { ClientManager } from './clientmanager'
import { loadState } from './persistence';

const PORT = process.env.PORT || 8080

const state = await loadState()
const clientManager = new ClientManager(state);

const server = net.createServer((socket) => {
	clientManager.addClient(socket)
});

server.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`)
});
