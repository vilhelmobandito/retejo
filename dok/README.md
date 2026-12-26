# Publikigilo kaj Dok

[Dokumentolisto](https://dok.retejo.org/) · [Retejo](https://retejo.org/)

Dok estas kolekto de dokumentoj publikigitaj per **Publikigilo**. Unu instalaĵo servas ĉiujn tekstojn. Por publikigi novan dokumenton, sufiĉas alŝuti Markdown-dosieron aŭ dosierujon kun la dokumento kaj ĝiaj rimedoj al `dokumentoj/`. La listo aŭtomate ĝisdatiĝas ĉe la sekva paĝŝargo.

## Kio estas Publikigilo?

**Publikigilo** estas libera retaplikaĵo, kiu ebligas publikigi
Markdown-dokumentojn kiel retpaĝojn sen neceso mane verki HTML-kodon
aŭ antaŭe konverti la dokumentojn al HTML.

Kiam leganto malfermas dokumenton, Publikigilo ŝargas la originalan
Markdown-dosieron kaj aŭtomate konvertas ĝian enhavon al HTML en la
retumilo per la biblioteko Showdown.js.

Por ĝisdatigi publikigitan dokumenton, sufiĉas modifi aŭ anstataŭigi
la originalan Markdown-dosieron. Ne necesas regeneri la retpaĝon.

Unu instalaĵo de Publikigilo povas servi multajn dokumentojn sen
datumbazo kaj sen aparta instalaĵo por ĉiu dokumento.


### Ĉefaj funkcioj

- **Aŭtomata konvertado:** dinamika konvertado de Markdown al HTML
  ĉe ĉiu paĝŝargo.
- **Unueca aspekto:** komuna stilfolio por ĉiuj publikigitaj
  dokumentoj.
- **Hela kaj malhela reĝimoj:** elekto de la preferata kolortemo
  kaj konservado de la elekto en la retumilo.
- **Elŝutado de la originalo:** ebleco elŝuti la originalan
  Markdown-dosieron.
- **Relativaj vojoj:** aŭtomata adaptado de relativaj adresoj de
  bildoj, ligiloj kaj aliaj rimedoj.
- **Propraj bildsimboloj:** ebleco atribui al ĉiu dokumento
  proprajn bildsimbolojn.
- **Simplaj retadresoj:** aliro al dokumentoj sen videblaj
  dosierfinaĵoj aŭ URL-parametroj.
- **Komuna instalaĵo:** administrado de pluraj dokumentoj per
  unu sola instalaĵo.


## Kio estas Dok?

**Dok** estas kolekto de dokumentoj publikigitaj per Publikigilo.

La ĉefpaĝo aŭtomate generas alfabetan liston de la disponeblaj
dokumentoj kaj montras apud ĉiu titolo ĝian propran bildsimbolon
aŭ, se ĝi mankas, la defaŭltan bildsimbolon de Dok.

Eblas ellasi elektitajn dokumentojn el la listo sen malebligi
rektan aliron al ili.

La dokumentolisto havas propran stilfolion, sendependan de tiu
de Publikigilo, tiel ke la aspekto de la ĉefpaĝo kaj tiu de la
publikigitaj dokumentoj povas esti modifataj sendepende.

## Kiel publikigi dokumenton

1. Metu la Markdown-dosieron rekte en `dokumentoj/` aŭ en propran dosierujon, ekzemple `dokumentoj/programo/programo.md`.
2. Malfermu [dok.retejo.org/programo](https://dok.retejo.org/programo) kaj kontrolu la rezulton.

Por memstara dosiero, la publika nomo estas la dosiernomo sen `.md`. Por dokumento en propra dosierujo, la publika nomo estas la nomo de tiu dosierujo.

| Dosiero en `dokumentoj/` | Retadreso | Nomo en la listo |
|---|---|---|
| `programo/programo.md` | `/programo` | Programo |
| `la-lasta-nokto.md` | `/la-lasta-nokto` | La lasta nokto |
| `nova/Mia dokumento.md` | `/nova` | Nova |

Por ĝisdatigi memstaran dokumenton ne ŝanĝante ĝian retadreson, anstataŭigu la dosieron per nova versio samnoma. En propra dosierujo la Markdown-dosiero povas havi ajnan nomon. Ekzemple, se vi renomas `programo.md` al `instrukcioj.md` ene de `dokumentoj/programo/`, la retadreso restas `/programo`.

Evitu publikajn nomojn de jam ekzistantaj dosierujoj en la radiko de Dok, ekzemple `favicon`, `dokumentoj` kaj `publikigilo`.

Por montri la publikajn nomojn, la indekso anstataŭigas streketojn kaj substrekojn per spacoj kaj ordigas la liston laŭ la montrataj nomoj.

La ligiloj en la listo malfermas la dokumentojn en nova langeto. Legantoj povas elekti inter hela kaj malhela reĝimo kaj elŝuti la originalan Markdown-dosieron.


### Kiam Publikigilo preterlasas dokumenton

- La propra dosierujo de dokumento devas enhavi precize unu Markdown-dosieron. Se ĝi enhavas neniun aŭ plurajn, Publikigilo preterlasas la dosierujon. Markdown-dosieroj en pli profundaj subdosierujoj ne kalkuliĝas.
- Se ekzistas kaj `dokumentoj/programo.md` kaj `dokumentoj/programo/`, Publikigilo preterlasas ambaŭ.

En tiuj okazoj la dokumento ne aperas en la listo kaj la publika retadreso redonas eraron `404`. La originalaj dosieroj tamen povas resti rekte alireblaj.


## Bildoj kaj ligiloj

Metu la bildojn kaj aliajn dosierojn apud la Markdown-dosieron aŭ en subdosierujojn laŭ via elekto. Jen ekzemplo por Programo.

```text
dokumentoj/
└── programo/
    ├── programo.md
    ├── images/
    │   └── 01.png
    ├── dosieroj/
    │   └── formularo.pdf
    └── favicon/
        └── favicon.svg
```

En `programo.md`, indiku la relativajn vojojn ekde la dosierujo de la Markdown-dosiero.

```markdown
![Falditaj kaj malfalditaj tagoj](images/01.png)

[Malfermi la unuan bildon](images/01.png)

[Elŝuti la formularon](dosieroj/formularo.pdf)
```

Publikigilo interpretas `images/01.png` kiel `/dokumentoj/programo/images/01.png`. Ligiloj al sekcioj de la sama paĝo (`#enkonduko`), adresoj komenciĝantaj per `/` kaj eksteraj retadresoj restas senŝanĝaj.

Por aldoni bildojn al memstara dokumento sen ŝanĝi ĝian retadreson, movu ekzemple `dokumentoj/programo.md` al `dokumentoj/programo/programo.md`. Ne lasu kopion en la antaŭa loko.


## Kiel ellasi dokumenton el la listo

En `config.json`, aldonu al `nelistigitaj` la dosiernomon sen `.md` aŭ la nomon de la dosierujo. Konservu la precizan uzon de majuskloj kaj minuskloj.

Ekzemple, por ellasi nur `programo` el la listo, uzu la jenan agordon.

```json
{
    "nelistigitaj": ["programo"]
}
```

Por listigi ĉiujn dokumentojn, uzu malplenan liston.

```json
{
    "nelistigitaj": []
}
```

Se mankas `config.json`, la indekso listigas ĉiujn validajn dokumentojn. Se la dosiero enhavas nevalidan JSON, la indekso montras erarmesaĝon.

**Nelistigita dokumento restas publika.** Ĉiu, kiu konas la retadreson, povas legi kaj elŝuti ĝin.


## Bildsimboloj

La indekso kaj dokumentoj sen propraj bildsimboloj uzas la dosierojn en `favicon/`. Por doni al la dokumento `nova` proprajn bildsimbolojn, kreu la dosierujon `dokumentoj/nova/favicon/` kaj enmetu la deziratajn dosierojn sub la samaj nomoj kiel en `favicon/`.

- `favicon.svg`
- `favicon.ico`
- `android-chrome-192.png`
- `android-chrome-512.png`
- `apple-touch-icon-120.png`
- `apple-touch-icon-180.png`

Publikigilo kontrolas ĉiun dosieron aparte. Se unu el ili mankas, ĝi uzas la respondan dosieron el `favicon/`.


## Instalo kaj funkciado

La retejo uzas PHP kaj retservilon, kiu subtenas la regulojn de `.htaccess`. Ĝi ne bezonas datumbazon. Agordu la dosierujon `dok/` kiel la radikan dosierujon de la retejo, ĉar la adresoj de la rimedoj komenciĝas per `/`.

- `index.php` generas la dokumentoliston.
- `.htaccess` direktas petojn kiel `/nova` al `publikigilo/index.php?dokumento=nova` kaj blokas rektan retaliron al `config.json`.
- `publikigilo/dokumentoj.php` enhavas la komunan funkcion `riceviDokumenton()`, per kiu la indekso kaj la legilo identigas la Markdown-dosieron kaj kontrolas, ĉu la publika nomo estas unusenca.
- `publikigilo/index.php` preparas la paĝon kaj elektas la bildsimbolojn.
- `publikigilo/js/md-konvertilo.js` ŝargas la tekston kaj konvertas ĝin al HTML en la retumilo per Showdown. Ĝi ankaŭ adaptas la relativajn adresojn de bildoj kaj ligiloj.

Publikigu nur kontrolitajn dosierojn. La konvertilo enmetas la generitan HTML-on rekte en la paĝon.


### Loka provo

El la radika dosierujo de la deponejo `retejo`, lanĉu la jenan komandon.

```bash
php -S localhost:8000 -t dok
```

Malfermu la [lokan indekson](http://localhost:8000/) aŭ [Nova per rekta PHP-adreso](http://localhost:8000/publikigilo/index.php?dokumento=nova).

La enkonstruita servilo de PHP ignoras `.htaccess`. Por provi la mallongajn retadresojn kaj la protekton de `config.json`, uzu servilon, kiu aplikas tiujn regulojn.


## Aŭtoro

Copyright © 2026 Vilhelmo Badino


## Aŭtorrajtoj kaj permesiloj

### Programaro

La originala programaro de ĉi tiu projekto estas publikigita laŭ la permesilo **GNU Affero General Public License, versio 3 aŭ ajna posta versio (AGPL-3.0-or-later)**.

Vidu la dosieron [LICENSE](LICENSE).


### Tekstoj kaj dokumentaro

La originalaj tekstoj kaj dokumentoj de la aŭtoro estas publikigitaj laŭ la permesilo **Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)**.

Vidu la dosieron [LICENSE-CC-BY-SA](LICENSE-CC-BY-SA).


### Materialoj de triaj aŭtoroj

Ĉi tiuj permesiloj ne aplikiĝas al eksteraj programbibliotekoj, bildoj, emblemoj aŭ aliaj materialoj de triaj aŭtoroj, nek al enhavo liverita de eksteraj fontoj, krom se eksplicite indikite alie. Tiuj materialoj restas submetitaj al siaj respektivaj permesiloj kaj aŭtorrajtoj.

Ĉi tiu projekto uzas [Showdown.js](https://github.com/showdownjs/showdown), liberan programbibliotekon por konverti Markdown al HTML, publikigitan laŭ la MIT-permesilo.

Vidu la dosieron [LICENSE-SHOWDOWN](LICENSE-SHOWDOWN).


### Amplekso de la permesiloj

Ĉi tiu permesila deklaro rilatas nur al ĉi tiu projekto. Apartaj subprojektoj kun propraj permesilaj deklaroj estas traktataj sendepende.


## Fontkodo

[https://github.com/vilhelmobandito/retejo/tree/main/dok](https://github.com/vilhelmobandito/retejo/tree/main/dok)
