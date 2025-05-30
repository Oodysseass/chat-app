import { type CommandPayload } from "./types"

export const handleRequest = (req: string): CommandPayload => {
    if (req[0] === '/') {
        const reqPayload = req.split(' ')
        if (reqPayload.length < 2) {
            return { name: 'error', args: reqPayload }
        } else {
            return { name: reqPayload[0] ?? '', args: reqPayload.slice(1) }
        }
    }
    return { name: '', args: [req]}
}
