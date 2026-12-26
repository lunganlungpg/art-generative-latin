![art-generative-latin](assets/banner.svg)

[![tests](https://github.com/lunganlungpg/art-generative-latin/actions/workflows/tests.yml/badge.svg)](https://github.com/lunganlungpg/art-generative-latin/actions/workflows/tests.yml)

Quilts, weavings and window patterns made from the mathematics of experimental design. In a quilt from orthogonal Latin squares every colour meets every shape exactly once, every shape every turn, and nothing repeats in a row or column. Each picture is a clean SVG for print, pen plotter or laser cutter, and carries the numbers that prove it.

**[Make your own in the browser](https://lunganlungpg.github.io/art-generative-latin/)** · [Maths](docs/methods.md)

![A quilt of order 7, one of order 10, a weaving and a window](assets/gallery.svg)

Order 7 with four layers; order 10, which Euler thought impossible; a weaving from a Hadamard matrix; a window in which any two of 13 points share exactly one triangle. All files are in [assets](assets).

## Quick start

No dependencies. Node 20 or later, or a browser.

```bash
git clone https://github.com/lunganlungpg/art-generative-latin
cd art-generative-latin
npm install && npm test
node examples/run.js      # rebuilds results/ and assets/, a few seconds
```

```js
import * as latin from "./src/index.js";
import { writeFileSync } from "node:fs";

const squares = latin.shuffleSquares(latin.squares(7), 42).slice(0, 4); // colour, shape, turn, ground
const svg = latin.quilt(squares, { palette: "lagoon" }); // or style: "plotter"
writeFileSync("quilt.svg", svg);
console.log(latin.verify(svg).text);
```

## What came out

| Order | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| Orthogonal squares built | 2 | 3 | 4 | – | 6 | 7 | 8 | 2 | 10 | 2 | 12 |
| Upper limit | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |

- **More than primes.** The first plan was for the orders 3, 5, 7 and 11. With finite fields 4, 8 and 9 work too, products give 12 and 15, and a small search gives 10.
- **Order 6 is impossible, and you can check it.** The program tries all 9408 reduced squares in 0.2 seconds. 2100 of them have not even one transversal, and none has a partner. By hand this took Gaston Tarry until 1900.
- **You will not find these by luck.** Two random Latin squares of order 5 are orthogonal in about 2 of 10 000 cases ([numbers](results/luck.csv)).
- **The proof is about numbers, not about eyes.** With 11 or 13 colours some are hard to tell apart in the palettes with a narrow range of hues: the closest pair in "clay" has a distance of 6.5 or 5.0, where 10 is comfortable ([all palettes](results/colours.csv)). Up to 9 colours it is about 9 or more. For order 10 and 11 take "meadow" or "night". With 13 colours every palette has a close pair.
- **Real quilts:** cut the shapes from one template each. In order 7 you need 7 colours × 7 shapes, one patch of each.

```mermaid
flowchart LR
  F[Finite field] --> L[Orthogonal Latin squares] --> Q[Quilt]
  F --> H[Hadamard matrix] --> W[Weaving]
  S[Bose, Skolem] --> T[Triple system] --> R[Window]
  Q & W & R --> C[SVG with certificate] --> V[verify]
```

## Limits

- At most 13 shapes, so quilts go up to order 13. The squares themselves can be larger.
- For order 12 five orthogonal squares are known. Only two are built here.
- `verify` checks the numbers inside the file. It cannot see whether somebody repainted a tile.

## References

- Bose, R. C., Shrikhande, S. S. and Parker, E. T. (1960). Further results on the construction of mutually orthogonal Latin squares and the falsity of Euler's conjecture. *Canadian Journal of Mathematics* 12, 189–203.
- Colbourn, C. J. and Dinitz, J. H. (eds.) (2007). *Handbook of Combinatorial Designs*, 2nd ed. Chapman and Hall/CRC.
- Euler, L. (1782). Recherches sur une nouvelle espèce de quarrés magiques. *Verhandelingen uitgegeven door het Zeeuwsch Genootschap der Wetenschappen te Vlissingen* 9, 85–239.
- Paley, R. E. A. C. (1933). On orthogonal matrices. *Journal of Mathematics and Physics* 12, 311–320.
- Tarry, G. (1900). Le problème des 36 officiers. *Comptes rendus de l'Association française pour l'avancement des sciences* 1, 122–123.

MIT licence. To cite, see [CITATION.cff](CITATION.cff).
