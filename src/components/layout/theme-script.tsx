import { THEME_STORAGE_KEY } from './theme-storage-key';

/** Runs before the first paint, so the page never flashes the wrong theme. */
const script = `(() => {
  let theme;
  try { theme = localStorage.getItem('${THEME_STORAGE_KEY}'); } catch {}
  theme ||= matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.classList.toggle('dark', theme === 'dark');
})();`;

export function ThemeScript({ nonce }: { nonce?: string }) {
  // Browsers hide the nonce from scripts, so React would see a difference that is not there.
  return <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: script }} />;
}
