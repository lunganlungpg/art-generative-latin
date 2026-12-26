# Methods

## 1. Orthogonal Latin squares

A Latin square of order $n$ is an $n \times n$ array in which each row and each column contains every symbol $0, \dots, n-1$ once. Squares $L$ and $M$ are orthogonal if the $n^2$ pairs $(L_{ij}, M_{ij})$ are all different, so every pair of symbols occurs exactly once. At most $n - 1$ squares can be mutually orthogonal: rename the symbols so that every first row is $0, 1, \dots$; the entries at $(1, 0)$ must then differ between the squares and cannot be 0.

**Prime powers.** In the finite field $GF(q)$, $q = p^k$, take for each $a \ne 0$

$$L_a(i, j) = a i + j .$$

*Latin:* $j \mapsto ai + j$ and $i \mapsto ai + j$ are bijections. *Orthogonal:* for $a \ne b$ the equations $ai + j = s$, $bi + j = t$ have the single solution $i = (s - t)/(a - b)$. This gives $q - 1$ squares, the maximum.

The field is built from polynomials over $\mathbb Z_p$ modulo a monic polynomial of degree $k$. The program takes the first one for which every non-zero element has an inverse, which is equivalent to being irreducible.

**Other orders.** If $m$ and $n$ have $r$ orthogonal squares each, then $L_{(i,i'),(j,j')} = (A_{ij}, B_{i'j'})$ gives $r$ squares of order $mn$ (MacNeish). For $12 = 4 \cdot 3$ this yields 2. More are known for order 12, but not built in.

**Order 10.** MacNeish's product gives only one square for $10 = 2 \cdot 5$. Following Parker, use the points $\mathbb Z_7 \cup \lbrace \infty_1, \infty_2, \infty_3 \rbrace$. We search a $4 \times 13$ table with entries in $\mathbb Z_7$ and 12 blanks, one in each of 12 columns, three in each row, such that for any two rows the differences over the columns without a blank in them are $0, 1, \dots, 6$, each once. Adding $g = 0, \dots, 6$ to all entries, with the $k$-th blank of a row standing for $\infty_k$, gives 91 rows (row, column, first symbol, second symbol). Nine more come from a pair of order 3 on the three extra points. The search takes a few milliseconds.

**Order 6.** Permuting rows, columns and symbols of the first square, and relabelling, turns any orthogonal pair into one whose first square is *reduced* (first row and column in order). $L$ has an orthogonal partner exactly if its cells can be divided into $n$ transversals, sets of $n$ cells with all rows, all columns and all symbols: the cells where the partner shows a given symbol. The program goes through all 9408 reduced squares of order 6, lists their transversals and looks for six that do not overlap. There are none. This repeats Tarry's proof of 1900.

## 2. Hadamard matrices

$H$ with entries $\pm 1$ and $H H^\top = n I$. Built by Sylvester's doubling, and by Paley's constructions from the squares of $GF(q)$: order $q + 1$ for $q \equiv 3$ and $2(q+1)$ for $q \equiv 1 \pmod 4$. Together they reach all orders up to 52 that are divisible by 4. In the weaving, column $j$ passes over row $i$ if $H_{ij} = 1$. Two rows or two columns agree in exactly half of the crossings.

## 3. Steiner triple systems

$v$ points and $v(v-1)/6$ triples such that every pair of points is in exactly one triple. They exist exactly for $v \equiv 1, 3 \pmod 6$. Built by Bose's construction for $6t + 3$ and Skolem's for $6t + 1$. In the window each triple is a curved triangle, coloured by the three distances between its points around the circle.

## 4. The certificate

Every SVG contains its numbers as JSON in the `<metadata>` element. `verify` reads them from the text of the file and checks: each layer is a Latin square, and for each pair of layers all $n^2$ combinations occur once (or $HH^\top = nI$, or each pair in one triple). A test also compares colours, shapes and turns of the drawing with the numbers, so the certificate speaks about the picture that you see. If somebody edits the drawing but not the metadata, `verify` does not notice.

## 5. Colours

Colours are chosen in OKLCH: hues spread evenly over the range of the palette, lightness in two or three steps, chroma lowered until the colour can be displayed. The distance of two colours is their Euclidean distance in OKLab times 100.
