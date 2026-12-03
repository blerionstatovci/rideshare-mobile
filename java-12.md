# RideShare — Java 12 · Validimi dhe siguria mobile

## Çfarë ndërtova

Përditësova veprimin ekzistues të pranimit. API-ja pranon vetëm ID pozitive brenda kufirit `BIGINT`; ID-ja mbahet si tekst deri te PostgreSQL, që JavaScript të mos humbasë saktësinë. Serveri merr identitetin nga sesioni GitHub, kontrollon rolin e shoferit dhe ia kalon funksionit SQL ID-në e profilit të sesionit. Funksioni SQL verifikon pronësinë e udhëtimit.

Shtova `aplikacioni/schema-java12.sql`, i cili duhet ekzekutuar në Neon pas `schema-java11.sql`. Funksioni bllokon rreshtin e udhëtimit para kërkesës, kontrollon statusin dhe vendet, dhe ruan uljen e vendit, pranimin dhe njoftimin në të njëjtin transaksion. Pranimi i përsëritur i së njëjtës ID kthen statusin ekzistues pa konsumuar vend tjetër. Nëse vendi është marrë nga një kërkesë tjetër, kërkesa mbetet në pritje.

Fshehja e butonit në ndërfaqe nuk mbron API-në: kërkesa HTTP mund të dërgohet drejtpërdrejt. Prandaj sesioni, roli, pronësia dhe kushtet e databazës kontrollohen në server.

## Përgatitja

Të dhënat fiktive të kërkuara nga ushtrimi dhe sesionet e ndara për shoferin pronar e dy udhëtarët nuk u krijuan në këtë mjedis. Nuk u përdorën llogari ose të dhëna reale.

## Provat që bëra

### Rasti 1 · Pranimi i vlefshëm

- ID-të, vendet para/pas, përgjigjja reale, rileximi nga udhëtari dhe përsëritja: **Nuk u provuan kundër Neon-it të projektit.** Duhet plotësuar me ID-të dhe rezultatet reale pas ekzekutimit të migrimit.

### Rasti 2 · Serveri refuzon veprimin e palejuar

- Sesioni i udhëtarit, sesioni pa hyrje, ID e pavlefshme, kodet reale dhe dëshmia se databaza nuk ndryshoi: **Nuk u provuan kundër aplikacionit të ekzekutuar.** Kontrolli i rolit në kod kthen `403`; mungesa e sesionit kthen `401`; ID-ja jashtë formatit ose kufirit kthen `400`. Duhet ende konfirmuar me kërkesa reale.

### Rasti 3 · Vendi i fundit, vetëm një fitues

- Dy ID-të, thirrjet e mbivendosura, përgjigjet, numri përfundimtar i vendeve dhe pamjet pas rileximit: **Nuk u provuan kundër Neon-it.** Migrimi e serializon pranimin duke kyçur rreshtin e udhëtimit; kjo është arsyeja në kod, jo rezultat prove runtime.

## Ku gjendet puna

- `aplikacioni/src/app/api/kerkesat/[id]/prano/route.ts` — validimi i hyrjes dhe përgjigjja HTTP.
- `aplikacioni/src/lib/kerkesat.ts` — sesioni, roli i shoferit dhe thirrja e databazës.
- `aplikacioni/schema-java12.sql` — transaksioni i pranimit dhe mbrojtja nga gara për vendin e fundit.
- `aplikacioni/src/app/api/udhetimet/[id]/gjendja/route.ts` — leximi i gjendjes së udhëtimit pas veprimit.

Lidhja e statusit dhe vendeve bëhet në funksionin `prano_kerkesen`: bllokohet udhëtimi, kontrollohen statusi dhe kapaciteti, pastaj ndryshohen vendi, statusi dhe njoftimi brenda thirrjes së vetme SQL. Constraint-i ekzistues i skemës ndalon vende negative.

Aplikacioni nuk ka URL publik të shënuar në këtë repository.

## Prova me kolegun

**Nuk u krye.** Nuk po paraqes pamjen demo ose arsyetimin nga kodi si provë me koleg. Pas provës, shto ID-në e re që zgjodhi kolegu, parashikimin, rezultatin dhe shpjegimin nga funksioni SQL.

## Kufizimi dhe përmirësimi

Migrimi SQL nuk u ekzekutua në Neon dhe tri skenarët e ushtrimit nuk u provuan me sesione reale. Prandaj siguria e runtime-it dhe rasti paralel mbeten të paverifikuara. Hapi vijues është ekzekutimi i `schema-java12.sql` në Neon, kryerja e tri provave me të dhëna fiktive, dhe zëvendësimi i shënimeve më sipër me ID-të, përgjigjet dhe gjendjet reale. Nuk duhen publikuar cookies, token-e ose kredenciale.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

U përdor AI për të shqyrtuar kërkesat e Java 12, për të ndihmuar me validimin e ID-së dhe funksionin SQL, dhe për të përgatitur këtë raport. U verifikua me lint dhe build të projektit; provat e databazës dhe ato me koleg nuk janë kryer.

## Pas dorëzimit të parë

Ende pa dorëzim të parë. Pas dorëzimit, shto linkun e Issue-t, commit-in e kontrolluar dhe korrigjimet e bëra.
