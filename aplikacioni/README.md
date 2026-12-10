# RideShare — udhëtime të përbashkëta për AAB

RideShare është një web aplikacion për studentët që udhëtojnë drejt Kolegjit AAB. Ai i ndihmon udhëtarët të gjejnë udhëtime me vende të lira dhe shoferët studentë t'i publikojnë udhëtimet e tyre. Detajet e nisjes, orarit, vendtakimit dhe vendeve shfaqen në një vend, ndërsa kërkesat për ulëse kanë status të qartë.

## Çfarë mund të bësh

### Si udhëtar

- Shfleto udhëtimet e publikuara dhe hap faqen e detajeve për itinerarin, datën, orën, shoferin, vendtakimin dhe vendet e lira.
- Hyr me llogarinë GitHub dhe kërko një vend. Kërkesa shfaqet si **Në pritje** derisa shoferi ta pranojë ose refuzojë; dërgimi i kërkesës nuk do të thotë se vendi është konfirmuar.
- Kontrollo përgjigjet në faqen **Njoftimet**. Njoftimet shënohen si të lexuara kur hapen dhe inbox-i rifreskohet periodikisht.
- Ruaj një udhëtim te të preferuarat dhe hiqe kur të duash (kërkohet hyrja).

### Si shofer

- Hyr me GitHub, zgjidh rolin **Shofer** në panel dhe publiko udhëtim me nisje, destinacion, datë, orë, vendtakim dhe numër vendesh.
- Shiko udhëtimet e publikuara në **Paneli im**.
- Menaxho kërkesat për udhëtimet e tua: pranoji ose refuzoji. Numri i vendeve të lira mbahet parasysh kur pranohen kërkesat.
- Merr njoftim kur një udhëtar dërgon kërkesë dhe shiko statuset e saj.

### Përvoja dhe funksione të tjera

- Gjendja e udhëtimit dhe kërkesave rifreskohet automatikisht çdo 5 sekonda; inbox-i çdo 10 sekonda.
- Kur lidhja ndërpritet, faqja mund të shfaqë kopjen e fundit të ruajtur. Kërkesat dhe vendimet e bëra offline ruhen lokalisht në pajisje dhe provohen të dërgohen kur rikthehet interneti. Ato nuk konsiderohen të konfirmuara derisa serveri t'i pranojë.
- Drafti i udhëtimit të shoferit mund të ruhet lokalisht dhe të publikohet pas rikthimit të lidhjes.
- Faqja e detajeve lejon zgjedhjen e vendtakimit me tekst ose përdorimin opsional të vendndodhjes së pajisjes. Leja kërkohet vetëm pas shtypjes së butonit; koordinatat nuk dërgohen apo ruhen nga aplikacioni. Vendtakimi i zgjedhur është gjendje lokale e faqes.
- Aplikacioni ka manifest dhe service worker për përvojë PWA dhe një faqe të thjeshtë offline.

## Si përdoret

1. Hape listën kryesore dhe zgjidh udhëtimin që të përshtatet.
2. Kontrollo detajet dhe, nëse je i/e interesuar, hyr me GitHub.
3. Si udhëtar, dërgo kërkesën dhe prit përgjigjen e shoferit te Njoftimet ose te faqja e udhëtimit.
4. Si shofer, hap Panelin, cakto rolin dhe publiko udhëtimin. Kërkesat për udhëtimet e tua mund t'i trajtosh në faqen e udhëtimit ose te Njoftimet.

## Teknologjitë

- Next.js 16 (App Router) dhe React 19
- TypeScript dhe Tailwind CSS 4
- NextAuth me GitHub për autentikim
- Neon/PostgreSQL për profilet, udhëtimet, kërkesat, njoftimet dhe të preferuarat
- Service worker dhe manifest për funksionet PWA/offline

## Konfigurimi për zhvillim

Kërkohen Node.js/npm, një databazë Neon dhe një GitHub OAuth App. Në `aplikacioni/` krijo `.env.local` me këto vlera:

```env
DATABASE_URL=postgresql://...
GITHUB_ID=...
GITHUB_SECRET=...
NEXTAUTH_SECRET=një-vlerë-e-fortë-sekrete
NEXTAUTH_URL=http://localhost:3000
```

Skemat SQL në rrënjën e këtij projekti janë migrime të njëpasnjëshme të laboratorit. Ekzekuto migrimet sipas rendit të javëve, duke përfunduar me `schema-java13.sql`, në Neon SQL Editor. `schema.sql` është skript i hershëm demonstrues me të dhëna fiktive; nuk e zëvendëson skemën e plotë të aplikacionit.

Pastaj nga dosja `aplikacioni/`:

```bash
npm install
npm run dev
```

Aplikacioni hapet te [http://localhost:3000](http://localhost:3000). Për build prodhimi përdor `npm run build`, pastaj `npm run start`.

## Shënime për versionin

Ky është një MVP/projekt mësimor. Pagesat online, biseda e drejtpërdrejtë dhe gjurmimi i udhëtimit me GPS në kohë reale nuk përfshihen. Vendi sigurohet vetëm pasi shoferi pranon kërkesën dhe aplikacioni e konfirmon përgjigjen nga serveri. Të dhënat fillestare mund të jenë demonstrative.
