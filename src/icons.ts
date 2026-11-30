import type { IconDefinition } from './types'

/**
 * Built-in icons on a 24×24 grid. Strings are stroke paths, drawn with a thick square-capped line
 * to match the borders. Add or replace icons with the `icons` plugin option.
 */
export const builtinIcons = {
  'close': 'M6 6l12 12M18 6L6 18',
  'check': 'M4 12.5l5 5L20 6.5',
  'plus': 'M12 4v16M4 12h16',
  'minus': 'M4 12h16',
  'chevron-down': 'M5 9l7 7 7-7',
  'chevron-up': 'M5 15l7-7 7 7',
  'chevron-left': 'M15 5l-7 7 7 7',
  'chevron-right': 'M9 5l7 7-7 7',
  'arrow-left': 'M20 12H4m6-7l-7 7 7 7',
  'arrow-right': 'M4 12h16m-6-7l7 7-7 7',
  'search': 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm4.8 11.3L20 20',
  'info': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 7v7m0-10v.5',
  'alert': 'M12 3L2.5 20h19L12 3zm0 6v5m0 3v.5',
  'user': 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20c0-3.5 3.5-6 8-6s8 2.5 8 6',
  'users': 'M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2 20c0-3 3-5.5 7-5.5s7 2.5 7 5.5M16 5.5a3 3 0 0 1 0 6M18 14.5c2.4.6 4 2.6 4 5.5',
  'edit': 'M4 20h4L19 9l-4-4L4 16v4zm9-13l4 4',
  'trash': 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  'eye': 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  'copy': 'M8 8h12v12H8zM16 8V4H4v12h4',
  'star': 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7L12 3z',
  'heart': 'M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11z',
  'clock': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3.5 2',
  'settings': 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
  'share': 'M12 15V3m-5 5l5-5 5 5M4 13v7h16v-7',
  'trophy': 'M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H3v1a4 4 0 0 0 4 4m10-5h4v1a4 4 0 0 1-4 4M12 14v4m-4 2h8',
  'send': 'M21 3L3 10.5l7 3 3 7L21 3zM10 13.5L21 3',
  'menu': 'M4 6h16M4 12h16M4 18h16',
  'volume-on': 'M3 9h4l5-4v14l-5-4H3V9zm13 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  'volume-off': 'M3 9h4l5-4v14l-5-4H3V9zm13 0l5 6m0-6l-5 6',
} satisfies Record<string, IconDefinition>

export type BuiltinIconName = keyof typeof builtinIcons
