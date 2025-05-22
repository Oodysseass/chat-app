import net from 'net'
import { Client } from './client'
import { handleRequest } from './router'
import { formatChat, formatSystem } from './formatter'
import { type CommandPayload } from './types'
import { handleNickname } from './commands'

export class ClientManager {
    clients: Client[] = []
    nextId: number = 0

    addClient(socket: net.Socket) {
        const id = this.nextId++
        this.clients.push(new Client(socket, id, this))
    }

    removeClient(client: Client) {
        this.clients = this.clients.filter(c => c.socket !== client.socket)
    }

    handleMessage(sender: Client, message: string) {
        const command: CommandPayload = handleRequest(message)

        switch(command.name) {
            case '/nick':
                if (typeof command.args[0] === 'undefined') {
                    console.log(`Received command "/nick" but received "undefined"`)
                }
                handleNickname(sender, command.args[0] ?? " ", this)
                break;
            default:
                this.clientBroadcast(sender, command.args.join(' '))
                break;
        }
    }

    clientBroadcast(sender: Client, message: string) {
        this.clients
            .filter(c => c.socket !== sender.socket)
            .forEach(c => c.socket.write(formatChat(sender.nickname, message)))
    }

    systemBroadcast(message: string) {
        this.clients
            .forEach(c => c.socket.write(formatSystem(message)))
    }

    findClientBySocket(socket: net.Socket): Client | undefined {
        return this.clients
                    .filter(c => c.socket === socket)[0]
    }

    isNicknameTaken(nickname: string): boolean {
        return this.clients.filter(c => c.nickname === nickname).length > 0
    }
}
