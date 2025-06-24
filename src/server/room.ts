import type { Client } from "./client"
import { formatSystem, formatChat, formatNotification } from "../shared/formatter"

export class Room {
    clients: Client[] = []
    name: string
    chatHistory: string[] = []

    constructor(name: string, chatHistory: string[]) {
        this.name = name
        this.chatHistory = chatHistory
    }

    sendMessage(sender: Client, message: string) {
        if (!this.clients.some(c => c.nickname === sender.nickname)) {
            sender.socket.write(formatSystem(`You do not have acces to this room`))
            sender.socket.write(formatSystem(`Use "/join ${this.name}" in order to send and receive messages for this room`))
            return
        }

        const receivers = this.clients.filter(c => c.nickname !== sender.nickname)
        const chatMessage = formatChat(sender.nickname, message, this.name)

        receivers.forEach(c => c.authenticated ? c.socket.write(chatMessage) : null)
        sender.socket.write(formatChat('You', message, this.name))
        this.chatHistory.push(chatMessage)
    }

    sendNotification(notification: string) {
        this.clients.forEach(c => c.socket.write(formatNotification(notification)))
    }

    sendHistory(receiver: Client) {
        this.chatHistory.forEach(msg => receiver.socket.write(msg))
    }

    addUser(sender: Client) {
        if (this.clients.some(c => c.nickname === sender.nickname)) {
            sender.socket.write(`User ${sender.nickname} has already joined ${this.name}`)
            return
        }
        this.clients.push(sender)
    }

    removeUser(sender: Client) {
        if (!this.clients.some(c => c.nickname === sender.nickname)) {
            sender.socket.write(`User ${sender.nickname} is not subscribed to ${this.name}`)
            return
        }
        this.clients = this.clients.filter(c => c.nickname !== sender.nickname)
    }
}
