# Dok - Dokumentoj

[Dokumentolisto](https://dok.retejo.org/) · [Retejo](https://retejo.org/)

Dok estas kolekto de dokumentoj publikigitaj per **Publikigilo**. Unu instalaĵo servas ĉiujn tekstojn. Por publikigi novan dokumenton, sufiĉas alŝuti Markdown-dosieron al `dokumentoj/`. La listo aŭtomate ĝisdatiĝas ĉe la sekva paĝŝargo.


## Kiel publikigi dokumenton

1. Elektu nomon por via Markdown-dosiero kaj metu ĝin en `dokumentoj/`, ekzemple `dokumentoj/programo.md`.
2. Malfermu [dok.retejo.org/programo](https://dok.retejo.org/programo) kaj kontrolu la rezulton.

Por ĝisdatigi dokumenton ne ŝanĝante ĝian retadreson, anstataŭigu la dosieron per nova versio samnoma. Evitu nomojn de jam ekzistantaj dosierujoj, ekzemple `favicon`, `dokumentoj` kaj `publikigilo`.

| Dosiero | Retadreso | Nomo en la listo |
|---|---|---|
| `programo.md` | `/programo` | Programo |
| `la-lasta-nokto.md` | `/la-lasta-nokto` | La lasta nokto |

La indekso formas la nomojn laŭ la dosiernomoj, anstataŭigas streketojn kaj substrekojn per spacoj kaj ordigas la liston laŭ la montrataj nomoj.

La ligiloj en la listo malfermas la dokumentojn en nova langeto. Legantoj povas elekti inter hela kaj malhela reĝimo kaj elŝuti la originalan Markdown-dosieron.


## Kiel ellasi dokumenton el la listo

En `config.json`, aldonu la dosiernomon sen `.md` al `nelistigitaj`. Konservu la precizan uzon de majuskloj kaj minuskloj.

Ekzemple, por ellasi nur `programo.md` el la listo, uzu la jenan agordon.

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

La indekso kaj dokumentoj sen propraj bildsimboloj uzas la dosierojn en `favicon/default/`. Por doni al `nova.md` propran bildsimbolon, kreu la dosierujon `favicon/nova/` kaj enmetu la deziratajn dosierojn sub la samaj nomoj kiel en `default/`.

- `favicon.svg`
- `favicon.ico`
- `android-chrome-192.png`
- `android-chrome-512.png`
- `apple-touch-icon-120.png`
- `apple-touch-icon-180.png`

Publikigilo kontrolas ĉiun dosieron aparte. Se unu el ili mankas, ĝi uzas la respondan dosieron el `favicon/default/`.


## Instalo kaj funkciado

La retejo uzas PHP kaj retservilon, kiu subtenas la regulojn de `.htaccess`. Ĝi ne bezonas datumbazon. Agordu la dosierujon `dok/` kiel la radikan dosierujon de la retejo, ĉar la adresoj de la rimedoj komenciĝas per `/`.

- `index.php` generas la dokumentoliston.
- `.htaccess` direktas petojn kiel `/nova` al `publikigilo/index.php?dokumento=nova` kaj blokas rektan retaliron al `config.json`.
- `publikigilo/index.php` elektas la Markdown-dosieron kaj la bildsimbolojn.
- `publikigilo/js/md-konvertilo.js` ŝargas la tekston kaj konvertas ĝin al HTML en la retumilo per Showdown.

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

https://github.com/vilhelmobandito/retejo/tree/main/dok
