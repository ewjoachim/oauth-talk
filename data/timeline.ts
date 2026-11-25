export type TimelineEntry = { year: number; name: string; question: string };

export const TIMELINE: TimelineEntry[] = [
  { year: 2007, name: "OAuth 1.0", question: "use an API without the password" },
  { year: 2009, name: "OAuth 1.0a", question: "bind the end of the flow to its start" },
  { year: 2012, name: "OAuth 2.0", question: "let an app act for me, simply" },
  { year: 2014, name: "OpenID Connect", question: "know who someone, or something, is" },
  { year: 2015, name: "PKCE", question: "get the token safely without a secret" },
  { year: 2015, name: "JWT · JWKS", question: "trust a token without calling the issuer" },
  { year: 2025, name: "BCP · OAuth 2.1", question: "the right way today" },
  { year: 2025, name: "PRM · DCR · CIMD", question: "connect a client and a server that never met" },
  { year: 2025, name: "MCP", question: "all of it at once" },
];
