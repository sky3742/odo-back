import path from "node:path";
import process from "node:process";
import adapterNode from "@sveltejs/adapter-node";
import adapterVercel from "@sveltejs/adapter-vercel";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

try {
  process.loadEnvFile();
} catch {
  // .env is optional when environment variables are provided externally
}

// Vercel sets VERCEL=1 during builds; local builds and e2e use adapter-node.
// Functions run in Tokyo to stay close to the Turso database (AWS ap-northeast-1).
const adapter = process.env.VERCEL ? adapterVercel({ regions: ["hnd1"] }) : adapterNode();

export default defineConfig({
  plugins: [
    sveltekit({
      adapter,
      compilerOptions: {
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes("node_modules") ? undefined : true,
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve("./src"),
    },
  },
  ssr: {
    // Server adapters externalize package.json dependencies unless listed here.
    // @libsql/client stays external: its native libsql driver resolves the platform binary at runtime.
    noExternal: ["@lucide/svelte", "better-auth", "clsx", "drizzle-orm", "tailwind-merge", "zod"],
  },
  build: {
    sourcemap: false,
  },
  server: {
    port: 3000,
  },
});
