export const env = {
  LEAKCHECK_API_KEY: process.env.LEAKCHECK_API_KEY ?? "",
  GITHUB_TOKEN: process.env.GITHUB_TOKEN ?? "",
  CERTSPOTTER_API_KEY: process.env.CERTSPOTTER_API_KEY ?? "",
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME ?? "OSINT Pegasus",
  APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? ""
} as const;
