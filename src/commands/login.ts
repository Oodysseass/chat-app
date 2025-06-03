import { Client } from '../client'
import { ClientManager } from '../clientmanager'
import { formatSystem } from '../formatter'

export const handleLogin = (sender: Client, nickname: string | undefined, clientManager: ClientManager) => {
    if (sender.authenticated) {
        sender.socket.write(formatSystem(`Received command /login but client is already logged in`))
        return
    }

    if (typeof nickname === 'undefined') {
        console.error(`Received command "/login" but did not receive nickname`)
        sender.socket.write(formatSystem(`Received command "/login" but did not receive nickname`))
        return
    }

    if (nickname.length < 1) {
        let c = sender
        c.authenticated = true
        c.id = clientManager.nextId++
        c.nickname = `User${c.id}`
        clientManager.updateClient(c)
        clientManager.addUser(c)
        sender.socket.write(formatSystem(`Logged in as ${c.nickname}`))
        clientManager.clientBroadcast(c, `${c.nickname} is now online`)
        return
    }

    let client = clientManager.findClientBySocket(sender.socket)
    let user = clientManager.findUserByNickname(nickname)
    if (user && client) {
        client.id = user.id
        client.authenticated = true
        client.nickname = user.nickname
        clientManager.updateClient(client)
        sender.socket.write(formatSystem(`Logged in as ${client.nickname}`))
        clientManager.clientBroadcast(client, `${client.nickname} is now online`)
    } else {
        if (!client) console.error(`Received log in request from "${sender.getAddr()}" but could not find client`)
        else sender.socket.write(formatSystem(`Received log in request from "${nickname}" but user is not registered`))
        return
    }

    return
}
