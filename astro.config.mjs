// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://keraceiling.ge',
  // host: true — საიტი ტელეფონიდანაც გაიხსნება იმავე Wi-Fi ქსელში
  server: { host: true, port: 4321 },
});
