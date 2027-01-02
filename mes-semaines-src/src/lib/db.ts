import Dexie, { type EntityTable } from 'dexie'
import { mondayOf, todayISO } from './dates'
import type { ArchivedProgram, DayPlan } from './plan'
import { buildV2, defaultProgram, exerciseKey } from './program'
import type { BodyWeight, Measurement, MetaRow, Session, Template, WeekNote } from './types'

export const db = new Dexie('mes-semaines') as Dexie & {
  sessions: EntityTable<Session, 'id'>
  meta: EntityTable<MetaRow, 'key'>
  weekNotes: EntityTable<WeekNote, 'weekStart'>
  bodyweights: EntityTable<BodyWeight, 'date'>
  measurements: EntityTable<Measurement, 'date'>
}

db.version(1).stores({
  sessions: 'id, date, weekStart, templateId, status',
  meta: 'key',
  weekNotes: 'weekStart',
  bodyweights: 'date',
  measurements: 'date',
})

/** Changement de programme : le 2 janvier 2027, Push/Pull/Legs laisse place au programme 2. */
export const V2_SWITCH = { until: '2027-01-01', days: { '2027-01-02': 'pecs-dos', '2027-01-03': 'bras-epaules-b' } }

/**
 * Premier lancement : programme par défaut et cycle qui commence cette semaine.
 * Sur un téléphone encore au programme 1 : passage au programme 2, en gardant
 * l'ancien pour les jours passés (les semaines déjà faites ne changent pas).
 */
export async function ensureDefaults(): Promise<void> {
  await db.transaction('rw', db.meta, async () => {
    const stored = (await db.meta.get('program'))?.value as Template[] | undefined
    const version = (await db.meta.get('programVersion'))?.value as number | undefined
    if (!stored) {
      await db.meta.put({ key: 'program', value: defaultProgram() })
      await db.meta.put({ key: 'programVersion', value: 2 })
    } else if ((version ?? 1) < 2) {
      await db.meta.put({ key: 'program', value: buildV2(stored) })
      const archive = ((await db.meta.get('programArchive'))?.value as ArchivedProgram[] | undefined) ?? []
      await db.meta.put({ key: 'programArchive', value: [...archive, { until: V2_SWITCH.until, program: stored }] })
      const plan = ((await db.meta.get('dayPlan'))?.value as DayPlan | undefined) ?? {}
      await db.meta.put({ key: 'dayPlan', value: { ...plan, ...V2_SWITCH.days } })
      await db.meta.put({ key: 'programVersion', value: 2 })
    }
    if (!(await db.meta.get('cycleStart'))) await db.meta.put({ key: 'cycleStart', value: mondayOf(todayISO()) })
  })
}

export async function requestPersistence(): Promise<boolean | null> {
  try {
    if (!navigator.storage?.persist) return null
    if (await navigator.storage.persisted?.()) return true
    return await navigator.storage.persist()
  } catch {
    return null
  }
}

export async function saveProgram(program: Template[]): Promise<void> {
  await db.meta.put({ key: 'program', value: program })
}

/** Lit le programme enregistré, le modifie et le réécrit. */
export async function updateProgram(fn: (program: Template[]) => Template[]): Promise<void> {
  await db.transaction('rw', db.meta, async () => {
    const row = await db.meta.get('program')
    const current = (row?.value as Template[] | undefined) ?? defaultProgram()
    await db.meta.put({ key: 'program', value: fn(structuredClone(current)) })
  })
}

/** Choix d'un jour précis (séance ou repos) ; null revient à la semaine type. */
export async function saveDayChoice(date: string, value: string | null): Promise<void> {
  await db.transaction('rw', db.meta, async () => {
    const plan = { ...(((await db.meta.get('dayPlan'))?.value as DayPlan | undefined) ?? {}) }
    if (value == null) delete plan[date]
    else plan[date] = value
    await db.meta.put({ key: 'dayPlan', value: plan })
  })
}

/**
 * Renomme un exercice dans le programme et dans les séances passées
 * (sauf `exceptId`, la séance ouverte, qui s'enregistre elle-même).
 */
