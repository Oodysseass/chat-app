import { type CommandPayload, Command} from "./types"

export const handleRequest = (req: string): CommandPayload => {
    if (!req.startsWith('/')) {
        return { name: 'broadcast', args: [req] }
    }

    const reqPayload = req.split(' ')
    const rawName = reqPayload[0]?.slice(1) ?? ''
    const args = reqPayload.slice(1)

    if (rawName in Command) {
        const key = rawName as keyof typeof Command;
        const name = Command[key]
        return { name, args }
    }

    return { name: 'error', args: [req] }
}
