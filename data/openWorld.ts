export const TOOLS = ["Notebook", "BI tool", "Assistant", "CLI"] as const;

export const APIS = ["VisitStats", "GitHub", "Slack"] as const;

export const REGISTERED_IDS = [
  ["4417", "Iv1.a90c", "1748.2093"],
  ["4418", "Iv1.f2d1", "1748.2167"],
  ["4419", "Iv1.7be3", "1748.2240"],
  ["4420", "Iv1.c04a", "1748.2311"],
] as const;

export const INSTALLS = [
  [48, 1290, 312],
  [9, 402, 87],
  [311, 7820, 2054],
  [73, 3109, 655],
] as const;

export const TOOL_DOMAINS: Record<(typeof TOOLS)[number], string> = {
  Notebook: "notebook.example",
  "BI tool": "bi-tool.example",
  Assistant: "assistant.example",
  CLI: "cli.example",
};

export const API_URL = "https://api.botify.example/";
export const AS_URL = "https://auth.botify.example";
