import { defineConfig, loadEnv } from "vite";
import { contentSecurityPolicy } from "./src/lib/securityPolicy";
import { fileURLToPath } from "node:url";

const headers = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const csp = contentSecurityPolicy(env.VITE_SUPABASE_URL);
  return {
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("/node_modules/@supabase/")) return "supabase";
          },
        },
      },
    },
    server: {
      host: "127.0.0.1",
      cors: false,
      fs: {
        strict: true,
        allow: [fileURLToPath(new URL(".", import.meta.url))],
      },
      headers,
    },
    preview: {
      host: "127.0.0.1",
      headers: {
        ...headers,
        "Content-Security-Policy": csp + "; frame-ancestors 'none'",
      },
    },
    plugins: [
      {
        name: "grantflex-production-csp",
        apply: "build",
        generateBundle() {
          this.emitFile({
            type: "asset",
            fileName: "_headers",
            source:
              "/*\n" +
              Object.entries({
                ...headers,
                "Content-Security-Policy": csp + "; frame-ancestors 'none'",
              })
                .map(([k, v]) => `  ${k}: ${v}`)
                .join("\n") +
              "\n",
          });
        },
        transformIndexHtml() {
          return [
            {
              tag: "meta",
              attrs: { "http-equiv": "Content-Security-Policy", content: csp },
              injectTo: "head-prepend",
            },
          ];
        },
      },
    ],
  };
});
