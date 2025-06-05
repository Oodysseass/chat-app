import net from 'net'
import { createInterface, clearLine, cursorTo, moveCursor } from 'readline'
import { stdin, stdout } from 'process'
import { formatChat, formatSystem } from '../shared/formatter'
import { completer, quit, printHelp } from './helper'

const PORT = 8080
const HOST = 'localhost'
const client = new net.Socket()

const cli = createInterface({
    input: stdin,
    output: stdout,
    completer
})

client.on('connect', () => {
    console.clear()
    console.log(formatSystem('connected to server'))
})

client.on('error', (_) => {
    console.error('Could not connect to server')
})

client.on('data', (data) => {
    clearLine(stdout, 0)
    cursorTo(stdout, 0)
    console.log(data.toString())
    cli.prompt(true)
})

cli.on('SIGINT', () => {
    clearLine(stdout, 0)
    quit(client)
})

cli.on("line", line => {
    switch (line) {
        case '/help':
            printHelp()
            return
        case '/clear':
            console.clear() 
            return
        case '/quit':
            quit(client)
            return
    }

    moveCursor(stdout, 0, -1)
    clearLine(stdout, 0)
    cursorTo(stdout, 0)

    client.write(line + '\n')
    if (!line.startsWith('/')) console.log(formatChat('You', line))

    cli.prompt()
})

client.connect( { port: PORT, host: HOST } )
