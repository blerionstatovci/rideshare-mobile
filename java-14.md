# RideShare — Java 14

## Çfarë ndërtova

Në Java 14 përditësova trajtimin e pranimit të kërkesës: kur shoferi nuk e zotëron udhëtimin, përgjigjja e serverit është `403` me mesazhin “Nuk ke leje ta pranosh këtë kërkesë.” Ndryshimi është në `aplikacioni/src/lib/kerkesat.ts`, commit `202d0de`.

## Prova 1 — Testet dhe ndërtimi

Ky commit përmban ndryshimin e përgjigjes `403`; ai nuk përmban skedarin e testit të integrimit që ushtrimi kërkon. `aplikacioni/package.json` ka skriptet `dev`, `build`, `start` dhe `lint`, por nuk ka skript `test`. Prandaj tri rastet e mëposhtme nuk janë ekzekutuar dhe `npm run build` nuk është verifikuar për këtë raport.

| Rasti | Gjendja dhe veprimi | Pritshmëria | Rezultati real pas rileximit | Niveli i provës |
| --- | --- | --- | --- | --- |
| 1 · Pranimi i vlefshëm | Udhëtimi U7 ka një vend; Dritoni pranon K2 të Artës | K2 pranohet dhe vendet bien në 0 | Nuk është ekzekutuar | Pa provë |
| 2 · Vendi i fundit është zënë | K1 dhe K2 janë në pritje për një vend; pranohet K1 e pastaj provohet K2 | K2 mbetet në pritje; përgjigjja është `409`; vendet mbeten 0 | Nuk është ekzekutuar | Pa provë |
| 3 · Shoferi tjetër nuk ka leje | Beni, shofer i U9, provon të pranojë K2 në U7 të Dritonit | K2 mbetet në pritje; përgjigjja është `403`; vendet mbeten 1 | Ndryshimi i kodit tani kthen `403`; prova kundrejt serverit/databazës nuk është ekzekutuar | Ndryshim kodi, pa provë integrimi |

Gabimi i përkohshëm i testit dhe ritestimi nuk janë kryer. Nuk është verifikuar build-i apo ndonjë ekzekutim CI. Commit-i i ndryshimit është `202d0de`.

## Prova 2 — Demonstrimi publik

Adresa publike, commit-i i publikuar, pajisja dhe shfletuesi nuk janë verifikuar. Nuk është kryer rrjedha e kërkesës dhe pranimit në dy sesione, prandaj nuk kam rezultat pas rifreskimit për të raportuar.

## Prova 3 — Udhëzimet në README

Udhëzimet e projektit janë në `aplikacioni/README.md`. Rruga e aplikacionit është `aplikacioni/`. Nga ajo dosje instalimi bëhet me `npm install`, zhvillimi niset me `npm run dev`, ndërsa build-i prodhues me `npm run build`. Variablat e kërkuara janë `DATABASE_URL`, `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET` dhe `NEXTAUTH_URL`; vlerat private nuk përfshihen këtu.

## Kufizimet dhe hapi i ardhshëm

Mbeten pa verifikuar testet e tri rasteve kundrejt databazës, `npm run build`, CI dhe demonstrimi publik në Vercel. Hapi i ardhshëm është shtimi dhe ekzekutimi i testit për tri rastet, pastaj build-i dhe demonstrimi në dy sesione. Nuk pretendoj se këto prova kanë kaluar.

## Përdorimi i AI

Përdora ndihmën e AI-së për të krahasuar sjelljen e përgjigjes së autorizimit me kërkesën e Javës 14 dhe për të përgatitur këtë raport. E kontrollova ndryshimin në kod dhe shënova qartë provat që nuk janë ekzekutuar; rezultatet e databazës dhe deployment-it nuk i kam verifikuar vetë.
