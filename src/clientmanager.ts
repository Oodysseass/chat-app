import { Client } from './client'

export class ClientManager {
    clients: Client[] = []

    addClient(client: Client) {
        this.clients.push(client)
    }

    removeClient(client: Client) {
        this.clients = this.clients.filter(c => c.socket !== client.socket)
    }

    handleMessage(sender: Client, message: string) {
        this.clients.filter(c => c.socket !== sender.socket).forEach(c => c.socket.write(`${message}\n`))
    }
}
