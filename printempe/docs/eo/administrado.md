# Administrado

[In English](../en/administrado.md) · [README](../../README.md)

La administra interfaco ebligas agordi la programon sen modifi la fontkodon. La eventoj mem estas administrataj en ekstera kalendaro.

## Ensaluto kaj elsaluto

Malfermu `admin/index.php` relative al la publika adreso de la programo. Enigu la uzantnomon kaj pasvorton asignitajn de la instalanto.

Elektu **Resti ensalutinta** por konservi la ensaluton ankaŭ post fermo de la retumilo. Uzu tiun elekteblon nur sur fidinda aparato. Elsalutu kiam vi finis labori en komuna komputilo.

Ne ekzistas publika registriĝo. Por krei aŭ administri kontojn, vidu [Administrado de uzantoj](uzantadministrado.md).

## Ĝeneralaj agordoj

- **Nomo de la aranĝo:** nomo uzata en la publika interfaco kaj la retaplikaĵa manifesto.
- **Kalendara adreso (ICS):** publika HTTPS-ligilo al la ekstera kalendaro. La gastiganto devas havi publikan IPv4-adreson. Ne enigu privatan aŭ sekretan abonligilon: la adreso estas videbla al vizitantoj.
- **Horzono:** horzono de la aranĝo.
- **Komenca kaj fina dato:** la datintervalo de la programo. Uzu la formaton `tt.mm.jjjj` (tago, monato, jaro); la fina dato ne povas esti pli frua ol la komenca.
- **Refreŝiga intervalo:** intervalo por kontroli la kalendaron, inter 30 kaj 86 400 sekundoj. Ekzemple, 300 sekundoj egalas al 5 minutoj.
- **Priskriboj de programeroj:** agordu aparte la maksimuman nombron da signoj por komputiloj kaj poŝtelefonoj, post kiu aperas «Legi pli…». La defaŭltaj valoroj estas respektive 270 kaj 200. Enigu 0 por ĉiam montri la kompletan priskribon.
- **Lingvoj:** elektu aparte la lingvon de la publika interfaco kaj tiun de la administrado. Disponeblas Esperanto, la angla, la hispana kaj la germana. La elekto ne dependas de la retumila lingvo; la enhavo de la ICS-kalendaro ne estas tradukata.
- **Respondeca organizaĵo kaj Impressum:** informoj pri la organizado kaj la respondeco pri la enhavo; ili estas apartaj de la teknika realigo kaj la programara permesilo.
- **Adreso de la fontkodo:** ligilo al la fontkodo de la uzata programaro.

Konservu la ŝanĝojn per la koncerna butono. La agordoj estas konservataj en `config.json`.

## Kategorioj

La kategorioj determinas la kolorojn de la programeroj laŭ la komenco de iliaj titoloj.

1. Aldonu kategorion aŭ redaktu ekzistantan kategorion.
2. Enigu nomon por interna identigo kaj unu aŭ plurajn prefiksojn, po unu en ĉiu linio.
3. Elektu la fonkoloron kaj tekstkoloron aparte por la hela kaj malhela reĝimoj.
4. La antaŭrigardo montras ekzemplan tekston kun la elektitaj koloroj. Uzu la deksesuman kodon (ekz. `#8e24aa`), la kolorelektilon aŭ, se disponeble en la retumilo, la ekranan kolorelektilon.
5. La elekteblo **Uzi la defaŭltan tekstkoloron** uzas la defaŭltan koloron de la interfaco anstataŭ propran tekstkoloron.
6. La elekteblo **Ĉiam videbla en la persona programo** montras la koncernajn programerojn ankaŭ sen stelo.
7. Konservu la ŝanĝojn.

Ekzemple, kategorio `Prelego` kun prefikso `P:` kongruas kun la titolo `P: Enkonduko`. La kategorinomo mem ne influas la kongruadon.

La uskleco ne gravas. La plej longa kongrua prefikso havas prioritaton. Se pluraj kategorioj havas la saman kongruan prefikson, validas la unua en la listo. La ordo estas ŝanĝebla per la sagobutonoj. Kategorioj estas forigeblaj sen forigi eventojn el la ekstera kalendaro.

En la aparta sekcio **Tuttagaj eventoj** elektu la ĝeneralajn kolorojn por tuttagaj eventoj, aparte por la hela kaj malhela reĝimoj.

La kategoriaro estas konservata en `kategorioj.json`.

## Bildsimbolo

En la langeto **Bildsimbolo** videblas la nunaj bildsimboloj kaj la antaŭrigardo de nova bildo.

- Alŝutu kvadratan PNG-bildon kun 512 ĝis 2048 rastrumeroj ĉiuflanke kaj maksimume 2 MB.
- Kontrolu la antaŭrigardon kaj konservu. La bezonataj PNG-grandecoj (120, 180, 192 kaj 512 rastrumeroj), la plurgranda ICO kaj SVG-prezento estas liverataj aŭtomate. La SVG-prezento enhavas rastruman bildon, ne aŭtomate vektorigitajn konturojn.
- Per **Restarigi originalon** vi povas reuzi la liveritajn bildsimbolojn.

La funkcio por alŝuti kaj generi bildsimbolojn bezonas PHP GD. La propraj bildsimboloj estas konservataj en la privata dosierujo; la publika interfaco ricevas ilin per `favicon.php`. Retumiloj povas provizore montri malnovan kaŝmemorigitan bildsimbolon.

## Samtempaj seancoj

- Pluraj uzantoj povas samtempe ensaluti kaj administri la programon.
- La sama uzanto povas ensaluti per pluraj aparatoj aŭ retumiloj.
- Elsaluto en unu retumilo ne nuligas la sendependajn seancojn en aliaj retumiloj aŭ aparatoj.
- Ŝanĝo de pasvorto aŭ forigo de uzanto nuligas ĉiujn antaŭajn seancojn de tiu uzanto.
- La memorkuketo validas 180 tagojn, kaj ĝia valideco estas renovigata dum aktiva uzado de la administrado.

## Samtempa redaktado

La sistemo uzas skribseruron kaj kontrolon de la revizio de la agordoj por protekti jam konservitajn ŝanĝojn kontraŭ neintenca superskribado.

Se alia administranto konservas ŝanĝojn en la sama sekcio dum vi redaktas, la sistemo detektas la konflikton kaj malebligas konservadon de la malaktualaj datumoj. Kontrolu la aktualajn valorojn kaj refaru viajn ŝanĝojn.

Tiu protekto validas por la ĝeneralaj agordoj, la kategorioj kaj la bildsimbolo.

## Solvi problemojn

- Se la administrado ne disponeblas, kontaktu la instalanton por kontroli la privatan dosierujon kaj permesojn.
- Post malĝusta ensaluto, atendu la indikitan tempon antaŭ nova provo.
- Se agordoj ne konserveblas, kontrolu la indikatajn kampojn. Se la problemo restas, kontaktu la instalanton.
- Se la programo ne montras eventojn, kontrolu la publikan ICS-adreson, la datintervalon kaj la horzonon. La servilo devas povi elŝuti la kalendaron.
