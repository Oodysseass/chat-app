import fs from 'fs/promises'
import path from 'path'
import type { SavedState } from '../shared/types'

const databasePath = path.resolve(process.cwd(), 'database.json')

export const saveState = async (state: SavedState) => {
    try {
        await fs.writeFile(databasePath, JSON.stringify(state, null, 2))
    } catch (e) {
        console.error(`${(e as Error).name}: ${(e as Error).message}`)
    }
}

export const loadState = async () => {
    let data;
    try {
        data = await fs.readFile(databasePath, 'utf8')
        data = JSON.parse(data)
    } catch (e: unknown) {
        console.error(`${(e as Error).name}: ${(e as Error).message}`)
        console.log('Initializing with empty state')
        data = { nextId: 0, savedUsers: [], savedRooms: [] }
    }

    return data
}
