import { Client } from '../server/client'
import { Room } from '../server/room'
import type { CommandResult } from '../shared/types'

export const handleUsers = (sender: Client, rooms: Room[]): CommandResult => {
    const result: CommandResult = { save: false}

    const room = rooms.find(r => r.clients.some(c => c.nickname === sender.nickname))
    if (typeof room === 'undefined') {
        result.userMsg = `You have not joined any room.\nUse "/rooms" to see available rooms and "/join <roomName>" to join one.`
        return result
    }

    let message = '\n'
    for (let client of room.clients) {
        message += client.nickname + '\n'
    }
    result.userMsg = message

    return result
}
