/** Un exercice tel qu'il est prévu dans le programme. */
export interface ProgramExercise {
  id: string
  name: string
  muscle: string
  sets: number
  repMin: number
  repMax: number
  /** Repos en secondes */
  rest: number
  /** Palier de charge en kg */
  step: number
}

export interface Template {
  id: string
  name: string
  /** Jour ISO : 1 = lundi … 7 = dimanche */
  day: number
  exercises: ProgramExercise[]
}

export interface SetEntry {
  /** null tant que je n'ai rien saisi : l'écran affiche alors une suggestion */
  weight: number | null
  reps: number | null
  done: boolean
  doneAt?: number
}

/** Copie figée de l'exercice au moment de la séance : modifier le programme ne la change pas. */
export interface SessionExercise {
  name: string
  muscle: string
  repMin: number
  repMax: number
  rest: number
  step: number
  /** Séries prévues après ajustement du cycle (semaine 1 et 6) */
  plannedSets: number
  skipped: boolean
  note: string
  sets: SetEntry[]
}

export type SessionStatus = 'en-cours' | 'terminee'

export interface Session {
  id: string
  templateId: string
  templateName: string
  /** Jour de la séance, AAAA-MM-JJ (heure locale) */
  date: string
  /** Lundi de la semaine, AAAA-MM-JJ */
  weekStart: string
  /** Semaine du cycle (1 à 6) au moment de la séance */
  cycleWeek: number
  /** Premier enregistrement ; null tant que rien n'est saisi */
  startedAt: number | null
  endedAt: number | null
  status: SessionStatus
  note: string
  exercises: SessionExercise[]
}

export interface WeekNote {
  weekStart: string
  text: string
}

export interface BodyWeight {
  date: string
  kg: number
}

export interface Measurement {
  date: string
  arm?: number
  chest?: number
  thigh?: number
  waist?: number
}

export interface MetaRow {
  key: string
  value: unknown
}
