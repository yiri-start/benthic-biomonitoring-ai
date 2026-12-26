# Benthic Biomonitoring Assistant

Turns a stream benthos count sheet into a Family Biotic Index (FBI), %EPT, EPT richness and Shannon diversity, with a map and a draft report in English or Chinese. It runs in the browser; count data is not uploaded.

**[Open the live demo](https://yiri-start.github.io/benthic-biomonitoring-ai/)** · [中文说明](#中文说明)

![Four demo stream samples compared by index](docs/images/compare.png)

## It holds back scores the data cannot support

Some count sheets go only to order. Giving an order an averaged tolerance value looks harmless, but in Ontario stream data it misclassified water quality in 12 to 80% of cases ([McGauley, Tregunno & Jones 2018](https://doi.org/10.1007/s10661-018-6817-x)). This tool still reports %EPT for such data, and does not report an FBI.

![An order-level sample: %EPT is shown, FBI is withheld with the reason](docs/images/order-level.png)

It also:

- names the source of every tolerance value
- warns when a sample has fewer than 100 animals
- lists names it does not recognise instead of dropping them
- says when an unsplit midge count could change the FBI band
- keeps two visits to one site as two samples

## Use it

Open the [live demo](https://yiri-start.github.io/benthic-biomonitoring-ai/), or download the repository and open `index.html`; there is nothing to install. The map background needs an internet connection.

Your CSV needs one row per taxon:

```csv
site,date,lat,lng,taxon,count
Site A,2026-06-14,43.85,-80.05,Baetidae,42
Site A,2026-06-14,43.85,-80.05,Chironomidae,18
```

`date`, `lat` and `lng` are optional. Two examples are included: [`sample-data.csv`](sample-data.csv) (family level) and [`examples/order-level.csv`](examples/order-level.csv). Both are invented, not field records.

## Methods

Formulas, sources and limits are in [docs/METHODS.md](docs/METHODS.md). In short: tolerance values come mainly from Mandaville (2002), which compiles Hilsenhoff (1988) and others; they have not been calibrated for Ontario; and the FBI responds to organic pollution only.

Fixed rules write the report text. No language model reads your data or writes the interpretation.

Run the tests with Node 22: `npm test`.

## Next

Comparison with reference sites, as OBBN and CABIN do, using the open [OBBN dataset](https://data.ontario.ca/dataset/ontario-benthos-biomonitoring-network).

Corrections from practitioners are welcome: please [open an issue](https://github.com/yiri-start/benthic-biomonitoring-ai/issues).

## License

[MIT](LICENSE). The map uses [Leaflet](https://leafletjs.com) (BSD 2-Clause, in `vendor/leaflet`) and © OpenStreetMap contributors.

## 中文说明

**[打开在线演示](https://yiri-start.github.io/benthic-biomonitoring-ai/)**，页面右上角可切换中文。

上传溪流底栖动物计数表，得到科级生物指数（FBI）、%EPT、EPT 科数和 Shannon 多样性，并生成地图和中英文报告草稿。全部在浏览器内运行，计数数据不会上传。

- 每个耐污值都注明出处，见 [docs/METHODS.md](docs/METHODS.md)。
- 只鉴定到目的数据不给 FBI 分数：安大略的研究表明，用平均耐污值会使 12% 到 80% 的水质等级判错。
- 样本少于 100 个个体、名称无法识别、摇蚊未细分而影响等级时，都会提示。
- 演示数据是编造的。耐污值尚未按安大略校准，FBI 只反映有机污染。
