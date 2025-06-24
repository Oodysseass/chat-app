import net from 'net'
import { ClientManager } from './clientmanager'
import { ChatApp } from '../app/chatapp';
import { loadState } from './persistence';

const PORT = process.env.PORT || 8080

const state = await loadState()
const chatApp = new ChatApp(state)
const clientManager = new ClientManager(chatApp);

const server = net.createServer((socket) => {
	clientManager.addClient(socket)
});

server.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`)
});
