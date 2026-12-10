import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'src/soul-entity.ts',
    'src/crdt-engine.ts',
    'src/sqlite-storage.ts',
    'src/temporal/worker.ts',
    'src/temporal/client.ts',
    'src/temporal/workflows.ts',
    'src/temporal/activities.ts',
  ],
  format: ['esm', 'cjs'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  minify: false,
});
