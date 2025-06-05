import net from 'net';
import { EventEmitter } from 'events';

export class Client extends EventEmitter {
  socket: net.Socket
  buffer: string = ''
  address: string | undefined
  port: number | undefined
  id: number = -1
  nickname: string = ''
  authenticated: boolean = false

  constructor(socket: net.Socket) {
    super()
    this.socket = socket
    this.address = socket.remoteAddress
    this.port = socket.remotePort

    this.log('Client connected')
  }

  handleMsg(msg: string) {
    this.buffer += msg

    let messages = this.buffer.split('\n')

    while (messages.length > 1) {
      let message = messages.shift()?.trim() ?? '';
      this.log(`Received: ${message}`)
      this.emit('message', message) 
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
