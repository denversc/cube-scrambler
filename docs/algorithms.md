# 2-Look OLL & PLL Algorithms

Reference for the 2-look OLL and 2-look PLL algorithms documented in [algorithms.html](../src/browser/algorithms.html).

Legend for top-down ASCII diagrams:

- `Y` = yellow sticker facing up (on the top face) or on the side edge/corner bar shown
- `.` = non-yellow sticker (or don't-care corner in 2-Look OLL Step 1)
- Brackets around the 3×3 grid represent the top face; characters outside represent the visible yellow stickers on the Back (top), Front (bottom), Left, and Right edges.

---

## 2-Look OLL

Orient the yellow cross first, then orient the remaining corners.

### Step 1: Edges

| Case    | Sticker Configuration                                                       | Algorithm                       |
| ------- | --------------------------------------------------------------------------- | ------------------------------- |
| Dot     | `. Y .`<br>`. [ . . . ] .`<br>`Y [ . Y . ] Y`<br>`. [ . . . ] .`<br>`. Y .` | `F R U R' U' F' f R U R' U' f'` |
| I-Shape | `. Y .`<br>`. [ . . . ] .`<br>`. [ Y Y Y ] .`<br>`. [ . . . ] .`<br>`. Y .` | `F R U R' U' F'`                |
| L-Shape | `. Y .`<br>`. [ . . . ] .`<br>`Y [ . Y Y ] .`<br>`. [ . Y . ] .`<br>`. . .` | `f R U R' U' f'`                |

### Step 2: Corners

| Case     | Sticker Configuration                                                       | Algorithm                    |
| -------- | --------------------------------------------------------------------------- | ---------------------------- |
| Sune     | `Y . .`<br>`. [ . Y . ] Y`<br>`. [ Y Y Y ] .`<br>`. [ Y Y . ] .`<br>`. . Y` | `R U R' U R U2 R'`           |
| Antisune | `. . .`<br>`Y [ . Y Y ] .`<br>`. [ Y Y Y ] .`<br>`. [ . Y . ] Y`<br>`Y . .` | `R U2 R' U' R U' R'`         |
| H        | `. . .`<br>`Y [ . Y . ] Y`<br>`. [ Y Y Y ] .`<br>`Y [ . Y . ] Y`<br>`. . .` | `R U R' U R U' R' U R U2 R'` |
| Pi       | `. . Y`<br>`Y [ . Y . ] .`<br>`. [ Y Y Y ] .`<br>`Y [ . Y . ] .`<br>`. . Y` | `R U2 R2 U' R2 U' R2 U2 R`   |
| L        | `. . .`<br>`. [ Y Y . ] Y`<br>`. [ Y Y Y ] .`<br>`. [ . Y Y ] .`<br>`Y . .` | `F R' F' r U R U' r'`        |
| T        | `Y . .`<br>`. [ . Y Y ] .`<br>`. [ Y Y Y ] .`<br>`. [ . Y Y ] .`<br>`Y . .` | `r U R' U' r' F R F'`        |
| U        | `. . .`<br>`. [ Y Y Y ] .`<br>`. [ Y Y Y ] .`<br>`. [ . Y . ] .`<br>`Y . Y` | `R2 D R' U2 R D' R' U2 R'`   |

---

## 2-Look PLL

Permute the corners first (look for matching headlights), then permute the edges.

### Step 1: Corners

| Case   | Piece Movement                                                                                | Algorithm                                    |
| ------ | --------------------------------------------------------------------------------------------- | -------------------------------------------- |
| T Perm | Headlights on **Left**; swaps **Back-Right ↔ Front-Right** corners and **Left ↔ Right** edges | `R U R' U' R' F R2 U' R' U' R U R' F'`       |
| Y Perm | No headlights; swaps **Back-Left ↔ Front-Right** corners and **Left ↔ Back** edges            | `F R U' R' U' R U R' F' R U R' U' R' F R F'` |

### Step 2: Edges

| Case    | Piece Movement                                                        | Algorithm                 |
| ------- | --------------------------------------------------------------------- | ------------------------- |
| Ua Perm | Solved bar on **Back**; 3-edge cycle **Left → Right → Front → Left**  | `M2 U M U2 M' U M2`       |
| Ub Perm | Solved bar on **Back**; 3-edge cycle **Right → Left → Front → Right** | `M2 U' M U2 M' U' M2`     |
| H Perm  | Opposite edge swaps: **Front ↔ Back** and **Left ↔ Right**            | `M2 U M2 U2 M2 U M2`      |
| Z Perm  | Adjacent edge swaps: **Left ↔ Back** and **Front ↔ Right**            | `M' U M2 U M2 U M' U2 M2` |

---

Algorithms adapted from [J Perm (2-Look OLL)](https://jperm.net/algs/2lookoll) and [J Perm (2-Look PLL)](https://jperm.net/algs/2look/pll).
