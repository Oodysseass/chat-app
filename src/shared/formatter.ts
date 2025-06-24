import chalk from "chalk"

export const formatChat = (senderNickname: string, message: string, roomName = 'DM'): string => {
    const date = new Date
    return `${chalk.green(`[${date.toLocaleDateString()} ${date.toLocaleTimeString()}]`)} ${chalk.red(roomName)} ${chalk.cyan(`${senderNickname}`)}: ${message}\n`
}

export const formatSystem = (text: string): string => {
    return chalk.yellow(`* ${text} *\n`)
}

export const formatNotification = (text: string): string => {
    return chalk.cyan(`* ${text} *\n`)
}

export const formatError = (text: string): string => {
    return chalk.red(`! ${text} !\n`)
}
