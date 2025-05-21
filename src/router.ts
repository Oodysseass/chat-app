export const handleRequest = (req: string): string[] => {
    const [type, msg] = req.split(' ')
    switch(type) {
        case '/nick':
            if (!msg) {
                throw Error('Expected a nickname to set')
            }
            return [type, msg]
        default:
            break;
    }
    return ['', '']
}