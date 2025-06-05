export enum Command {
    nick = 'nick',
    login = 'login',
    quit = 'quit'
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
}

export interface ChatState {
    nextId: number,
    users: ChatUser[]
}
