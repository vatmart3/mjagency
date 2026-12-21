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

export function defaultProgram(): Template[] {
  return RAW.map((t) => ({
    id: t.id,
    name: t.name,
    day: t.day,
    exercises: t.lines.split('\n').map((l, i) => parseLine(t.id, l, i)),
  }))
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
