import type { Tile } from './questions.ts';

/** Tile selection for spelling. Tiles are tracked by ID, never by screen position. */
export interface TileState {
  tiles: Tile[];
  /** Selected tile IDs in the order the learner chose them. */
  selected: string[];
}

export type TileAction =
  | { type: 'select'; tileId: string }
  | { type: 'remove'; tileId: string }
  | { type: 'removeLast' }
  | { type: 'clear' };

export function createTileState(tiles: Tile[], selected: string[] = []): TileState {
  const known = new Set(tiles.map((t) => t.id));
  // Drop anything unknown or duplicated (e.g. a corrupted saved draft).
  const clean: string[] = [];
  for (const id of selected) if (known.has(id) && !clean.includes(id)) clean.push(id);
  return { tiles, selected: clean };
}

export function tileReducer(state: TileState, action: TileAction): TileState {
  switch (action.type) {
    case 'select':
      if (state.selected.includes(action.tileId)) return state;
      if (!state.tiles.some((t) => t.id === action.tileId)) return state;
      return { ...state, selected: [...state.selected, action.tileId] };
    case 'remove':
      return { ...state, selected: state.selected.filter((id) => id !== action.tileId) };
    case 'removeLast':
      return { ...state, selected: state.selected.slice(0, -1) };
    case 'clear':
      return { ...state, selected: [] };
  }
}

/** The chosen tiles as text; word tiles (sentence building) are joined with spaces. */
export function spelledText(state: TileState, joiner: '' | ' ' = ''): string {
  return state.selected
    .map((id) => state.tiles.find((t) => t.id === id)?.letter ?? '')
    .join(joiner);
}

/** Checked by text, not tile identity: two tiles with the same text are interchangeable. */
export function isSpellingCorrect(state: TileState, answer: string, joiner: '' | ' ' = ''): boolean {
  return spelledText(state, joiner) === answer;
}
