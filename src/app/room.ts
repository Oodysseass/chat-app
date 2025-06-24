import type { ChatUser } from "../shared/types"
import { formatSystem, formatChat, formatNotification, formatError } from "../shared/formatter"
import type { ChatApp } from "./chatapp"

export class Room {
    users: ChatUser[]
    name: string
    chatHistory: string[]
    chatApp: ChatApp

    constructor(users: ChatUser[], name: string, chatHistory: string[], chatApp: ChatApp) {
        this.users = users
        this.name = name
        this.chatHistory = chatHistory
        this.chatApp = chatApp
    }

    addUser(user: ChatUser) {
        if (this.isUserInRoom(user.id)) {
            const answer = `You are already in ${this.name}`
            this.chatApp.sendToId(user.id, formatError(answer))
            return
        }
        this.users.push(user)

        const answer = `You have joined ${this.name}`
        const notification = `${user.nickname} has joined the room`

        this.sendHistory(user)
        this.chatApp.sendToId(user.id, formatNotification(answer))
        this.chatApp.sendToAllExcept(user.id, formatNotification(notification))
    }

    removeUser(user: ChatUser) {
        if (!this.isUserInRoom(user.id)) {
            const answer = `You are not subscribed to ${this.name}`
            this.chatApp.sendToId(user.id, formatError(answer))
            return
        }

        this.users = this.users.filter(u => u.nickname !== user.nickname)

        const answer = `You have left ${this.name}`
        const notification = `${user.nickname} has left the room`
        this.chatApp.sendToId(user.id, formatNotification(answer))
        this.chatApp.sendToAllExcept(user.id, formatNotification(notification))
    }

    isUserInRoom(id: number) {
        return this.users.some(u => u.id === id)
    }

    sendMessage(user: ChatUser, message: string) {
        if (!this.isUserInRoom(user.id)) {
            let answer = `You do not have access to this room`
            this.chatApp.sendToId(user.id, formatError(answer))
            answer = `Use "/join ${this.name}" in order to send and receive messages for this room`
            this.chatApp.sendToId(user.id, formatError(answer))
            return
        }

        const chatMessage = formatChat(user.nickname, message, this.name)
        const myMessage = formatChat('You', message, this.name)
        this.chatApp.sendToAllExcept(user.id, chatMessage)
        this.chatApp.sendToId(user.id, myMessage)
        this.chatHistory.push(chatMessage)
    }

    sendHistory(user: ChatUser) {
        this.chatHistory.forEach(msg => this.chatApp.sendToId(user.id, msg))
    }
}
