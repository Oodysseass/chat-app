import { Client } from '../server/client'
import { ClientManager } from '../server/clientmanager'
import type { CommandResult } from '../shared/types'

export const handleQuit = (sender: Client, clientManager: ClientManager): CommandResult => {
    sender.socket.destroy()
    clientManager.removeClient(sender)
    const result: CommandResult = { save: false, broadcastMsg: `User ${sender.nickname} disconnected`}

    return result
}
