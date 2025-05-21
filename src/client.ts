import net from 'net';
import type { ClientManager } from './clientmanager';

export class Client {
  socket: net.Socket
  buffer: string = ''
  address: string | undefined
  port: number | undefined
  clientManager: ClientManager

  constructor(socket: net.Socket, clientManager: ClientManager) {
    this.socket = socket;
    this.address = socket.remoteAddress;
    this.port = socket.remotePort;
    this.clientManager = clientManager

    this.log('Client connected')
    this.clientManager.addClient(this)

    socket.on('close', () => {
      this.log('Client disconnected')
      this.clientManager.removeClient(this)
    })

    socket.on('data', (data) => { this.handleMsg(data.toString()) })
  }

  handleMsg(msg: string) {
    this.buffer += msg;

    let messages = this.buffer.split('\n');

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
