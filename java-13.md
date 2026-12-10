# RideShare — Java 13

## Çfarë ndërtova

Përmirësova përdorimin me tastierë dhe në telefon. Tani lidhjet, butonat dhe fushat shfaqin kontur të dukshëm kur marrin fokus nga tastiera. Fushat e formularëve të shoferit dhe lista e rolit përdorin shkronja 16 px, që në shfletuesit mobil të shmanget zmadhimi automatik gjatë shkrimit. Butoni i riprovimit ka tani lartësi minimale 44 px.

## Provat që bëra

Matjet u morën lokalisht me Playwright/DevTools, në ekran të ngushtë 375 × 812 px, në faqen e detajeve `/udhetimi/1` me udhëtim demonstrues. Krahasova gjendjen para dhe pas ndryshimit.

### Prova 1: Butonat dhe fushat përdoren në telefon pa zmadhim

- **Hapat:** Hapa detajet në ekranin 375 × 812 px dhe kontrollova madhësinë e fushës së vendtakimit dhe veprimeve.
- **Para:** Fusha e vendtakimit ishte 16 px dhe 46 px e lartë; veprimet kryesore ishin të paktën 44 px. Stili i fushave të panelit nuk përcaktonte madhësinë e shkrimit.
- **Pas:** Fusha e vendtakimit mbeti 16 px/46 px; fushat e panelit dhe përzgjedhësi i rolit tani kanë 16 px. Veprimet kryesore janë 44–68 px; riprovimi ka minimum 44 px.
- **Rezultati:** Kaloi në faqen e detajeve. Fushat e panelit nuk mund të provoheshin me llogari shoferi në këtë sesion.

### Prova 2: Fokusi i tastierës është i dukshëm

- **Hapat:** Rifreskova faqen e detajeve, lundrova me `Tab` dhe kontrollova stilin e fokusit në DevTools.
- **Para:** Lidhja “Kthehu te lista” kishte `outline: none` kur ishte e fokusuar.
- **Pas:** Lidhjet dhe kontrollet marrin kontur të fortë 3 px kur fokusohen; konturi u pa te lidhja e faqes offline dhe kontrollet e detajeve.
- **Rezultati:** Kaloi.

### Prova 3: Krahasimi i matjes para dhe pas

- **Hapat:** Në të njëjtin ekran dhe faqe krahasova madhësitë e kontrolleve, fokusin e tastierës dhe gjerësinë e dokumentit.
- **Para:** Fokusi i lidhjes nuk dallohej (`outline: none`). Veprimet kryesore ishin 44 px ose më shumë; fusha e vendtakimit ishte 16 px/46 px.
- **Pas:** Fokusi është i dukshëm (`3 px solid`); veprimet kryesore mbeten 44 px ose më shumë, fusha mbetet 16 px/46 px, dhe dokumenti nuk ka lëvizje horizontale në zonën e përmbajtjes (360 px gjerësi klienti në këtë emulim).
- **Shënim:** Kjo provë krahason matjet e shfletuesit për përdorshmërinë mobile. Nuk u ruajt pikë Lighthouse, prandaj nuk pretendohet përmirësim i rezultatit të shpejtësisë.

## Ku gjendet puna

- `aplikacioni/src/app/globals.css` — stilet e fokusit, formularëve dhe madhësive të prekjes.
- `java-13.md` — ky raport dhe rezultatet e provave.

## Çfarë mbetet për përmirësim

Duhet provuar formulari i shoferit me llogari testuese dhe bërë matje Lighthouse në një pajisje/shfletues real për të krahasuar performancën e ngarkimit.

## Ndihma nga AI

AI ndihmoi me leximin e udhëzimeve, identifikimin e mungesës së fokusit të dukshëm, propozimin e ndryshimeve CSS dhe përgatitjen e raportit. Matjet e fokusit dhe dimensioneve u kontrolluan veçmas në shfletues lokal.
