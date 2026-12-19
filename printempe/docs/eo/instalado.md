# Instalado

[In English](../en/instalado.md) · [README](../../README.md)

Ĉi tiu gvidilo celas la instalanton de la programo. La sama programaro povas esti uzata por pluraj sendependaj aranĝoj.

## Sistemaj postuloj

- Retservilo kun PHP 8.2 aŭ pli nova. La programo estas uzata kun Apache kaj la liveritaj `.htaccess`-dosieroj.
- PHP-etendaĵo cURL por elŝuti la retan ICS-kalendaron.
- PHP-etendaĵo GD por generi bildsimbolojn el alŝutita PNG-bildo.
- PHP en la komandlinio, Bash kaj `realpath` por administri uzantojn.
- HTTPS por la produktada administrado; nur la loka PHP-provoservilo per la loka komputilo rajtas uzi HTTP.
- Moderna retumilo kun JavaScript kaj retkonekto por ŝarĝi la eksterajn programbibliotekojn.

Ne necesas datumbaza servilo.

Kontrolu la lokan PHP-version kaj la bezonatajn etendaĵojn:

```bash
php -v
php -m | grep -Ei '^(curl|gd)$'
```

La komandlinia PHP kaj la PHP de la retservilo povas havi malsamajn agordojn. Kontrolu ambaŭ mediojn.

## Dosieruja strukturo

Ekzemple, se la ĉefa publika dosierujo estas `retejo/` kaj la instalaĵo nomiĝas `evento/`:

```text
web/
├── retejo/                 (publika reta dosierujo)
│   └── evento/             (programo)
│       ├── admin/
│       ├── config.json
│       ├── kategorioj.json
│       └── index.html
└── evento-private/        (privataj datumoj)
```

La privata dosierujo estas aŭtomate determinata el la nomo kaj loko de la instalaĵo: ĝi troviĝas apud la gepatra dosierujo de la programo, ne en la programo mem. Ĝi devas esti ekster la publika reta dosierujo kaj la Git-deponejo. Ne uzu simbolajn ligilojn por ĝi.

Ĉiu instalaĵo bezonas propran privatan dosierujon. Ne publikigu la privatajn datumojn en GitHub.

## Unua instalado

1. Kopiu la kompletan programon en la deziratan dosierujon, inkluzive de la kaŝitaj `.htaccess`-dosieroj.
2. Certigu, ke la retservilo povas legi la programon kaj skribi en la programdosierujon por konservi la JSON-agordojn. Ne uzu tutmondajn skribpermesojn (777).
3. El la ĉefa dosierujo de la programo kreu la unuan administranton:

```bash
bash admin/uzantoj.sh
```

La skripto kreas la privatan dosierujon kaj la necesajn privatajn dosierojn, se ili ankoraŭ ne ekzistas. Vidu [Administrado de uzantoj](uzantadministrado.md).

4. Per retumilo, malfermu la administradon ĉe `admin/index.php` relative al la ĉefa adreso de la programo.
5. Agordu la nomon de la aranĝo, la publikan ICS-adreson, horzonon, datojn, lingvojn, respondecan organizaĵon, juran informon, fontkodan ligilon, kategoriojn kaj, laŭbezone, la bildsimbolon.
6. Kontrolu la publikan programon, la serĉilon, la kolorojn, la personan programon kaj la presajn versiojn.

## Loka provado

En la publika gepatra dosierujo de la programo (ekz. `retejo/`, ne `web/`) lanĉu:

```bash
php -S localhost:8000
```

Se la programdosierujo nomiĝas `evento`, malfermu:

- Programo: `http://localhost:8000/evento/`
- Administrado: `http://localhost:8000/evento/admin/index.php`
- Manifesto: `http://localhost:8000/evento/manifest.php`

La fina oblikva streko en la programadreso gravas por relativaj ligiloj. La PHP-provoservilo ne aplikas la Apache-agordojn en `.htaccess`; uzu ĝin nur por loka provado, ne por produktado.

## Instalado ĉe retgastiganto

Aktivigu PHP kun cURL kaj GD en la gastiga medio. Uzu HTTPS kaj certigu, ke Apache aplikas la liveritajn `.htaccess`-dosierojn, precipe la alirlimigojn en `admin/` kaj `php/`. Kontrolu, ke interna PHP-kodo kaj la uzantadministraj skriptoj ne estas publike alireblaj.

Se vi ne havas ŝelan aliron, vi povas krei la administrajn kontojn loke kaj transdoni la privatan dosierujon per sekura dosiertransigo. Por nova instalaĵo kreu apartajn kontojn kaj ne reuzu aktivajn seancojn de alia instalaĵo.

La PHP-procezo devas povi legi kaj skribi la privatajn datumojn. Post kopiado, kontrolu la posedanton kaj la permesojn. Privataj dosierujoj devas esti alireblaj nur por la koncerna sistema uzanto (700), privataj dosieroj nur por tiu uzanto (600).

Se vi estas en la ĉefa dosierujo de la programo, la jena ekzemplo por instalaĵo nomata `evento` restarigas la privatajn permesojn:

```bash
find ../../evento-private -type d -exec chmod 700 {} +
find ../../evento-private -type f -exec chmod 600 {} +
```

En grafika FTP/SFTP-kliento apliku 700 al la dosierujoj kaj 600 al la dosieroj. Ne apliku 600 al dosierujoj.

## Krei alian instalaĵon

Kopiu nur la programdosierujon kaj donu al ĝi novan unikan nomon. La identigilo de la instalaĵo kaj la nomo de la privata dosierujo estas aŭtomate determinataj laŭ tiu nomo.

Kreu la unuan administranton en la nova instalaĵo kaj ŝanĝu la agordojn per la administra interfaco. Ne necesas ŝanĝi JavaScript aŭ PHP por adapti la programon al alia aranĝo.

## Ĝisdatigoj kaj sekurkopioj

Antaŭ ĝisdatigo, sekurkopiu la programdosierujon kaj la privatan dosierujon. Konservu la individuajn agordojn (`config.json`, `kategorioj.json`), la privatajn kontojn kaj la eventualan propran bildsimbolon. Ne anstataŭigu ilin per la agordoj de alia instalaĵo.

La administra interfaco konservas antaŭajn versiojn de ŝanĝitaj agordoj en la privata dosierujo. Tio ne anstataŭas kompletajn sekurkopiojn. Dum transigo aŭ restarigo de datumoj, evitu samtempan administradon.

Post ĝisdatigo kontrolu la funkciadon de la publika kaj administra interfacoj, la manifeston kaj la bildsimbolojn. Kontrolu ankaŭ la skribpermesojn kaj la alirlimigojn ĉe la servilo. La dinamika manifesto estas `manifest.php`; la malnova statika `manifest.webmanifest` ne estas bezonata.