export async function renameExerciseEverywhere(oldName: string, newName: string, exceptId?: string): Promise<void> {
  const key = exerciseKey(oldName)
  await updateProgram((program) => {
    for (const t of program) for (const e of t.exercises) if (exerciseKey(e.name) === key) e.name = newName
    return program
  })
  const sessions = await db.sessions.toArray()
  for (const s of sessions) {
    if (s.id === exceptId || !s.exercises.some((e) => exerciseKey(e.name) === key)) continue
    for (const e of s.exercises) if (exerciseKey(e.name) === key) e.name = newName
    void saveSession(s)
  }
  await queue
}

export async function saveCycleStart(date: string): Promise<void> {
  await db.meta.put({ key: 'cycleStart', value: mondayOf(date) })
}

/*
 * Chaque saisie écrit la séance entière. Les écritures passent l'une après
 * l'autre pour qu'une ancienne version n'écrase jamais une plus récente.
 */
let queue: Promise<unknown> = Promise.resolve()
export function saveSession(s: Session): Promise<unknown> {
  const copy = structuredClone(s)
  queue = queue.then(() => db.sessions.put(copy)).catch((e) => console.error('Enregistrement impossible', e))
  return queue
}

export function deleteSession(id: string): Promise<unknown> {
  queue = queue.then(() => db.sessions.delete(id)).catch((e) => console.error(e))
  return queue
}

/** Retire une séance ouverte puis quittée sans rien saisir. */
export function deleteIfUntouched(id: string): Promise<unknown> {
  queue = queue
    .then(async () => {
      const s = await db.sessions.get(id)
      if (s && s.startedAt == null && !s.exercises.some((e) => e.sets.some((x) => x.done))) await db.sessions.delete(id)
    })
    .catch((e) => console.error(e))
  return queue
}

/* ---------- Export / import ---------- */

export interface Backup {
  app: 'mes-semaines'
  version: 1
  exportedAt: string
  data: {
    sessions: Session[]
    meta: MetaRow[]
    weekNotes: WeekNote[]
    bodyweights: BodyWeight[]
    measurements: Measurement[]
  }
}

export async function exportAll(): Promise<Backup> {
  await queue
  const [sessions, meta, weekNotes, bodyweights, measurements] = await Promise.all([
    db.sessions.toArray(),
    db.meta.toArray(),
    db.weekNotes.toArray(),
    db.bodyweights.toArray(),
    db.measurements.toArray(),
  ])
  return {
    app: 'mes-semaines',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: { sessions, meta, weekNotes, bodyweights, measurements },
  }
}

/** Vérifie le fichier avant d'écraser quoi que ce soit. */
export function parseBackup(text: string): Backup {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error("Ce fichier n'est pas un JSON valide.")
  }
  const b = raw as Partial<Backup>
  if (!b || b.app !== 'mes-semaines' || !b.data) throw new Error("Ce fichier ne vient pas de l'appli Mes semaines.")
  const d = b.data
  for (const k of ['sessions', 'meta', 'weekNotes', 'bodyweights', 'measurements'] as const) {
    if (!Array.isArray(d[k])) throw new Error(`Fichier incomplet : « ${k} » manquant.`)
  }
  for (const s of d.sessions) {
    if (!s || typeof s.id !== 'string' || typeof s.date !== 'string' || !Array.isArray(s.exercises)) {
      throw new Error('Fichier abîmé : une séance est illisible.')
    }
  }
  return b as Backup
}

export async function importAll(b: Backup): Promise<void> {
  await queue
  await db.transaction('rw', [db.sessions, db.meta, db.weekNotes, db.bodyweights, db.measurements], async () => {
    await Promise.all([
      db.sessions.clear(),
      db.meta.clear(),
      db.weekNotes.clear(),
      db.bodyweights.clear(),
      db.measurements.clear(),
    ])
    await db.sessions.bulkPut(b.data.sessions)
    await db.meta.bulkPut(b.data.meta)
    await db.weekNotes.bulkPut(b.data.weekNotes)
    await db.bodyweights.bulkPut(b.data.bodyweights)
    await db.measurements.bulkPut(b.data.measurements)
  })
  await ensureDefaults()
}
