/** Opinions that exist only in the visitor's tab, because there is no backend to save them yet. */
const PREFIX = 'local-';

export const createLocalOpinionId = () => `${PREFIX}${crypto.randomUUID()}`;

export const isLocalOpinionId = (id: string) => id.startsWith(PREFIX);
