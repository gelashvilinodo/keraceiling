// ==========================================================
// კომპანიის საკონტაქტო ინფორმაცია.
// ==========================================================

export const site = {
  name: 'KERA',
  nameSuffix: 'CEILING',
  tagline: 'გასაჭიმი ჭერები',
  description:
    'გასაჭიმი ჭერების მონტაჟი მთელი საქართველოს მასშტაბით. უფასო კონსულტაცია, ფასის ონლაინ კალკულატორი.',
  phone: '+995 568 47 45 08',
  phoneHref: 'tel:+995568474508',
  whatsapp: '995568474508', // მხოლოდ ციფრები, „+“-ის გარეშე
  // Viber გამორთულია; საჯაროდ არ გამოჩნდება ბმულის დამატებამდე.
  viber: '',
  address: 'მთელი საქართველო',
  hours: 'ორშ–შაბ · 10:00–19:00',
  area: 'მთელი საქართველოს მასშტაბით',
  socials: [
    { label: 'Facebook', href: 'https://www.facebook.com/keraceiling.ge/' },
  ],
  languages: [
    { code: 'ka', label: 'ქარ', href: '/' },
    { code: 'en', label: 'EN', href: '/en/' },
    { code: 'ru', label: 'RU', href: '/ru/' },
  ],
};

export const whatsappLink = (text = '') =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const nav = [
  { label: 'ტიპები', href: '#types' },
  { label: 'განათება', href: '#lighting' },
  { label: 'კალკულატორი', href: '#calculator' },
  { label: 'ნამუშევრები', href: '#portfolio' },
  { label: 'პროცესი', href: '#process' },
  { label: 'კითხვები', href: '#faq' },
  { label: 'კონტაქტი', href: '#contact' },
];
