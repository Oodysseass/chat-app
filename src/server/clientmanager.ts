import net from 'net'
import { Client } from './client'
import { Room } from './room'
import { handleRequest } from '../shared/router'
import { formatNotification, formatSystem } from '../shared/formatter'
import { type CommandPayload, type AppState, type ChatUser, type CommandResult } from '../shared/types'
import { handleNickname } from '../commands/nick'
import { handleLogin } from '../commands/login'
import { handleMsg } from '../commands/msg'
import { handleRooms } from '../commands/rooms'
import { handleUsers } from '../commands/users'
import { handleJoin } from '../commands/join'
import { handleLeave } from '../commands/leave'
import { saveState } from './persistence'

export class ClientManager {
    clients: Client[] = []
    rooms: Room[]
    users: ChatUser[]
    nextId: number

    constructor(state: AppState) {
        this.rooms = state.rooms.map(r => new Room(r.name, r.chatHistory))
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
        this.save()
    }

    updateUser(client: Client) {
        this.users = this.users.map(user => user.id !== client.id ? user : { id: user.id, nickname: client.nickname })
        this.save()
    }

    save() {
        const rooms = this.rooms.map(r => ({ name: r.name, chatHistory: r.chatHistory }))
        saveState({ rooms, nextId: this.nextId, users: this.users})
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
                break
            case 'nick':
                result = handleNickname(sender, command.args[0], this)
                break
            case 'msg':
                result = handleMsg(sender, command.args, this)
                break
            case 'rooms':
                result = handleRooms(this.rooms)
                break
            case 'join':
                result = handleJoin(sender, command.args[0], this.rooms)
                break
            case 'leave':
                result = handleLeave(sender, this)
                break
            case 'users':
                result = handleUsers(sender, this.rooms)
                break
            case 'error':
                result.userMsg = `Error: ${command.args.join(' ')}`
                break
            default:
                const room = this.findRoomOfClient(sender)
                if (room) room.sendMessage(sender, command.args.join(' '))
                else result.userMsg = `You are not in any room to send a message`
                break
        }

        if (result.save) this.save()
        if (result.userMsg) sender.socket.write(formatSystem(result.userMsg))
        if (result.notifyMsg) this.broadcastNotification(sender, result.notifyMsg)
    }

    broadcastNotification(sender: Client, message: string) {
        this.clients
            .filter(c => c.socket !== sender.socket)
            .forEach(c => c.authenticated ? c.socket.write(formatNotification(message)) : null)
    }

    findRoomByName(roomName: string) {
        return this.rooms
                    .find(r => r.name === roomName)
    }

    findRoomOfClient(client: Client): Room | undefined {
        return this.rooms
                    .find(r => r.clients.some(c => c.nickname === client.nickname) )
    }

    findClientByNickname(nickname: string): Client | undefined {
        return this.clients
                    .find(c => c.nickname === nickname)
    }

    findUserByNickname(nickname: string): ChatUser | undefined {
        return this.users
                    .find(user => user.nickname === nickname)
    }

    isNicknameTaken(nickname: string): boolean {
        return this.users.filter(user => user.nickname === nickname).length > 0
    }
}
