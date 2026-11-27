export type Role = "user" | "client" | "as" | "api";

export type Concept = { key: string; label: string; roles?: Role[] };

export const CONCEPTS: Concept[] = [
  { key: "servers", label: "servers", roles: ["as", "api"] },
  { key: "registration", label: "client", roles: ["client"] },
  { key: "consent", label: "user & scopes", roles: ["user"] },
  { key: "channels", label: "2 channels" },
  { key: "endpoints", label: "2 endpoints" },
  { key: "tokens", label: "2 tokens" },
  { key: "grant-types", label: "grant types" },
];

const PKCE_CONCEPTS: Concept[] = [
  { key: "pkce", label: "PKCE" },
  { key: "verifier", label: "verifier" },
  { key: "challenge", label: "challenge" },
  { key: "clients", label: "public & confidential clients" },
];

const JWT_CONCEPTS: Concept[] = [
  { key: "jwt", label: "JWT" },
  { key: "hs256", label: "HS256" },
  { key: "rs256", label: "RS256" },
  { key: "jwks", label: "JWKS" },
];

const OIDC_CONCEPTS: Concept[] = [
  { key: "discovery", label: "Discovery & .well-known" },
  { key: "id-token", label: "id_token" },
  { key: "userinfo", label: "/userinfo endpoint" },
  { key: "workload", label: "workload identity" },
];

const OAUTH21_CONCEPTS: Concept[] = [{ key: "bcp", label: "BCP" }];

const OPEN_WORLD_CONCEPTS: Concept[] = [
  { key: "prm", label: "PRM" },
  { key: "dcr", label: "DCR" },
  { key: "cimd", label: "CIMD" },
];

export const CONCEPT_SETS = {
  core: CONCEPTS,
  pkce: PKCE_CONCEPTS,
  jwt: JWT_CONCEPTS,
  oidc: OIDC_CONCEPTS,
  oauth21: OAUTH21_CONCEPTS,
  "open-world": OPEN_WORLD_CONCEPTS,
};
