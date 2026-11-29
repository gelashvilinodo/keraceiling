import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
const mark = (await readFile(new URL('../../public/images/kera-logo.svg', import.meta.url), 'utf8')).replace(/<svg[^>]*>/, '<svg x="120" y="190" width="340" height="201" viewBox="0 0 416 246">');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#f5f3ee"/>
<rect x="34" y="34" width="1132" height="562" rx="4" fill="none" stroke="#d9d2c4"/>
<path d="M90 104H1110M90 526H1110" stroke="#d9d2c4"/>
${mark}
<path d="M506 200V386" stroke="#c3b59a"/>
<text x="554" y="278" font-family="Helvetica,Arial,sans-serif" font-size="82" font-weight="500" letter-spacing="14" fill="#20201e">KERA</text>
<text x="558" y="342" font-family="Helvetica,Arial,sans-serif" font-size="36" letter-spacing="13" fill="#73654b">CEILING</text>
<text x="600" y="480" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="23" letter-spacing="3" fill="#78766f">keraceiling.ge</text>
</svg>`;
await writeFile(new URL('./share-card.svg', import.meta.url), svg);
await sharp(Buffer.from(svg)).png().toFile(new URL('../../public/images/kera-share-v2.png', import.meta.url).pathname);
