import net from 'net';
import type { ClientManager } from './clientmanager';

export class Client {
  socket: net.Socket
  buffer: string = ''
  address: string | undefined
  port: number | undefined
  clientManager: ClientManager
  id: number = -1
  nickname: string = ''
  authenticated: boolean = false

  constructor(socket: net.Socket, clientManager: ClientManager) {
    this.socket = socket
    this.address = socket.remoteAddress
    this.port = socket.remotePort
    this.clientManager = clientManager

    this.log('Client connected')
    this.socket.write(`Welcome, guest!\n Please login using your nickname. If you don't have an account leave the nickname empty and a random one will be assigned to you.\n`)

    socket.on('close', () => {
      this.log('Client disconnected')
      this.clientManager.removeClient(this)
    })

    socket.on('data', (data) => { this.handleMsg(data.toString()) })
  }

  handleMsg(msg: string) {
    this.buffer += msg

    let messages = this.buffer.split('\n')

    while (messages.length > 1) {
      let message = messages.shift() ?? '';
      this.log(`Received: ${message}`)
      this.clientManager.handleMessage(this, message)
    }

    this.buffer = messages[0] ?? ''
  }

  getAddr(): string {
    return `${this.socket.remoteAddress}:${this.socket.remotePort}`
  }

  log(log: string) {
    console.log(`${this.getAddr()}: ${log}`)
  }
}
