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
export function onSetting(name: Setting, listener: () => void) { (listeners[name] ??= []).push(listener); }
