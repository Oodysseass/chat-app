import type { Room } from '../server/room'
import type { CommandResult } from '../shared/types'

export const handleRooms = (rooms: Room[]): CommandResult => {
    const result: CommandResult = { save: false }
    result.userMsg = '\n'
    if (rooms.length > 0) {
        for (let room of rooms) {
            result.userMsg += room.name + '\n'
        }
    }
    else {
        result.userMsg = 'There are no rooms. You can create one by using "/join <roomName>"'
    }

    return result
}
