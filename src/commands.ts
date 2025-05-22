import { Client } from './client'
import { ClientManager } from './clientmanager'

export const handleNickname = (sender: Client, nickname: string, clientManager: ClientManager): void => {
    if (clientManager.isNicknameTaken(nickname)) {
        sender.socket.write(`Nickname "${nickname}" is already in use\n`)
        return
    }

    let client = clientManager.findClientBySocket(sender.socket)
    if (client) {
        const prevNickname = client.nickname
        client.nickname = nickname
        clientManager.clients = client.clientManager.clients.map(c => {
            return c.socket === client.socket ? client : c
        })
        clientManager.systemBroadcast(`${prevNickname} is now known as ${client.nickname}`)
    } else {
        console.log(`Received nickname request from ${sender.nickname} but could not fight client`)
    }
}
