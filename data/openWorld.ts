export const TOOLS = ["Notebook", "BI tool", "Assistant", "CLI"] as const;

export const APIS = ["Botify", "VisitStats", "GitHub"] as const;

export const REGISTERED_IDS = [
  ["c_8f3k2q", "4417", "Iv1.a90c"],
  ["c_x91bz7", "4418", "Iv1.f2d1"],
  ["c_0pq4mw", "4419", "Iv1.7be3"],
  ["c_t5hn8e", "4420", "Iv1.c04a"],
] as const;

export const INSTALLS = [
  [312, 48, 1290],
  [87, 9, 402],
  [2054, 311, 7820],
  [655, 73, 3109],
] as const;

export const TOOL_DOMAINS: Record<(typeof TOOLS)[number], string> = {
  Notebook: "notebook.example",
  "BI tool": "bi-tool.example",
  Assistant: "assistant.example",
  CLI: "cli.example",
};

export const API_URL = "https://api.botify.example/";
export const AS_URL = "https://auth.botify.example";
