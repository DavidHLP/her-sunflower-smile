const rawBase = import.meta.env.BASE_URL || "/"
const normalizedBase = rawBase.endsWith("/") ? rawBase : `${rawBase}/`

export function withBase(path = ""): string {
  const clean = path.replace(/^\/+/, "")
  return clean ? `${normalizedBase}${clean}` : normalizedBase
}
