import type { Room } from "../../app/room"

export enum Command {
    nick = 'nick',
    login = 'login',
    quit = 'quit',
    msg = 'msg',
    join = 'join',
    leave = 'leave',
    rooms = 'rooms',
    users = 'users'
}

export interface CommandPayload {
    name: Command | 'error' | 'broadcast',
    args: string[]
}

export interface CommandResult {
    save: boolean,
    userMsg?: string,
    broadcastMsg?: string,
    notifyMsg?: string,
}

export interface ChatUser {
    id: number,
    nickname: string
    online: boolean
}

export interface SavedUser {
    id: number,
    nickname: string
}

export interface SavedRoom {
    savedUsers: SavedUser[],
    name: string,
    chatHistory: string[]
}

export interface SavedState {
    savedRooms: SavedRoom[],
    nextId: number,
    savedUsers: SavedUser[]
}
