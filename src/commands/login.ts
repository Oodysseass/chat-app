import { Client } from '../server/client'
import { ClientManager } from '../server/clientmanager'
import type { CommandResult } from '../shared/types'

export const handleLogin = (sender: Client, nickname: string | undefined, clientManager: ClientManager): CommandResult => {
    const result: CommandResult = { save: false}
    if (sender.authenticated) {
        result.userMsg = `Received command "/login" but client is already logged in`
        return result
    }

    if (typeof nickname === 'undefined') {
        sender.authenticated = true
        sender.id = clientManager.nextId++
        sender.nickname = `User${sender.id}`
        clientManager.updateClient(sender)
        clientManager.addUser(sender)
        result.save = true
        result.userMsg = `Logged in as ${sender.nickname}`
        result.broadcastMsg = `${sender.nickname} is now online`
        return result
    }

    let user = clientManager.findUserByNickname(nickname)
    if (user) {
        sender.id = user.id
        sender.authenticated = true
        sender.nickname = user.nickname
        clientManager.updateClient(sender)
        result.userMsg = `Logged in as ${sender.nickname}`
        result.broadcastMsg = `${sender.nickname} is now online`
    } else {
        result.userMsg = `Received log in request from "${nickname}" but user is not registered`
    }

    return result
}
