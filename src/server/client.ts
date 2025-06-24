import net from 'net';
import { ChatApp } from '../app/chatapp';
import { formatSystem, formatError } from '../shared/formatter'
import { parseRequest } from '../shared/router';
import type { CommandPayload } from '../shared/types';

export class Client {
    socket: net.Socket
    buffer: string = ''
    address: string | undefined
    port: number | undefined
    chatApp: ChatApp
    id: number = -1
    authenticated: boolean = false

    constructor(socket: net.Socket, chatApp: ChatApp) {
        this.socket = socket
        this.address = socket.remoteAddress
        this.port = socket.remotePort
        this.chatApp = chatApp
        this.initializeSocket()
    }

    initializeSocket() {
        this.socket.write(formatSystem(`Welcome, guest!\nPlease login using your nickname.\nIf you don't have an account leave the nickname empty and a random one will be assigned to you.`))
        this.socket.on('close', () => this.chatApp.handleDisconnect(this.id))
        this.socket.on('data', (data) => this.handleMsg(data.toString()))
        this.log('Client connected')
    }

    handleMsg(msg: string) {
        this.buffer += msg

        let messages = this.buffer.split('\n')

        while (messages.length > 1) {
            let message = messages.shift()?.trim() ?? '';
            this.log(`Received: ${message}`)
            const command = parseRequest(message)
            this.handleCommand(command)
        }

        this.buffer = messages[0] ?? ''
    }

    handleCommand(command: CommandPayload) {
        if (command.name !== 'error' && command.name !== 'login' && !this.authenticated) {
            this.socket.write(formatError(`Received command "${command.name}" but user is not logged in`))
            return
        }

        switch(command.name) {
            case 'login':
                this.chatApp.handleLogin(this, command.args[0])
                break
            case 'nick':
                this.chatApp.handleNickname(this.id, command.args[0])
                break
            case 'quit':
                this.chatApp.handleQuit(this.id)
                break
            case 'msg':
                this.chatApp.handleMsg(this.id, command.args)
                break
            case 'rooms':
                this.chatApp.handleRooms(this.id)
                break
            case 'users':
                this.chatApp.handleUsers(this.id)
                break
            case 'join':
                this.chatApp.handleJoin(this.id, command.args[0])
                break
            case 'leave':
                this.chatApp.handleLeave(this.id)
                break
            case 'error':
                this.socket.write(formatError(`Could not parse: "${command.args.join(' ')}"`))
                break
            default:
                this.chatApp.handleRoomMessage(this.id, command.args.join(' '))
                break
        }
    }

    disconnect() {
        this.socket.end()
        this.chatApp.handleDisconnect(this.id)
    }

    getAddr(): string {
        return `${this.socket.remoteAddress}:${this.socket.remotePort}`
    }

    log(log: string) {
        console.log(`${this.getAddr()}: ${log}`)
    }
}
