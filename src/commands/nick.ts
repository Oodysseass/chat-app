import { Client } from '../client'
import { ClientManager } from '../clientmanager'
import { formatSystem } from '../formatter'

export const handleNickname = (sender: Client, nickname: string | undefined, clientManager: ClientManager) => {
    if (typeof nickname === 'undefined') {
        console.error(`Received command "/nick" but did not receive new nickname`)
        sender.socket.write(formatSystem(`Received command "/nick" but did not receive new nickname`))
        return
    }

    if (nickname.length < 1) {
        console.error(`Received command "/nick" but received empty nickname`)
        sender.socket.write(formatSystem(`Nickname cannot be empty`))
        return
    }

    if (clientManager.isNicknameTaken(nickname)) {
        sender.socket.write(formatSystem(`Nickname "${nickname}" is already in use`))
        return
    }

    let client = clientManager.findClientBySocket(sender.socket)
    if (client) {
        const prevNickname = client.nickname
        client.nickname = nickname
        clientManager.updateClient(client, true)
        client.socket.write(formatSystem(`You are now known as ${client.nickname}`))
        clientManager.clientBroadcast(client, `${prevNickname} is now known as ${client.nickname}`)
    } else {
        console.error(`Received nickname request from ${sender.nickname} but could not find client`)
        return
    }

    return
}
