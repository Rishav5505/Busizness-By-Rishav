import type { ShapeName } from './shapes';
/** Shapes with a front face the visitor. The rest turn slowly. */
export const FRONT: Partial<Record<ShapeName, number>> = { screen: -.42, phone: -.42, lens: -.3, hello: -.16, check: -.35, cap: -.4, car: -.55, bag: -.45, house: -.5, ask: -.35, book: -.3, letter: -.35 };
/** How far a scene leans towards the visitor */
export const LEAN: Partial<Record<ShapeName, number>> = { cap: .3, car: .2, house: .16, wave: .52, gem: .1 };
