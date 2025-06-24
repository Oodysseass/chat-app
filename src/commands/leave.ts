import { Client } from '../server/client'
import type { ClientManager } from '../server/clientmanager'
import type { CommandResult } from '../shared/types'

export const handleLeave = (sender: Client, clientManager: ClientManager): CommandResult => {
    const result: CommandResult = { save: false }

    const room = clientManager.findRoomOfClient(sender)
    if (typeof room === "undefined") {
        result.userMsg = 'You are not part of any room.'
        return result
    }
    room.sendNotification(`User ${sender.nickname} left ${room.name}`)
    room.removeUser(sender)

    return result
}
