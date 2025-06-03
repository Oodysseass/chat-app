export interface CommandPayload {
    name: string,
    args: string[]
}

export interface ChatUser {
    id: number,
    nickname: string
}

export interface ChatState {
    nextId: number,
    users: ChatUser[]
}
