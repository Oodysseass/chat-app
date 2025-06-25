import { EventEmitter } from 'events'
import type { ChatUser, SavedUser, SavedState, SavedRoom } from "../shared/types";
import { Room } from "./room";
import { Client } from "../server/client";
import { saveState } from "../server/persistence";
import { formatError, formatSystem, formatNotification, formatChat } from "../shared/formatter";

export class ChatApp extends EventEmitter {
    rooms: Room[]
    users: ChatUser[]
    nextId: number

    constructor(state: SavedState) {
        super()
        this.users = state.savedUsers?.map(u  => this.savedToChatUser(u))
        this.rooms = state.savedRooms?.map(r => this.savedToRoom(r))
        this.nextId = state.nextId
    }

    handleLogin(sender: Client, nickname: string | undefined) {
        if (sender.authenticated) {
            const answer = `Received command "/login" but client is already logged in`
            this.sendToId(sender.id, formatError(answer))
            return
        }

        if (typeof nickname === 'undefined') {
            const id = this.nextId++
            const nickname = `User${id}`
            sender.id = id
            sender.authenticated = true

            this.users.push({ nickname, id, online: true })
            const answer = `Logged in as ${nickname}`
            const notification = `${nickname} is now online`
            this.sendToId(id, formatSystem(answer))
            this.sendToAllExcept(id, formatNotification(notification))
            this.save()
            return
        }

        let user = this.findUserByNickname(nickname)
        if (user) {
            sender.id = user.id
            sender.authenticated = true
            user.online = true

            const answer = `Logged in as ${nickname}`
            const notification = `${nickname} is now online`
            this.sendToId(user.id, formatSystem(answer))

            const room = this.rooms.find(r => r.isUserInRoom(user.id))
            if (typeof room !== 'undefined') {
                room.sendHistory(user.id)
                this.sendToIdsExcept(room.userIds, user.id, formatNotification(notification))
                this.sendToId(user.id, formatSystem(`You have joined ${room.name}`))
            }
        } else {
            const answer = `Received log in request from "${nickname}" but user is not registered`
            this.sendToId(sender.id, formatError(answer))
        }
    }

    handleNickname(id: number, nickname: string | undefined) {
        if (typeof nickname === 'undefined') {
            const answer = `Received command "/nick" but did not receive new nickname`
            this.sendToId(id, formatError(answer))
            return
        }

        if (nickname.length < 1) {
            const answer =  `Nickname cannot be empty`
            this.sendToId(id, formatError(answer))
            return
        }

        if (this.findUserByNickname(nickname)) {
            const answer = `Nickname "${nickname}" is already in use`
            this.sendToId(id, formatError(answer))
            return
        }

        const user = this.findUserById(id)
        if (user) {
            const prevNickname = user.nickname
            user.nickname = nickname
            const answer = `You are now known as ${nickname}`
            const notification = `${prevNickname} is now known as ${nickname}`
            this.sendToId(id, formatSystem(answer))
            this.sendToAllExcept(id, formatNotification(notification))
            
            this.save()
        }
    }

    handleQuit(id: number) {
        const user = this.findUserById(id)
        if (user) {
            this.emit('quit', id)
        }
    }

    handleDisconnect(id: number) {
        const user = this.findUserById(id)
        if (user) {
            user.online = false
            const notification = `${user.nickname} is now offline`
            this.sendToAllExcept(id, formatNotification(notification))
        }
    }

    handleMsg(id: number, payload: string[]) {
        const message = payload.slice(1).join(' ')

        if (typeof payload[0] === 'undefined') {
            const answer = `Received command "/msg" but did not receive receiver of message`
            this.sendToId(id, formatError(answer))
            return
        }

        if (typeof message === 'undefined') {
            const answer = `Received command "/msg" but did not receive message`
            this.sendToId(id, formatError(answer))
            return
        }

        const receiver = this.findUserByNickname(payload[0])
        if (!receiver) {
            const answer = `No user with nickname ${payload[0]} is currently online`
            this.sendToId(id, formatError(answer))
            return
        }

        const user = this.findUserById(id)
        if (user) {
            this.sendToId(receiver.id, formatChat(user.nickname, message))
            this.sendToId(id, formatChat('You', message))
        }
    }

