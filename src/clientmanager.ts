import net from 'net'
import { Client } from './client'
import { handleRequest } from './router'
import { formatChat, formatSystem } from './formatter'
import { type CommandPayload, type ChatState, type ChatUser } from './types'
import { handleNickname } from './commands/nick'
import { handleLogin } from './commands/login'
import { saveState } from './persistence'

export class ClientManager {
    clients: Client[] = []
    users: ChatUser[]
    nextId: number

    constructor(state: ChatState) {
        this.nextId = state.nextId
        this.users = state.users
    }

    addClient(socket: net.Socket) {
        this.clients.push(new Client(socket, this))
    }

    removeClient(client: Client) {
        this.clients = this.clients.filter(c => c.socket !== client.socket)
    }

    updateClient(client: Client, save = false) {
        this.clients = this.clients.map(c => c.socket === client.socket ? client : c)
        if (save) {
            this.users = this.users.map(user => user.id === client.id ? { id: user.id, nickname: client.nickname } : user)
            saveState({ nextId: this.nextId, users: this.users })
        }
    }

    addUser(client: Client) {
        this.users.push({ id: client.id, nickname: client.nickname })
        saveState({ nextId: this.nextId, users: this.users })
    }

    handleMessage(sender: Client, message: string) {
        const command: CommandPayload = handleRequest(message)

        if (command.name !== '/login' && !sender.authenticated) {
            sender.socket.write(formatSystem(`Received command ${command.name} but user is not logged in`))
            return
        }

        switch(command.name) {
            case '/login':
                handleLogin(sender, command.args[0], this)
                break;
            case '/nick':
                handleNickname(sender, command.args[0], this)
                break;
            case 'error':
                sender.socket.write(formatSystem(`Error: ${command.args.join(' ')}`))
                break;
            default:
                this.clientBroadcast(sender, command.args.join(' '))
                break;
        }
    }

    clientBroadcast(sender: Client, message: string) {
        this.clients
            .filter(c => c.socket !== sender.socket)
            .forEach(c => c.authenticated ? c.socket.write(formatChat(sender.nickname, message)) : null)
    }

    systemBroadcast(message: string) {
        this.clients
            .forEach(c => c.authenticated ? c.socket.write(formatSystem(message)) : null)
    }

    findClientBySocket(socket: net.Socket): Client | undefined {
        return this.clients
                    .find(c => c.socket === socket)
    }
    
    findUserByNickname(nickname: string): ChatUser | undefined {
        return this.users
                    .find(user => user.nickname === nickname)
    }

    isNicknameTaken(nickname: string): boolean {
        return this.users.filter(user => user.nickname === nickname).length > 0
    }
}
