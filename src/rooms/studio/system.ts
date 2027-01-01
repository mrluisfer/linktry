/** Whose buttons the window of the terminal has. */
export type System = 'windows' | 'mac';

/** From what the browser says it is. Everything by Apple says "Mac", and the rest gets the ones of Windows. */
export const systemOf = (agent: string): System => (/Mac/.test(agent) ? 'mac' : 'windows');
