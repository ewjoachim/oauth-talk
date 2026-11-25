import { randomUUID } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import type { IncomingMessage } from "node:http";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const FILE = fileURLToPath(new URL("./comments.json", import.meta.url));

async function load(): Promise<Record<string, unknown>[]> {
  const content = await readFile(FILE, "utf8").catch(() => "");
  return content.trim() ? JSON.parse(content) : [];
}

async function store(comments: Record<string, unknown>[]) {
  await writeFile(`${FILE}.tmp`, `${JSON.stringify(comments, null, 2)}\n`);
  await rename(`${FILE}.tmp`, FILE);
}

let queue: Promise<unknown> = Promise.resolve();

function serial<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task);
  queue = run.catch(() => undefined);
  return run;
}

async function body(req: IncomingMessage) {
  let text = "";
  for await (const chunk of req) text += chunk;
  return JSON.parse(text);
}

function reviewComments(): Plugin {
  return {
    name: "review-comments",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__comments", async (req, res) => {
        try {
          const id = new URL(req.url ?? "", "http://local").searchParams.get("id");
          const payload = req.method === "POST" || req.method === "PATCH" ? await body(req) : undefined;
          const comments = await serial(async () => {
            const current = await load();
            if (req.method === "POST") {
              await store([...current, { id: randomUUID().slice(0, 8), ...payload, at: new Date().toISOString() }]);
            } else if (req.method === "PATCH") {
              await store(current.map((comment) => (comment.id === id ? { ...comment, note: payload.note } : comment)));
            } else if (req.method === "DELETE") {
              await store(current.filter((comment) => comment.id !== id));
            }
            return load();
          });
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(comments));
        } catch (error) {
          res.statusCode = 500;
          res.end(String(error));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [reviewComments()],
  server: { watch: { ignored: ["**/comments.json", "**/comments.json.tmp"] } },
});
