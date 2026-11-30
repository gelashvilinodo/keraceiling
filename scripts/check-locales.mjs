import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse } from 'parse5';

const locales = ['ka', 'en', 'ru'];
const root = new URL('../dist/', import.meta.url);
let checks = 0;
const verify = (condition, message) => { assert.ok(condition, message); checks++; };
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;

for (const locale of locales) {
  const prefix = locale === 'ka' ? '' : `${locale}/`;
  for (const page of ['', 'review/', '404']) {
    const path = page === '404' ? `${prefix}404${prefix ? '/index' : ''}.html` : `${prefix}${page}index.html`;
    const document = parse(await readFile(new URL(path, root), 'utf8'));
    const nodes = [];
    const walk = (node) => {
      if (['script', 'style', '#comment'].includes(node.nodeName)) return;
      nodes.push(node);
      node.childNodes?.forEach(walk);
      if (node.content) walk(node.content);
    };
    walk(document);
    const elements = nodes.filter((n) => n.tagName);
    const publicText = nodes.filter((n) => n.nodeName === '#text').map((n) => n.value).join(' ');
    verify(!/დაზუსტდება დამკვეთთან|To be confirmed with the client|Необходимо уточнить у заказчика|ფლეისჰოლდერი/i.test(publicText), `${path}: no unfinished editorial notes`);
    verify(!elements.some((n) => attr(n, 'href') === '#'), `${path}: no empty link targets`);
    const ids = new Set(elements.map((n) => attr(n, 'id')).filter(Boolean));
    if (page === '') verify(elements.filter((n) => attr(n, 'href')?.startsWith('#')).every((n) => ids.has(attr(n, 'href').slice(1))), `${path}: section links resolve`);
    verify(attr(elements.find((n) => n.tagName === 'html'), 'lang') === locale, `${path}: html lang`);
    const meta = (key) => attr(elements.find((n) => n.tagName === 'meta' && (attr(n, 'property') === key || attr(n, 'name') === key)), 'content');
    verify(meta('og:locale') === { ka: 'ka_GE', en: 'en_GB', ru: 'ru_RU' }[locale], `${path}: OG locale`);
    if (locale !== 'ka') {
      const untranslated = nodes.flatMap((n) => [n.nodeName === '#text' ? n.value.trim() : '', ...(n.attrs || []).filter((a) => ['alt', 'title', 'placeholder', 'aria-label', 'content'].includes(a.name)).map((a) => a.value)]).filter((s) => /[ა-ჰ]/.test(s) && s !== 'ქარ');
      verify(untranslated.length === 0, `${path}: untranslated UI: ${untranslated.join(', ')}`);
    }
    if (page === 'review/') {
      verify(meta('robots') === 'noindex, nofollow', `${path}: review remains noindex`);
      const values = elements.filter((n) => n.tagName === 'option').map((n) => attr(n, 'value'));
      verify(values.includes('მისაღები'), `${path}: API room values unchanged`);
    }
    if (page === '') {
      const priceCards = elements.filter((n) => attr(n, 'class')?.split(' ').includes('type__price'));
      const priceText = priceCards.map((n) => n.childNodes.filter((c) => c.nodeName === '#text').map((c) => c.value).join(''));
      const agreement = { ka: 'ფასი - შეთანხმებით', en: 'Price on request', ru: 'Цена по договорённости' }[locale];
      verify(priceText.length === 7 && priceText.filter((p) => p === agreement).length === 4, `${path}: four agreed-price categories`);
      verify(priceText[0].includes('25') && priceText[1].includes('25') && priceText[3].includes('80'), `${path}: original type prices restored`);
      verify(elements.filter((n) => n.tagName === 'img' && attr(n, 'src')?.startsWith('/images/portfolio/')).length === 4, `${path}: four real projects`);
      const languageLinks = elements.filter((n) => n.tagName === 'a' && attr(n, 'data-language-link') !== undefined);
      verify(languageLinks.length === 3, `${path}: three language links`);
      for (const target of locales) verify(attr(languageLinks.find((n) => attr(n, 'hreflang') === target), 'href') === (target === 'ka' ? '/' : `/${target}/`), `${path}: ${target} switch`);
      for (const target of [...locales, 'x-default']) verify(elements.some((n) => n.tagName === 'link' && attr(n, 'hreflang') === target), `${path}: alternate ${target}`);
      verify(elements.some((n) => n.tagName === 'link' && attr(n, 'rel') === 'canonical' && attr(n, 'href') === `https://keraceiling.ge/${prefix}`), `${path}: canonical`);
      const message = elements.find((n) => n.tagName === 'a' && attr(n, 'href')?.startsWith('https://wa.me/') && attr(n, 'href').includes('text='));
      const text = new URL(attr(message, 'href')).searchParams.get('text');
      verify(locale === 'ka' ? /[ა-ჰ]/.test(text) : !/[ა-ჰ]/.test(text), `${path}: WhatsApp greeting`);
    }
  }
}
console.log(`${checks} localization checks passed across 9 pages.`);
