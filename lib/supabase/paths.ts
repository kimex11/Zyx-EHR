export const PUBLIC_PREFIXES = ["/login", "/forgot-password", "/callback"];

export function isPublicPath(path: string): boolean {
  return (
    path === "/" || PUBLIC_PREFIXES.some((prefix) => path.startsWith(prefix))
  );
}
