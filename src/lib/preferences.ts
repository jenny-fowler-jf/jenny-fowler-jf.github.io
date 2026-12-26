// A visitor's choices from the settings book. They stay in this browser tab and are never sent anywhere.
// To add a setting: give it a default here, then add its controls to components/SettingsBook.astro.
const defaults = { order: 'jenny' };
export type Setting = keyof typeof defaults;
const listeners: Partial<Record<Setting, (() => void)[]>> = {};

export function getSetting(name: Setting): string {
  try { return sessionStorage.getItem(`setting-${name}`) || defaults[name]; } catch { return defaults[name]; }
}
export function setSetting(name: Setting, value: string) {
  try { sessionStorage.setItem(`setting-${name}`, value); } catch {}
  listeners[name]?.forEach((listener) => listener());
}
/** Ticks the choices the visitor has already made. */
export function showSettings(book: HTMLElement) {
  book.querySelectorAll<HTMLInputElement>('.settings input').forEach((input) => { input.checked = getSetting(input.name as Setting) === input.value; });
}
/** Uses each new choice straight away. */
export function watchSettings(book: HTMLElement) {
  book.addEventListener('change', (event) => { const input = event.target as HTMLInputElement; if (input.closest('.settings')) setSetting(input.name as Setting, input.value); });
}
export function onSetting(name: Setting, listener: () => void) { (listeners[name] ??= []).push(listener); }
