import { Client } from '../server/client'
import { Room } from '../server/room'
import type { CommandResult } from '../shared/types'

export const handleJoin = (sender: Client, roomName: string | undefined, rooms: Room[]): CommandResult => {
    const result: CommandResult = { save: false}
    if (typeof roomName === 'undefined' || roomName.length < 1) {
        result.userMsg = `Received command "/join" but did not receive a room name`
        return result
    }

    const room = rooms.find(r => r.name === roomName)
    if (room?.clients.some(c => c.nickname === sender.nickname)) {
        result.userMsg = `You are already in room ${roomName}`
        return result
    }

    const previousRoom = rooms.find((r) => r.clients.some(c => c.nickname === sender.nickname))
    if (previousRoom) {
        previousRoom.sendNotification(`User ${sender.nickname} left "${previousRoom.name}"`)
        previousRoom.removeUser(sender)
    }

    if (typeof room === 'undefined') {
        const newRoom = new Room(roomName, [])
        newRoom.addUser(sender)
        rooms.push(newRoom)
        result.userMsg = `Room "${roomName}" succesfully created`
        result.save = true
        return result
    }

    room.addUser(sender)
    room.sendHistory(sender)
    room.sendNotification(`User ${sender.nickname} joined ${roomName}`)
    result.save = true

    return result
}
