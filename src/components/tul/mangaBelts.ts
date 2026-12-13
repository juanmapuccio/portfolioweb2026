/** The coloured belts of the manga, one page each, in order. The black belt is where it lands (BlackBeltWork). */
export const MANGA_BELTS = ['blanco', 'amarillo', 'verde', 'azul', 'rojo'] as const;
export type MangaBelt = (typeof MANGA_BELTS)[number];
