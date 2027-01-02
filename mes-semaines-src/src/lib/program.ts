import type { ProgramExercise, Template } from './types'

export const DEFAULT_STEP = 2.5

/** exercice | séries | reps | repos | muscle */
const RAW: { id: string; name: string; day: number; lines: string }[] = [
  {
    id: 'push-a',
    name: 'Push A',
    day: 1,
    lines: `Développé couché assis | 4 | 8-10 | 150 | Pecs
Écarté à la poulie, de bas en haut | 3 | 12-15 | 60 | Haut des pecs
Pec fly | 3 | 10-12 | 75 | Pecs
Développé militaire machine | 3 | 8-10 | 120 | Avant d'épaule
Élévations latérales à la poulie | 3 | 12-15 | 60 | Côté d'épaule
Triceps unilatéral à la poulie | 3 | 10-12 | 60 | Triceps`,
  },
  {
    id: 'pull-a',
    name: 'Pull A',
    day: 2,
    lines: `Tirage vertical grande barre | 4 | 8-10 | 150 | Dos
Rowing pronation | 3 | 8-10 | 120 | Dos
Shrugs à la poulie basse | 3 | 12-15 | 60 | Trapèzes
Face pull à la corde | 3 | 15 | 60 | Arrière d'épaule
Curl à la poulie | 3 | 10-12 | 75 | Biceps
Curl marteau à la corde | 3 | 10-12 | 60 | Brachial`,
  },
  {
    id: 'legs-a',
    name: 'Legs A',
    day: 3,
    lines: `Presse | 4 | 8-10 | 150 | Quadriceps
Quadri | 4 | 10-12 | 75 | Quadriceps
Ischio | 3 | 10-12 | 75 | Ischios
Mollets à la presse | 4 | 10-12 | 60 | Mollets
Crunch à la poulie | 3 | 12-15 | 60 | Abdos`,
  },
  {
    id: 'push-b',
    name: 'Push B',
    day: 4,
    lines: `Développé militaire machine | 4 | 8-10 | 150 | Avant d'épaule
Développé couché assis | 3 | 10-12 | 120 | Pecs
Écarté à la poulie, de bas en haut | 3 | 12-15 | 60 | Haut des pecs
Élévations latérales à la poulie | 4 | 15-20 | 60 | Côté d'épaule
Triceps au-dessus de la tête, poulie | 4 | 10-12 | 75 | Triceps`,
  },
  {
    id: 'pull-b',
    name: 'Pull B',
    day: 5,
    lines: `Rowing pronation | 4 | 8-10 | 150 | Dos
Pull down Technogym | 3 | 10-12 | 120 | Dos
Pull-over bras tendus à la poulie | 3 | 12-15 | 75 | Dos
Face pull à la corde | 3 | 15 | 60 | Arrière d'épaule
Dual biceps | 3 | 10-12 | 75 | Biceps
Curl inversé à la poulie | 3 | 12-15 | 60 | Avant-bras
Flexions des poignets à la poulie | 2 | 15-20 | 60 | Avant-bras`,
  },
  {
    id: 'legs-b',
    name: 'Legs B',
    day: 6,
    lines: `Ischio | 4 | 8-10 | 75 | Ischios
Presse, pieds hauts | 4 | 10-12 | 120 | Fessiers
Tirage corde entre les jambes, poulie basse | 3 | 12-15 | 75 | Fessiers
Adducteurs | 3 | 12-15 | 60 | Adducteurs
Mollets à la presse | 4 | 15-20 | 60 | Mollets
Crunch à la poulie | 3 | 12-15 | 60 | Abdos`,
  },
]

function parseLine(templateId: string, line: string, i: number): ProgramExercise {
  const [name, sets, reps, rest, muscle] = line.split('|').map((s) => s.trim())
  const [min, max] = reps.split('-').map(Number)
  return {
    id: `${templateId}-${i + 1}`,
    name,
    muscle,
    sets: Number(sets),
    repMin: min,
    repMax: max ?? min,
    rest: Number(rest),
    step: DEFAULT_STEP,
  }
}

/** Premier programme : Push / Pull / Legs, six jours (jusqu'au 1er janvier 2027). */
export function programV1(): Template[] {
  return RAW.map((t) => ({
    id: t.id,
    name: t.name,
    day: t.day,
    exercises: t.lines.split('\n').map((l, i) => parseLine(t.id, l, i)),
  }))
}

