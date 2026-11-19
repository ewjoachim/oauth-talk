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
        const comments = await load();
        const id = new URL(req.url ?? "", "http://local").searchParams.get("id");
        if (req.method === "POST") {
          const newId = randomUUID().slice(0, 8);
          await store([...comments, { id: newId, ...(await body(req)), at: new Date().toISOString() }]);
        } else if (req.method === "PATCH") {
          const { note } = await body(req);
          await store(comments.map((comment) => (comment.id === id ? { ...comment, note } : comment)));
        } else if (req.method === "DELETE") {
          await store(comments.filter((comment) => comment.id !== id));
        }
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(await load()));
      });
    },
  };
}

export default defineConfig({
  plugins: [reviewComments()],
  server: { watch: { ignored: ["**/comments.json", "**/comments.json.tmp"] } },
});