    handleRooms(id: number) {
        let answer = '\n'
        if (this.rooms.length > 0) {
            for (let room of this.rooms) {
                answer += room.name + '\n'
            }
        }
        else {
            answer = 'There are no rooms. You can create one by using "/join <roomName>"'
        }

        this.sendToId(id, formatSystem(answer))
    }

    handleUsers(id: number) {
        const room = this.rooms.find(r => r.isUserInRoom(id))
        if (typeof room === 'undefined') {
            const answer = `You have not joined any room.\nUse "/rooms" to see available rooms and "/join <roomName>" to join one.`
            this.sendToId(id, formatSystem(answer))
            return
        }

        let answer = '\n'
        for (let id of room.userIds) {
            let user = this.findUserById(id)
            answer += user?.nickname + ': ' + (user?.online ? 'online' : 'offline') + '\n'
        }

        this.sendToId(id, answer)
    }

    handleJoin(id: number, roomName: string | undefined) {
        const user = this.findUserById(id)
        if (typeof user === 'undefined') {
            throw Error("Could not find user")
        }

        if (typeof roomName === 'undefined' || roomName.length < 1) {
            const answer =  `Received command "/join" but did not receive a room name`
            this.sendToId(id, formatError(answer))
            return
        }

        const previousRoom = this.rooms.find(r => r.isUserInRoom(id))
        if (previousRoom) {
            if (previousRoom.name == roomName) {
                const answer = `You are already in ${roomName}`
                this.sendToId(id, formatError(answer))
                return
            }
            previousRoom.removeUser(id)
        }

        let room = this.rooms.find(r => r.name === roomName)
        if (typeof room === 'undefined') {
            room = new Room([], roomName, [], this)
            this.rooms.push(room)
            const answer = `Room "${roomName}" succesfully created`
            this.sendToId(id, formatSystem(answer))
        }
        room.addUser(id)
        this.save()
    }

    handleLeave(id: number) {
        const user = this.findUserById(id)
        if (typeof user === 'undefined') {
            throw Error("Could not find user")
        }

        const room = this.rooms.find(r => r.isUserInRoom(user.id))
        if (typeof room === "undefined") {
            const answer = 'You are not part of any room.'
            this.sendToId(id, formatError(answer))
            return
        }

        room.removeUser(id)
        this.save()
    }

    handleRoomMessage(id: number, message: string) {
        const user = this.findUserById(id)
        if (typeof user === 'undefined') {
            throw Error("Could not find user")
        }

        const room = this.rooms.find(r => r.isUserInRoom(user.id))
        if (typeof room === "undefined") {
            const answer = 'You are not part of any room.'
            this.sendToId(id, formatError(answer))
            return
        }

        room.sendMessage(id, message)
        this.save()
    }

    sendToId(id: number, message: string) {
        this.emit('message', id, message)
    }

    sendToAllExcept(id: number, message: string) {
        for (let user of this.users) {
            if (user.online && user.id !== id)
                this.emit('message', user.id, message)
        }
    }

    sendToIdsExcept(ids: number[], id: number, message: string) {
        for (let i of ids) {
            if (this.findUserById(i)?.online && i !== id)
                this.emit('message', i, message)
        }
    }

    findUserById(id: number): ChatUser | undefined {
        return this.users.find(u => u.id === id)
    }

    findUserByNickname(nickname: string): ChatUser | undefined {
        return this.users.find(u => u.nickname === nickname)
    }

    save() {
        const savedRooms = this.rooms.map(r => this.roomToSaved(r))
        const savedUsers = this.users.map(u => this.chatUserToSaved(u))
        const state: SavedState = { savedRooms, nextId: this.nextId, savedUsers}
        saveState(state)
    }

    chatUserToSaved(user: ChatUser): SavedUser {
        return { id: user.id, nickname: user.nickname }
    }

    savedToChatUser(user: SavedUser): ChatUser {
        return { id: user.id, nickname: user.nickname, online: false }
    }

    roomToSaved(room: Room): SavedRoom {
        return { ids: room.userIds, name: room.name, chatHistory: room.chatHistory }
    }

    savedToRoom(room: SavedRoom): Room {
        return new Room(room.ids, room.name, room.chatHistory, this)
    }
}
