/// Prefixes a root-relative path with the deployment base.
/// Locally the base is "/", on GitHub Pages it is "/boceto-tickets/".
export function u(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\/+/, '');
}
