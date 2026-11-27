export type Role = "user" | "client" | "as" | "api";

export const CONCEPTS: { key: string; label: string; roles?: Role[] }[] = [
  { key: "servers", label: "servers", roles: ["as", "api"] },
  { key: "registration", label: "client", roles: ["client"] },
  { key: "consent", label: "user & scopes", roles: ["user"] },
  { key: "channels", label: "2 channels" },
  { key: "endpoints", label: "2 endpoints" },
  { key: "tokens", label: "2 tokens" },
  { key: "grant-types", label: "grant types" },
  { key: "pkce", label: "PKCE" },
];
