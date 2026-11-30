# დროებითი ფოტოები (placeholder)

ფოტოები Unsplash-იდან (**Unsplash License**) და Pexels-იდანაა (**Pexels License**) — უფასოა კომერციული გამოყენებისთვის, ავტორის მითითება სავალდებულო არ არის.
გამონაკლისი: „ვარსკვლავიანი ცა“ Wikimedia Commons-იდანაა, **CC BY-SA 4.0** — ავტორი და ლიცენზია საიტის footer-შია მითითებული; ფოტოს ჩანაცვლებისას ის ხაზიც წაშალე.
ჩანაცვლდება დამკვეთის რეალური ობიექტების ფოტოებით.

| სექცია | ფაილი (public/images/…) | ავტორი | წყარო |
|---|---|---|---|
| ადრე და შემდეგ — „შემდეგ“ | before-after/after-*.jpg | jason hu | https://unsplash.com/photos/-FnBmMfAicg |
| განათება | lighting/lighting-*.jpg | S.Group Official | https://unsplash.com/photos/6spmqj2OSLk |
| ტიპები — მატი | types/matte-*.jpg | Pexels | https://www.pexels.com/photo/3615726/ |
| ტიპები — პრიალა | types/glossy-*.jpg | Pexels | https://www.pexels.com/photo/7546321/ |
| ტიპები — სატინი | types/satin-*.jpg | Paulo Rodrigues | https://unsplash.com/photos/NYq4qh9GEwQ |
| ტიპები — ფოტობეჭდვით | types/print-*.jpg | Dylan Ferreira | https://unsplash.com/photos/Ye8mxE9Vdcs |
| ტიპები — ვარსკვლავიანი ცა | types/stars-*.jpg | Дом Неба — **CC BY-SA 4.0**, ატრიბუცია სავალდებულოა (footer-შია) | https://commons.wikimedia.org/wiki/File:Ceiling_starry_sky.jpg |
| ტიპები — ფერადი | types/colored-*.jpg | Pexels | https://www.pexels.com/photo/7173662/ |
| ტიპები — მეტალიკი / სადაფისებრი | types/metallic-*.jpg | Pexels | https://www.pexels.com/photo/13025279/ |

„ადრე“ ფოტო (before-after/before-*.jpg) — მომხმარებლის მიერ მოწოდებული ფაილი.

## როგორ ჩავანაცვლო რეალური ფოტოთი

- **ნამუშევრები:** მომხმარებლის ოთხი რეალური ფოტო. ორიგინალები ინახება `assets-src/portfolio/`-ში; ვებვერსიები `public/images/portfolio/`-ში, 480 და 960 პიქსელის სიგანით, ორიგინალი პროპორციების შენარჩუნებით. აღწერები: `src/data/content.ts`-ის `portfolio` სია.
- **ტიპები:** ჩადე ფოტო `public/images/types/`-ში — `ID-480.jpg` (480×360) და `ID-960.jpg` (960×720), 4:3 პროპორციით; `ID` უნდა ემთხვეოდეს `src/data/content.ts`-ის `ceilingTypes` სიის `id`-ს.
- **განათება:** შეცვალე `public/images/lighting/lighting-800.jpg` (800×500) და `lighting-1600.jpg` (1600×1000), 16:10 პროპორციით.
