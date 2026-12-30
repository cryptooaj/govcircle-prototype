/** localStorage throws when the browser blocks site data, and saved preferences are never essential. */
const attempt = <T>(action: () => T): T | null => {
  try {
    return action();
  } catch {
    return null;
  }
};

export const browserStorage = {
  get: (key: string) => attempt(() => localStorage.getItem(key)),
  set: (key: string, value: string) => attempt(() => localStorage.setItem(key, value)),
  remove: (key: string) => attempt(() => localStorage.removeItem(key)),
};
