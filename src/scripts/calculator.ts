import prices from '../data/prices.json';
import { whatsappLink } from '../data/site';
import { clientLocale, intlLocale, translate } from '../i18n';
const locale = clientLocale();
const t = (text: string) => translate(text, locale);

type Room = { l: number; w: number; materialId: string; finishId: string; profileId: string };

const fmt = new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 0 });
const fmt1 = new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 1 });
const cur = prices.currency;
const money = (n: number) => `${fmt.format(n)} ${cur}`;
const formatCost = (value: number, from: boolean) => {
  const amount = money(Math.round(value));
  return !from ? amount : locale === 'en' ? `From ${amount}` : locale === 'ru' ? `От ${amount}` : `${amount}-დან`;
};
const num = (el: HTMLInputElement | null) => Math.max(0, parseFloat(el?.value.replace(',', '.') ?? '') || 0);

const byId = <T extends { id: string }>(list: T[], id: string) => list.find((x) => x.id === id) ?? list[0];
const smallBaseRate = byId(prices.material, prices.smallRoom.baseMaterialId).pricePerM2;

/**
 * ოთახის ფასი: ტილო + პროფილი პერიმეტრზე (პროფილი ცალკე არ ჩანს).
 * პატარა ოთახის (10 მ²-მდე) ტილო - მინიმუმ 300 ₾ ჩინურზე, სხვა მასალაზე პროპორციით: max(ფართი × ფასი, მინიმუმი).
 * from = ფასი საწყისია („-დან“): ჩინური მასალა ან მინიმალური ფასი.
 */
export function roomCost(r: Room, replace: boolean) {
  const area = r.l * r.w;
  const perim = 2 * (r.l + r.w);
  const material = byId(prices.material, r.materialId);
  const rate = material.pricePerM2 * (replace ? prices.replace.factor : 1);
  const minCanvas = (prices.smallRoom.minPrice * rate) / smallBaseRate;
  const small = area > 0 && area * rate < minCanvas;
  const canvas = small ? minCanvas : area * rate;
  return {
    area,
    perim,
    cost: canvas + perim * byId(prices.profile, r.profileId).pricePerM,
    from: material.from || small,
  };
}

export function initCalculator() {
  const root = document.querySelector<HTMLFormElement>('[data-calc]');
  const tpl = document.querySelector<HTMLTemplateElement>('[data-room-tpl]');
  if (!root || !tpl) return;

  const roomsEl = root.querySelector<HTMLElement>('[data-rooms]')!;
  const totalEl = root.querySelector<HTMLElement>('[data-total]')!;
  const metaEl = root.querySelector<HTMLElement>('[data-meta]')!;
  const breakdownEl = root.querySelector<HTMLElement>('[data-breakdown]')!;
  const waEl = root.querySelector<HTMLAnchorElement>('[data-wa]')!;
  const replaceEl = root.querySelector<HTMLInputElement>('[data-replace]')!;

  const addRoom = () => {
    roomsEl.append(tpl.content.cloneNode(true));
    renumber();
    update();
  };

  const renumber = () => {
    const rooms = roomsEl.querySelectorAll<HTMLElement>('[data-room]');
    rooms.forEach((r, i) => {
      r.querySelector('[data-room-num]')!.textContent = String(i + 1);
      r.querySelector<HTMLButtonElement>('[data-remove-room]')!.hidden = rooms.length === 1;
    });
  };

  const readRooms = (): Room[] =>
    [...roomsEl.querySelectorAll<HTMLElement>('[data-room]')].map((r) => ({
      l: num(r.querySelector('[data-l]')),
      w: num(r.querySelector('[data-w]')),
      materialId: r.querySelector<HTMLSelectElement>('[data-material]')!.value,
      finishId: r.querySelector<HTMLSelectElement>('[data-finish]')!.value,
      profileId: r.querySelector<HTMLSelectElement>('[data-profile]')!.value,
    }));

  function update() {
    if (!root) return;
    const rooms = readRooms();
    const replace = replaceEl.checked;
    const lines: { label: string; value: number; from: boolean }[] = [];
    const msg: string[] = [t('გამარჯობა! გამოვთვალე ფასი საიტზე:'), ''];
    let total = 0;
    let totalArea = 0;
    let from = false;

    roomsEl.querySelectorAll<HTMLElement>('[data-room]').forEach((el, i) => {
      const r = rooms[i];
      const { area, perim, cost, from: roomFrom } = roomCost(r, replace);
      const material = byId(prices.material, r.materialId);
      const finish = byId(prices.finish, r.finishId);
      const profile = byId(prices.profile, r.profileId);
      const name = `ოთახი ${i + 1}`;

      el.querySelector('[data-area]')!.textContent = fmt1.format(area);
      el.querySelector('[data-perim]')!.textContent = fmt1.format(perim);

      total += cost;
      totalArea += area;
      from ||= roomFrom;
      lines.push({ label: t(`${name} · ${fmt1.format(area)} მ² · ${material.label}, ${finish.label}`), value: cost, from: roomFrom });
      msg.push(
        t(`${name}: ${fmt1.format(r.l)}×${fmt1.format(r.w)} მ (${fmt1.format(area)} მ²), ${material.label}, ${finish.label}, პროფილი: ${profile.label}`),
      );
    });

    prices.extras.forEach((x) => {
      const qty = num(root.querySelector(`[data-extra="${x.id}"]`));
      if (!qty) return;
      const cost = qty * x.price;
      total += cost;
      from ||= !!x.from;
      lines.push({ label: t(`${x.label} × ${fmt1.format(qty)} ${x.unit}`), value: cost, from: !!x.from });
      msg.push(t(`${x.label}: ${fmt1.format(qty)} ${x.unit}`));
    });
    if (replace) msg.push(t(prices.replace.label));

    const minApplied = total > 0 && total < prices.minOrder;
    if (minApplied) {
      total = prices.minOrder;
      from = true;
    }
    const totalText = formatCost(total, from);

    if (totalArea <= 0) {
      totalEl.textContent = '-';
      metaEl.textContent = t('შეიყვანეთ ოთახის ზომები');
    } else {
      totalEl.textContent = totalText;
      metaEl.textContent = t(`სულ ${fmt1.format(totalArea)} მ²${minApplied ? ` · მინიმალური შეკვეთა ${money(prices.minOrder)}` : ''}`);
      msg.push('', `${t("ფასი")}: ${totalText}`, '', t('მინდა უფასო კონსულტაცია.'));
    }

    breakdownEl.replaceChildren(
      ...lines.map((l) => {
        const li = document.createElement('li');
        const a = document.createElement('span');
        const b = document.createElement('span');
        a.textContent = l.label;
        b.textContent = formatCost(l.value, l.from);
        li.append(a, b);
        return li;
      }),
    );

    waEl.href = whatsappLink(msg.join('\n'));
  }

  root.addEventListener('input', update);
  root.addEventListener('change', update);
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;

    if (t.closest('[data-add-room]')) return addRoom();

    const remove = t.closest('[data-remove-room]');
    if (remove) {
      remove.closest('[data-room]')?.remove();
      renumber();
      return update();
    }

    const stepBtn = t.closest<HTMLButtonElement>('[data-step]');
    if (stepBtn) {
      const input = stepBtn.parentElement!.querySelector<HTMLInputElement>('input')!;
      const step = parseFloat(input.step) || 1;
      const next = num(input) + step * Number(stepBtn.dataset.step);
      input.value = String(Math.max(0, Math.round(next * 100) / 100));
      update();
    }
  });

  addRoom();
}
