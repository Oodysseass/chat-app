import net from 'net'
import { formatSystem } from '../shared/formatter'

export const completer = (line: string) => {
    const completions = '/help /join /leave /rooms /users /msg /quit /clear /nick /login'.split(' ')
    const hits = completions.filter(c => c.startsWith(line))

    return [hits.length ? hits : completions, line]
}

export const quit = (client: net.Socket) => {
    console.log(`\n${formatSystem('logging out...')}`)
    client.destroy()
    process.exit(0)
}

export const printHelp = () => {
    console.log(formatSystem('You can use any of the following commands along with the appropriate arguments'))
    console.log(`1. /help : see available commands`)
    console.log(`2. /login <nickname?> : login as <nickname> or as guest if empty`)
    console.log(`3. /rooms : see avalaible rooms`)
    console.log(`4. /join <room> : join room <room>`)
    console.log(`5. /leave : leave room`)
    console.log(`6. /users : view participants of room`)
    console.log(`7. /msg <nickname> <message> : send private message to user <nickname>`)
    console.log(`8. /nick <nickname> : change your nickname to <nick>`)
    console.log(`9. /clear : clear window`)
    console.log(`10. /quit : log out and quit window`)
}