/** Programme d'un premier lancement : le programme actuel. */
export function defaultProgram(): Template[] {
  return buildV2(programV1())
}

/*
 * Programme 2, à partir du 2 janvier 2027 : cinq séances, lundi à vendredi.
 * Chaque séance reprend les exercices du programme 1 par leur identifiant,
 * pour garder un nom ou des réglages modifiés entre-temps.
 */
const V2: { id: string; name: string; day: number; from: string[] }[] = [
  {
    id: 'pecs-dos-trapezes',
    name: 'Pecs / Dos / Trapèzes',
    day: 1,
    from: ['push-a-1', 'push-a-2', 'push-a-3', 'pull-a-1', 'pull-a-2', 'pull-a-3'],
  },
  {
    id: 'bras-epaules-a',
    name: 'Bras / Épaules A',
    day: 2,
    from: ['push-a-4', 'push-a-5', 'pull-a-4', 'push-a-6', 'pull-a-5', 'pull-a-6'],
  },
  {
    id: 'jambes-abdos',
    name: 'Jambes / Abdos',
    day: 3,
    // Legs A et Legs B réunies ; Ischio, Mollets et Crunch n'y sont qu'une fois.
    from: ['legs-a-1', 'legs-b-2', 'legs-a-2', 'legs-b-1', 'legs-a-3', 'legs-b-3', 'legs-b-4', 'legs-a-4', 'legs-b-5', 'legs-a-5', 'legs-b-6'],
  },
  {
    id: 'pecs-dos',
    name: 'Pecs / Dos',
    day: 4,
    from: ['push-b-2', 'push-b-3', 'pull-b-1', 'pull-b-2', 'pull-b-3'],
  },
  {
    id: 'bras-epaules-b',
    name: 'Bras / Épaules B',
    day: 5,
    from: ['push-b-1', 'push-b-4', 'pull-b-4', 'push-b-5', 'pull-b-5', 'pull-b-6', 'pull-b-7'],
  },
]

/** Où va un exercice ajouté à la main dans une séance du programme 1. */
const V1_TO_V2: Record<string, string> = {
  'push-a': 'pecs-dos-trapezes',
  'pull-a': 'pecs-dos-trapezes',
  'legs-a': 'jambes-abdos',
  'legs-b': 'jambes-abdos',
  'push-b': 'pecs-dos',
  'pull-b': 'pecs-dos',
}

/**
 * Passe du programme 1 au programme 2 sans perdre d'exercice : ceux qui
 * existaient vont à leur place, ceux ajoutés à la main suivent leur séance.
 * Un même nom n'apparaît qu'une fois par séance ; un exercice supprimé ne revient pas.
 */
export function buildV2(old: Template[]): Template[] {
  const byId = new Map<string, { ex: ProgramExercise; template: string }>()
  for (const t of old) for (const e of t.exercises) byId.set(e.id, { ex: e, template: t.id })
  const used = new Set<string>()
  const out: Template[] = V2.map((t) => ({ id: t.id, name: t.name, day: t.day, exercises: [] }))
  const add = (target: Template, ex: ProgramExercise) => {
    used.add(ex.id)
    if (target.exercises.some((e) => exerciseKey(e.name) === exerciseKey(ex.name))) return
    target.exercises.push(structuredClone(ex))
  }
  V2.forEach((t, i) => {
    for (const id of t.from) {
      const found = byId.get(id)
      if (found) add(out[i], found.ex)
    }
  })
  for (const t of old) {
    for (const e of t.exercises) {
      if (used.has(e.id)) continue
      const target = out.find((x) => x.id === (V1_TO_V2[t.id] ?? 'pecs-dos-trapezes'))!
      add(target, e)
    }
  }
  return out
}

/** Séance prévue pour un jour ISO (1 = lundi). Dimanche : repos. */
export function templateForWeekday(program: Template[], weekday: number): Template | undefined {
  return program.find((t) => t.day === weekday)
}

export function repRange(min: number, max: number): string {
  return min === max ? `${min}` : `${min}-${max}`
}

/** Clé d'un exercice : le même nom dans deux séances = le même exercice. */
export function exerciseKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}
