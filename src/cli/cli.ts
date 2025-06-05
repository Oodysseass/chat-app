import net from 'net'
import { createInterface, clearLine, cursorTo } from 'readline'
import { stdin, stdout } from 'process'
import { formatSystem } from '../shared/formatter'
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
    quit(client)
})

cli.on("line", line => {
    switch (line) {
        case '/help':
            printHelp()
            cli.prompt()
            break
        case '/clear':
            console.clear() 
            cli.prompt()
            break
        case '/quit':
            quit(client)
            break
        default:
            client.write(line + '\n')
            cli.prompt()
    }
})

client.connect( { port: PORT, host: HOST } )
