# Administrado de uzantoj

[In English](../en/uzantadministrado.md) · [README](../../README.md)

La administraj kontoj estas kreataj per la komandlinio. Plenumu la jenajn komandojn en la ĉefa dosierujo de la programo (tiu, kiu enhavas `admin/`).

## Krei uzanton

```bash
bash admin/uzantoj.sh
```

Enigu la uzantnomon kaj dufoje la pasvorton. Konfirmu la kreon per `j`. La privata dosierujo estas aŭtomate kreata, se ĝi ankoraŭ ne ekzistas. Pliaj uzantoj estas aldonataj al la sama privata dosierujo de la instalaĵo.

## Listigi uzantojn

```bash
bash admin/uzantoj.sh --list
```

## Ŝanĝi la pasvorton de uzanto

```bash
bash admin/uzantoj.sh --change-password
```

La antaŭaj ensalutoj de la koncerna uzanto en ĉiuj aparatoj estas nuligitaj. La kontoj kaj seancoj de aliaj uzantoj restas netuŝitaj.

## Forigi uzanton

```bash
bash admin/uzantoj.sh --remove
```

Enigu la uzantnomon kaj konfirmu per `j`. La antaŭaj ensalutoj de tiu uzanto estas nuligitaj. Ne eblas forigi la lastan administranton.

## Notoj

- Kiam la skripto petas konfirmon per `[j/N]`, tajpu `j` por jes. Premu `Enter` sen enigi `j` por nuligi la agon.
- Ĉiuj uzantoj havas la samajn administrajn rajtojn. Prefere kreu apartan konton por ĉiu administranto.
- La uzantnomo devas havi inter 1 kaj 80 signojn: literojn, ciferojn aŭ la signojn `_`, `.`, `@` kaj `-`.
- La pasvorto devas havi longon de 12 ĝis 72 bajtoj (ne nepre 12 ĝis 72 signojn).
- La pasvortoj estas konservataj kiel kriptografiaj hakvaloroj en `uzantoj.json`, ne kiel legebla teksto. Ne redaktu la dosieron permane por ŝanĝi pasvortojn.
- La privata dosierujo devas resti ekster la publika reta dosierujo kaj la Git-deponejo. Vidu [Instalado](instalado.md).
- Ne necesas aparta konto por ĉiu aparato de la sama persono.

## Samtempaj seancoj

La sama uzanto povas samtempe ensaluti per pluraj aparatoj aŭ retumiloj. Pluraj malsamaj uzantoj ankaŭ povas samtempe administri la programon.

Elsaluto en unu retumilo ne nuligas la sendependajn seancojn en aliaj retumiloj aŭ aparatoj. La memorkuketo, se elektita, validas 180 tagojn kaj estas renovigata dum aktiva uzado de la administrado.

La programo protektas konservitajn agordojn kontraŭ superskribado per malaktualaj formularoj. Vidu [Administrado](administrado.md#samtempa-redaktado) por detaloj.
