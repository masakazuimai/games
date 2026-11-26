
import { GENERAL_PUZZLES } from "./data-general.js?v=20261126a"
import { ENGINEER_PUZZLES } from "./data-engineer.js?v=20261126a"
import { DESIGNER_PUZZLES } from "./data-designer.js?v=20261126a"
import { VIDEO_PUZZLES } from "./data-video.js?v=20261126a"
import { ANSWER_EXTRAS } from "./answer-extras.js?v=20261126a"

function withExtras(puzzles) {
  return puzzles.map((puzzle) => ({ ...puzzle, solutionExtras: ANSWER_EXTRAS[puzzle.id] ?? {} }))
}

export const GENRES = [
  {
    id: "normal",
    code: "NORMAL",
    label: "通常編",
    verdictStyle: "ja",
    puzzles: withExtras(GENERAL_PUZZLES),
  },
  {
    id: "engineer",
    code: "ENGINEER",
    label: "エンジニア編",
    verdictStyle: "en",
    puzzles: withExtras(ENGINEER_PUZZLES),
  },
  {
    id: "designer",
    code: "DESIGNER",
    label: "デザイナー編",
    verdictStyle: "en",
    puzzles: withExtras(DESIGNER_PUZZLES),
  },
  {
    id: "video",
    code: "VIDEO EDITOR",
    label: "動画編集者編",
    verdictStyle: "en",
    puzzles: withExtras(VIDEO_PUZZLES),
  },
]

export const LEVEL_FILTERS = [
  { id: "all", label: "ALL", level: null },
  { id: "lv1", label: "★", level: 1 },
  { id: "lv2", label: "★★", level: 2 },
  { id: "lv3", label: "★★★", level: 3 },
  { id: "lv4", label: "★★★★", level: 4 },
]

export function findGenre(genreId) {
  return GENRES.find((genre) => genre.id === genreId) ?? GENRES[0]
}

export function totalPuzzleCount() {
  return GENRES.reduce((sum, genre) => sum + genre.puzzles.length, 0)
}

export function countByLevel(genre, level) {
  if (level === null) return genre.puzzles.length
  return genre.puzzles.filter((puzzle) => puzzle.level === level).length
}
