import type { ChatUser } from "../shared/types"
import { formatChat, formatNotification, formatError } from "../shared/formatter"
import type { ChatApp } from "./chatapp"

export class Room {
    userIds: number[]
    name: string
    chatHistory: string[]
    chatApp: ChatApp

    constructor(userIds: number[], name: string, chatHistory: string[], chatApp: ChatApp) {
        this.userIds = userIds
        this.name = name
        this.chatHistory = chatHistory
        this.chatApp = chatApp
    }

    addUser(id: number) {
        if (this.isUserInRoom(id)) {
            const answer = `You are already in ${this.name}`
            this.chatApp.sendToId(id, formatError(answer))
            return
        }
        this.userIds.push(id)

        const answer = `You have joined ${this.name}`
        const notification = `${this.chatApp.findUserById(id)?.nickname} has joined the room`

        this.sendHistory(id)
        this.chatApp.sendToId(id, formatNotification(answer))
        this.chatApp.sendToIdsExcept(this.userIds, id, formatNotification(notification))
    }

    removeUser(id: number) {
        if (!this.isUserInRoom(id)) {
            const answer = `You are not subscribed to ${this.name}`
            this.chatApp.sendToId(id, formatError(answer))
            return
        }

        this.userIds = this.userIds.filter(i => i !== id)

        const answer = `You have left ${this.name}`
        const notification = `${this.chatApp.findUserById(id)?.nickname} has left the room`
        this.chatApp.sendToId(id, formatNotification(answer))
        this.chatApp.sendToIdsExcept(this.userIds, id, formatNotification(notification))
    }

    isUserInRoom(id: number) {
        return this.userIds.some(i => i === id)
    }

    sendMessage(id: number, message: string) {
        if (!this.isUserInRoom(id)) {
            let answer = `You do not have access to this room`
            this.chatApp.sendToId(id, formatError(answer))
            answer = `Use "/join ${this.name}" in order to send and receive messages for this room`
            this.chatApp.sendToId(id, formatError(answer))
            return
        }

        const senderNickname = this.chatApp.findUserById(id)?.nickname
        if (typeof senderNickname !== 'undefined') {
            const chatMessage = formatChat(senderNickname, message, this.name)
            const myMessage = formatChat('You', message, this.name)
            this.chatApp.sendToIdsExcept(this.userIds, id, chatMessage)
            this.chatApp.sendToId(id, myMessage)
            this.chatHistory.push(chatMessage)
        }
    }

    sendHistory(id: number) {
        this.chatHistory.forEach(msg => this.chatApp.sendToId(id, msg))
    }
}
