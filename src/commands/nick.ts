import { Client } from '../server/client'
import { ClientManager } from '../server/clientmanager'
import type { CommandResult } from '../shared/types'

export const handleNickname = (sender: Client, nickname: string | undefined, clientManager: ClientManager): CommandResult => {
    const result: CommandResult = { save: false }
    if (typeof nickname === 'undefined') {
        result.userMsg = `Received command "/nick" but did not receive new nickname`
        return result
    }

    if (nickname.length < 1) {
        result.userMsg = `Nickname cannot be empty`
        return result
    }

    if (clientManager.isNicknameTaken(nickname)) {
        result.userMsg = `Nickname "${nickname}" is already in use`
        return result
    }

    const prevNickname = sender.nickname
    sender.nickname = nickname
    clientManager.updateClient(sender)
    clientManager.updateUser(sender)
    result.save = true
    result.userMsg = `You are now known as ${sender.nickname}`
    result.broadcastMsg = `${prevNickname} is now known as ${sender.nickname}`

    return result
}
