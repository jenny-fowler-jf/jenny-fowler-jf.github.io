import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import { parse } from 'yaml';

// "@theme" means the folder in src/themes that src/settings/site.yaml chooses.
const themes = new URL('./src/themes/', import.meta.url);
const { theme } = parse(readFileSync(new URL('./src/settings/site.yaml', import.meta.url), 'utf8'));
if (!theme || !existsSync(new URL(`${theme}/Room.astro`, themes))) {
  throw new Error(`src/settings/site.yaml asks for a theme called "${theme}", which doesn't exist. Use one of: ${readdirSync(themes).join(', ')}.`);
}

export default defineConfig({
  site: 'https://jenny-fowler-jf.github.io',
  devToolbar: { enabled: false },
  vite: { resolve: { alias: { '@theme': decodeURIComponent(new URL(theme, themes).pathname).replace(/^\/(\w:)/, '$1') } } },
});
