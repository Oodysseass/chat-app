export const formatChat = (senderNickname: string, message: string): string => {
    const date = new Date
    return `[${date.toLocaleDateString()} ${date.toLocaleTimeString()}] ${senderNickname}: ${message}\n`
}

export const formatSystem = (text: string): string => {
    return `* ${text} *\n`
}
