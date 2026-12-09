export function escapeRegex(value = "") {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
export function cleanObject(input) {
  if (!input || typeof input !== "object") return input;
  if (Array.isArray(input)) return input.map(cleanObject);
  return Object.fromEntries(
    Object.entries(input)
      .filter(([k]) => !k.startsWith("$") && !k.includes("."))
      .map(([k, v]) => [k, cleanObject(v)]),
  );
}
