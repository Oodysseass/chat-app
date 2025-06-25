import net from 'net'
import { Client } from './client'
import { ChatApp } from '../app/chatapp'

export class ClientManager {
    clients: Client[] = []
    chatApp: ChatApp

    constructor(chatApp: ChatApp) {
        this.chatApp = chatApp
        this.initializeChatApp()
    }

    initializeChatApp() {
        this.chatApp.on('message', (receiverId: number, message: string) => {
            const client = this.findClientById(receiverId)
            if (client) {
                client.socket.write(message)
            }
        })
        this.chatApp.on('quit', (id: number) => {
            const client = this.findClientById(id)
            if (client) {
                client.disconnect()
                this.removeClient(client)
            }
        })
    }

    addClient(socket: net.Socket) {
        const client = new Client(socket, this.chatApp)
        this.clients.push(client)
    }

    removeClient(client: Client) {
        this.clients = this.clients.filter(c => c.socket !== client.socket)
    }

    findClientById(id: number) {
        return this.clients.find(c => c.id === id)
    }
}
