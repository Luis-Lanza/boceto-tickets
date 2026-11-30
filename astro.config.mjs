import { defineConfig } from 'astro/config';

// GitHub Pages serves project sites under /<repo>/, local dev under /.
const base = process.env.GITHUB_ACTIONS ? '/boceto-tickets/' : '/';

export default defineConfig({
  site: 'https://luis-lanza.github.io',
  base,
  server: { host: true, port: 4455 },
  devToolbar: { enabled: false },
});
