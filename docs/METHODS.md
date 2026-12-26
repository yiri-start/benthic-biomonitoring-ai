# Methods and sources

## Indices

| Index | Calculation | When it is withheld |
|---|---|---|
| Family Biotic Index (FBI) | Σ(n × t) / Σn over individuals whose taxon has a tolerance value t | Fewer than 80% of individuals have a value |
| %EPT | Ephemeroptera + Plecoptera + Trichoptera individuals / all individuals × 100 | Never |
| EPT family richness | Number of EPT families | Any EPT were identified only to order |
| Shannon H′ | −Σ p ln p, over the taxa as identified | Never |
| Pielou evenness J′ | H′ / ln S | Only one taxon |

The Shannon, evenness, %EPT and biotic index formulas agree with the CABIN metric reference guide [1].

FBI bands (Hilsenhoff 1988 [2]), applied after rounding to two decimals: excellent to 3.75, very good to 4.25, good to 5.00, fair to 5.75, fairly poor to 6.50, poor to 7.25, very poor above that. The same bands appear in Environment Canada's CABIN manual [3] and in McGauley et al. [4].

## Tolerance values

The table is in [`js/taxa.js`](../js/taxa.js), and the page shows the source of each value.

- **Main source:** Table 2 of Mandaville (2002) [5], which compiles Hilsenhoff (1988), Plafkin et al. (1989), Bode et al. (1996) and Hauer & Lamberti (1996). That table gives one source line for all values, so a value cannot be traced to a single one of the four.
- **Group values:** a few families missing from that table carry the value it prints for the group they belong to, such as Naididae using the Oligochaeta value. Each is labelled.
- **US EPA RBP Appendix B [6]:** Tubificidae, Enchytraeidae, Planorbidae, Hirudinea, Erpobdellidae and Glossiphoniidae. That appendix lists values from several US regions, and they do not always agree.
- **No value:** recognised families without a value in these sources count toward richness and %EPT, but not toward the FBI.

Hilsenhoff built the index for arthropods. Worms, snails, clams and leeches were added in later versions, so scores from samples rich in them are not strictly comparable with his original index.

## Order-level identifications

An order such as Ephemeroptera covers families with tolerance values from 1 to 7. McGauley, Tregunno & Jones (2018) [4] compared the standard FBI with a version using averaged values for coarse groups, in thousands of Ontario stream samples. The two were not equivalent, and water quality was misclassified in 12 to 80% of cases. They advise keeping to the family-level index.

This tool follows that advice: an order-level name never receives a tolerance value. Their data rule, keeping a sample only when at least 80% of its individuals have a value, is the threshold used here. Oligochaeta, Turbellaria, Decapoda, Acariformes and Hirudinea are scored at group level because the source tables print them that way.

## Sample size

The tool warns below 100 individuals, the sample target in the Ontario Benthos Biomonitoring Network (OBBN) protocol [7]. It still reports the indices.

## Midges

Table 2 of Mandaville gives 8 for blood-red Chironomini and 6 for other midges. An unsplit Chironomidae count uses 6. When scoring all of them as 8 would change the band, the page says so.

## What the tool does not do

- The FBI responds to organic pollution. It is not a test for sediment, metals, road salt or altered flow.
- OBBN and CABIN judge a test site against reference sites (the reference condition approach). This version does not do that comparison. It is the next planned step.
- The tolerance values come from Wisconsin and the northeastern United States and have not been calibrated for Ontario.

## References

1. Environment and Climate Change Canada. [Benthic macroinvertebrate metric reference guide (CABIN)](https://www.canada.ca/en/environment-climate-change/services/canadian-aquatic-biomonitoring-network/resources/benthic-macroinvertebrate-metric-reference-guide.html).
2. Hilsenhoff, W.L. (1988). Rapid field assessment of organic pollution with a family-level biotic index. *Journal of the North American Benthological Society* 7(1): 65–68.
3. Reynoldson, T.B., Logan, C., Pascoe, T., Thompson, S.P. [CABIN invertebrate biomonitoring field and laboratory manual](https://www.nemi.gov/methods/method_pdf/9511). Environment Canada. Table 5.
4. McGauley, E., Tregunno, B., Jones, F.C. (2018). Coarse taxonomy (tolerance-value averaging) biases Hilsenhoff's family-level biotic index. *Environmental Monitoring and Assessment* 190: 446. [doi:10.1007/s10661-018-6817-x](https://doi.org/10.1007/s10661-018-6817-x)
5. Mandaville, S.M. (2002). [Benthic macroinvertebrates in freshwaters: taxa tolerance values, metrics, and protocols](https://lakes.chebucto.org/H-1/tolerance.pdf). Soil & Water Conservation Society of Metro Halifax.
6. Barbour, M.T., Gerritsen, J., Snyder, B.D., Stribling, J.B. (1999). *Rapid bioassessment protocols for use in streams and wadeable rivers*, 2nd ed. US EPA 841-B-99-002. [Appendix B](https://dep.wv.gov/WWE/getinvolved/sos/Documents/Manual/RBP-AppendixB.pdf).
7. Jones, C., Somers, K.M., Craig, B., Reynoldson, T.B. (2007). *Ontario Benthos Biomonitoring Network: protocol manual*. Ontario Ministry of the Environment. The 100-animal target was checked in an OBBN [introductory presentation](https://www.muskokawatershed.org/wp-content/uploads/2011/12/IntroBenthic-CJonesSSinclair1.pdf), not in the manual itself.

References 2 and 7 were not read in full for this version; their bands and sample target were taken from references 3, 4 and the linked presentation.
