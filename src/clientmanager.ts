import net from 'net'
import { Client } from './client'
import { handleRequest } from './router'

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
        if (message[0] === '/') {
            const [type, msg] = handleRequest(message)
            if (type === '/nick' && msg) {
                this.handleNickname(sender, msg)
            }
        } else {
            this.broadcast(sender, message)
        }
    }

    handleNickname(sender: Client, nickname: string) {
        const arr = this.clients.filter(c => c.nickname === nickname)
        if (arr.length > 0) {
            sender.socket.write(`Nickname "${nickname}" is already in use\n`)
            return
        }

        let client = this.clients.filter(c => c.socket === sender.socket)[0]
        if (client) {
            const prevNickname = client.nickname
            client.nickname = nickname
            this.clients = this.clients.map(c => {
                return c.socket === client.socket ? client : c
            })
            client.socket.write(`You are now known as ${client.nickname}\n`)
            this.broadcast(sender, `${prevNickname} is now known as ${client.nickname}`)
        }
    }

    broadcast(sender: Client, message: string) {
        const date = new Date
        this.clients
            .filter(c => c.socket !== sender.socket)
            .forEach(c => c.socket.write(
                `${date.toLocaleTimeString()} ${sender.nickname}: ${message}\n`
            ))
    }
}
