import { defineMiddleware } from 'astro:middleware';
import { parse, serialize, type DefaultTreeAdapterMap } from 'parse5';
import { getLocale, localePath, translate } from './i18n';

type Node = DefaultTreeAdapterMap['node'];

// Translate the generated document at build time. Script/style content and form values
// are preserved; the same catalogue is used for browser-generated interface messages.
export const onRequest = defineMiddleware(async ({ url }, next) => {
  const response = await next();
  const locale = getLocale(url.pathname);
  if (locale === 'ka' || !response.headers.get('content-type')?.includes('text/html')) return response;
  const document = parse(await response.text());
  const walk = (node: Node) => {
    if (node.nodeName === '#text' && 'value' in node) node.value = translate(node.value, locale);
    if ('tagName' in node) {
      if (node.tagName === 'script' || node.tagName === 'style') return;
      for (const attr of node.attrs) {
        if (['alt', 'title', 'placeholder', 'aria-label', 'content'].includes(attr.name)) {
          attr.value = translate(attr.value, locale);
        }
        if (attr.name === 'href') {
          if (attr.value === '/' && !node.attrs.some((a) => a.name === 'data-language-link')) attr.value = localePath(locale);
          if (attr.value.startsWith('https://wa.me/')) {
            const link = new URL(attr.value);
            const text = link.searchParams.get('text');
            if (text) link.searchParams.set('text', translate(text, locale));
            attr.value = link.href;
          }
        }
      }
      // Templates contain the calculator's dynamically added room fields.
      if (node.tagName === 'template' && 'content' in node) walk(node.content);
    }
    if ('childNodes' in node) node.childNodes.forEach(walk);
  };
  walk(document);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(serialize(document), { status: response.status, headers });
});
