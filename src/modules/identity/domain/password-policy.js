export function validPassword(value) {
  return typeof value === 'string' && value.trim().length > 0 && [...value].length >= 15 && [...value].length <= 128 && new TextEncoder().encode(value).length <= 512;
}
