import net from 'net'
import { Client } from './client'
import { handleRequest } from '../shared/router'
import { formatChat, formatNotification, formatSystem } from '../shared/formatter'
import { type CommandPayload, type ChatState, type ChatUser, type CommandResult } from '../shared/types'
import { handleNickname } from '../commands/nick'
import { handleLogin } from '../commands/login'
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
        const client = new Client(socket)
        client.socket.write(formatSystem(`Welcome, guest!\n Please login using your nickname. If you don't have an account leave the nickname empty and a random one will be assigned to you.`))

        client.socket.on('close', () => {
            client.log('Client disconnected')
            this.broadcastNotification(client, `${client.nickname} is now offline`)
            this.removeClient(client)
        })

        client.socket.on('data', (data) => { client.handleMsg(data.toString()) })
        client.on('message', message => this.handleMessage(client, message))

        this.clients.push(client)
    }

    removeClient(client: Client) {
        this.clients = this.clients.filter(c => c.socket !== client.socket)
    }

    updateClient(client: Client) {
        this.clients = this.clients.map(c => c.socket === client.socket ? client : c)
    }

    addUser(client: Client) {
        this.users.push({ id: client.id, nickname: client.nickname })
        saveState({ nextId: this.nextId, users: this.users })
    }

    updateUser(client: Client) {
        this.users = this.users.map(user => user.id !== client.id ? user : { id: user.id, nickname: client.nickname })
        saveState({ nextId: this.nextId, users: this.users })
    }

    handleMessage(sender: Client, message: string) {
        const command: CommandPayload = handleRequest(message)

        if (command.name !== 'error' && command.name !== 'login' && !sender.authenticated) {
            sender.socket.write(formatSystem(`Received command "${command.name}" but user is not logged in`))
            return
        }

        let result: CommandResult = { save: false }
        switch(command.name) {
            case 'login':
                result = handleLogin(sender, command.args[0], this)
                break;
            case 'nick':
                result = handleNickname(sender, command.args[0], this)
                break;
            case 'error':
                result.save = false
                result.userMsg = `Error: ${command.args.join(' ')}`
                break;
            default:
                result.broadcastMsg = command.args.join(' ')
                break;
        }

        if (result.save) saveState({ nextId: this.nextId, users: this.users })
        if (result.userMsg) sender.socket.write(formatSystem(result.userMsg))
        if (result.notifyMsg) this.broadcastNotification(sender, result.notifyMsg)
        if (result.broadcastMsg) this.broadcastMessage(sender, result.broadcastMsg)
    }

    broadcastNotification(sender: Client, message: string) {
        this.clients
            .filter(c => c.socket !== sender.socket)
            .forEach(c => c.authenticated ? c.socket.write(formatNotification(message)) : null)
    }

    broadcastMessage(sender: Client, message: string) {
        this.clients
            .filter(c => c.socket !== sender.socket)
            .forEach(c => c.authenticated ? c.socket.write(formatChat(sender.nickname, message)) : null)
    }

    findUserByNickname(nickname: string): ChatUser | undefined {
        return this.users
                    .find(user => user.nickname === nickname)
    }

    isNicknameTaken(nickname: string): boolean {
        return this.users.filter(user => user.nickname === nickname).length > 0
    }
}
