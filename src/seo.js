export const origin = 'https://tbushai.com';

export function publicPath(path, base = '/') {
  const prefix = base.replace(/\/$/, '');
  const relative = prefix && path.startsWith(prefix + '/') ? path.slice(prefix.length) : path;
  return '/' + relative.replace(/^\/+|\/+$/g, '') + (relative.replace(/\//g, '') ? '/' : '');
}
