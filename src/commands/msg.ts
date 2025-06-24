import { Client } from '../server/client'
import { ClientManager } from '../server/clientmanager'
import type { CommandResult } from '../shared/types'
import { formatChat } from '../shared/formatter'

export const handleMsg = (sender: Client, payload: string[], clientManager: ClientManager): CommandResult => {
    const result: CommandResult = { save: false }
    const message = payload.slice(1).join(' ')

    if (typeof payload[0] === 'undefined') {
        result.userMsg = `Received command "/msg" but did not receive receiver of message`
        return result
    }

    if (typeof message === 'undefined') {
        result.userMsg = `Received command "/msg" but did not receive message`
        return result
    }

    const receiver: Client | undefined = clientManager.findClientByNickname(payload[0])
    if (!receiver) {
        result.userMsg = `No user with nickname ${payload[0]} is currently online`
        return result
    }

    receiver.socket.write(formatChat(sender.nickname, message))
    sender.socket.write(formatChat('You', message))

    return result
}
