// Lancement manuel de la synchronisation des actualités : npm run synchro
import { getPayload } from 'payload'
import config from '@payload-config'
import { synchroniserActualites } from '../src/synchro/actualitesCcc'

const payload = await getPayload({ config })
const r = await synchroniserActualites(payload, { statut: process.env.SYNCHRO_STATUT === 'draft' ? 'draft' : 'published' })
console.log(`${r.lues} articles lus sur ccc-cg.com, ${r.deja} déjà présents, ${r.nouvelles.length} importés`)
for (const t of r.nouvelles) console.log(`  + ${t}`)
process.exit(0)
