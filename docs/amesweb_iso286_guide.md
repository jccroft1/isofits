# ISO 286 limits and fits calculator — complete calculation and implementation guide

**Subject:** [AmesWeb ISO Tolerance Calculator](https://amesweb.info/fits-tolerances/tolerance-calculator.aspx)  
**Reference:** ISO 286-1:2010 and ISO 286-2:2010, including their 2013 corrigenda.  
**Page reviewed:** 9 December 2026.  
**Purpose:** Learn to use the page, reproduce its engineering calculations by hand, interpret its diagrams and build an equivalent calculator.

> Scope: this is an independent engineering guide, not a copy of AmesWeb's source code or a complete reproduction of the ISO standards. The publicly accessible page describes a table-based calculator; its underlying JavaScript, complete dropdown contents, exact output-unit choices and private lookup dataset were not verified. All displayed calculation fields are covered below. The example implementation includes a useful, explicitly limited set of standard classes up to 500 mm; adding verified ISO data extends it to other valid classes. Numerical examples are independently calculated, not captured from a live run of AmesWeb.

## Contents

1. [What the calculator does](#1-what-the-calculator-does)
2. [How to use the page](#2-how-to-use-the-page)
3. [Symbols, notation and units](#3-symbols-notation-and-units)
4. [Tolerance grades and lookup tables](#4-tolerance-grades-and-lookup-tables)
5. [Calculating the tolerance zones](#5-calculating-the-tolerance-zones)
6. [All size and fit calculations](#6-all-size-and-fit-calculations)
7. [Worked examples](#7-worked-examples)
8. [Diagrams and their construction](#8-diagrams-and-their-construction)
9. [How to select a suitable fit](#9-how-to-select-a-suitable-fit)
10. [Rebuilding the calculator](#10-rebuilding-the-calculator)
11. [Spreadsheet method](#11-spreadsheet-method)
12. [Manufacturing, inspection and checks](#12-manufacturing-inspection-and-checks)
13. [Quick reference](#13-quick-reference)
14. [Sources](#14-sources)

## 1. What the calculator does

A shaft and its mating hole are nominally the same size, but manufacturing cannot produce every component at exactly that dimension. A tolerance specifies an acceptable interval of sizes. A fit describes the possible difference between the sizes of mating components.

For example, a 25 mm hole with class H7 is permitted to measure from 25.000 to 25.021 mm. A mating h6 shaft is permitted to measure from 24.987 to 25.000 mm. Any combination of these conforming dimensions has a diametral clearance of 0 to 0.034 mm.

The calculator obtains the standard tolerance widths and positions, finds the four extreme dimensions, evaluates their worst-case difference and displays the result graphically. The ISO system also applies to internal and external dimensions between opposite parallel surfaces, not just cylinders.

```text
       Internal feature (hole)          External feature (shaft)
       ┌──────────────────────┐          ┌──────────────────┐
       │                      │          │                  │
       │    ◄── diameter ──►  │          │ ◄── diameter ──► │
       │                      │          │                  │
       └──────────────────────┘          └──────────────────┘
                 D_actual                       d_actual

                 Diametral fit = D_actual − d_actual
```

A positive difference means free dimensional space; a negative difference means material overlap in the nominal rigid-body model (interference). Zero is line-to-line contact in that model.

## 2. How to use the page

Open the [calculator](https://amesweb.info/fits-tolerances/tolerance-calculator.aspx). Supply the common basic size in millimetres, then choose the output unit and the letter and grade for each component separately. For the designation `25 H7/g6` enter `25`, hole letter `H`, hole grade `7`, shaft letter `g`, shaft grade `6`. Use a decimal point for a noninteger size such as `9.85`.

The page has quick selections for H7/h6, H7/g6, H8/f7 and H7/k6. It also has example loaders at 25, 20 and 50 mm. Results update from the selected inputs. Read the hole and shaft output groups separately, then the fit range, fit classification and graphical tolerance intervals. Use the copy controls for the numerical results or the SVG graphic.

The following is a field-by-field explanation, with an independently calculated example.

| Field | Meaning | Example: 25 H7/g6 |
|---|---|---:|
| Nominal size | Shared basic dimension | 25 mm |
| Hole deviation | Hole position identifier | H |
| Hole IT grade | Hole tolerance width class | 7 |
| Shaft deviation | Shaft position identifier | g |
| Shaft IT grade | Shaft tolerance width class | 6 |
| Fit designation | Size and both tolerance classes | 25 H7/g6 |
| Fit type | Classification from worst-case differences | Clearance |
| Hole upper deviation | ES | +21 µm |
| Hole lower deviation | EI | 0 µm |
| Maximum hole size | D_max | 25.021 mm |
| Minimum hole size | D_min | 25.000 mm |
| Shaft upper deviation | es | −7 µm |
| Shaft lower deviation | ei | −20 µm |
| Maximum shaft size | d_max | 24.993 mm |
| Minimum shaft size | d_min | 24.980 mm |
| Maximum signed fit | C_max | +41 µm |
| Minimum signed fit | C_min | +7 µm |
| Fit diagram | Both intervals relative to nominal size | See section 8 |
| Fit range | Interval of all possible signed differences | [+7, +41] µm |

The output unit selector affects presentation, not the engineering calculation. Keep internal deviations in micrometres and nominal sizes in millimetres. Section 6 gives conversions, including optional inch presentation if implementing another calculator; this does not assert that AmesWeb offers inches.

## 3. Symbols, notation and units

| Symbol | Definition | Units used here |
|---|---|---|
| N | Common basic or nominal size | mm |
| ES | Upper hole deviation | µm |
| EI | Lower hole deviation | µm |
| es | Upper shaft deviation | µm |
| ei | Lower shaft deviation | µm |
| T_H | Hole tolerance width | µm |
| T_S | Shaft tolerance width | µm |
| D_max, D_min | Upper and lower hole size limits | mm |
| d_max, d_min | Upper and lower shaft size limits | mm |
| C_min, C_max | Minimum and maximum signed diametral clearance | µm unless noted |
| I_min, I_max | Positive magnitudes of interference | µm |
| W | Total possible fit variation | µm |
| IT | International tolerance grade | grade identifier; width is in µm |

A deviation is a signed offset from nominal size, while a tolerance width is always positive. `Upper` means numerically greater, not larger absolute magnitude. For example, −7 µm is an upper deviation relative to −20 µm.

```text
              25 H7 / g6
              │  ││   ││
              │  ││   │└── Shaft grade IT6
              │  ││   └─── Shaft position g
              │  │└─────── Hole grade IT7
              │  └──────── Hole position H
              └─────────── Common nominal dimension in mm
```

Uppercase identifiers apply to holes; lowercase identifiers apply to shafts. Preserve case in software. Double-letter positions such as JS/js and ZA/za are a single position identifier, not two separate choices. The ISO position alphabet is A, B, C, CD, D, E, EF, F, FG, G, H, J, JS, K, M, N, P, R, S, T, U, V, X, Y, Z, ZA, ZB, ZC (and lowercase equivalents). Availability depends on size, grade and feature type. ISO grade identifiers include IT01, IT0 and IT1 through IT18; IT01 and IT1 are distinct.

Conversions:

```text
1 mm = 1,000 µm
1 µm = 0.001 mm
1 inch = 25.4 mm = 25,400 µm (exact)
mm = µm / 1000
µm = mm × 1000
inches = mm / 25.4 = µm / 25400
```

For instance, 13 µm = 0.013 mm ≈ 0.000511811 inches. Do not confuse micrometres with millimetres or radius with diameter.

## 4. Tolerance grades and lookup tables

### 4.1 Select the nominal-size interval

ISO tables group dimensions in intervals rather than calculating a new tolerance for every possible decimal size. The lower bound is excluded and the upper bound is included: `(lower, upper]`.

```text
            18                        30                       50
             ○────────────────────────●
                                      ○────────────────────────●
                >18 and ≤30              >30 and ≤50

25 mm → first interval
30 mm → first interval
30.001 mm → second interval
50 mm → second interval, not the >50 to 80 interval
```

The fundamental-deviation tables can use narrower size steps than the IT-width table. Perform these lookups independently. For example, a 25 mm feature is in the >18–30 IT interval but may use >24–30 for a particular position in a deviation table.

### 4.2 Common standard tolerance widths (µm)

Selected numerical engineering reference values for common grades, based on ISO 286-1 Table 1; compare [S3, S5, S6]. Not a complete ISO class availability table. The executable example uses these values. A grade/position combination must be checked independently for validity.

| Nominal interval (mm) | IT5 | IT6 | IT7 | IT8 | IT9 | IT10 | IT11 |
|---|---:|---:|---:|---:|---:|---:|---:|
| >0–3 | 4 | 6 | 10 | 14 | 25 | 40 | 60 |
| >3–6 | 5 | 8 | 12 | 18 | 30 | 48 | 75 |
| >6–10 | 6 | 9 | 15 | 22 | 36 | 58 | 90 |
| >10–18 | 8 | 11 | 18 | 27 | 43 | 70 | 110 |
| >18–30 | 9 | 13 | 21 | 33 | 52 | 84 | 130 |
| >30–50 | 11 | 16 | 25 | 39 | 62 | 100 | 160 |
| >50–80 | 13 | 19 | 30 | 46 | 74 | 120 | 190 |
| >80–120 | 15 | 22 | 35 | 54 | 87 | 140 | 220 |
| >120–180 | 18 | 25 | 40 | 63 | 100 | 160 | 250 |
| >180–250 | 20 | 29 | 46 | 72 | 115 | 185 | 290 |
| >250–315 | 23 | 32 | 52 | 81 | 130 | 210 | 320 |
| >315–400 | 25 | 36 | 57 | 89 | 140 | 230 | 360 |
| >400–500 | 27 | 40 | 63 | 97 | 155 | 250 | 400 |

At 25 mm, IT6 is 13 µm, IT7 is 21 µm and IT8 is 33 µm. A smaller grade number generally means a tighter manufacturing tolerance for the same nominal dimension.

### 4.3 Historical tolerance factor equations — useful for understanding, not an exact lookup replacement

The historical ISO 286-1:1988 system used these empirical relationships [S7, S8]. For a nonzero lower size-step bound L and upper bound U:

$$ D_m = \sqrt{L U} $$

For sizes up to 500 mm, the tolerance factor is:

$$ i = 0.45\sqrt[3]{D_m} + 0.001D_m \quad [\mu m] $$

For the first interval up to 3 mm the historical convention uses the geometric mean of 1 and 3 mm, rather than multiplying by zero. For the interval above 500 mm up to 3150 mm, the historical factor is:

$$ I = 0.004D_m + 2.1 \quad [\mu m] $$

Approximate grade width for IT5–IT18 is the factor multiplied by the following number (historical relationships):

| Grade | Multiplier | Grade | Multiplier |
|---|---:|---|---:|
| IT5 | 7 | IT12 | 160 |
| IT6 | 10 | IT13 | 250 |
| IT7 | 16 | IT14 | 400 |
| IT8 | 25 | IT15 | 640 |
| IT9 | 40 | IT16 | 1000 |
| IT10 | 64 | IT17 | 1600 |
| IT11 | 100 | IT18 | 2500 |

Fine grades IT01–IT4 should be looked up directly. Some grade/size combinations are not defined. The current ISO table, rather than ordinary rounding of the historical formulas, controls the exact value.

Example: for 25 mm, the step is (18, 30].

```text
D_m = sqrt(18 × 30) = 23.237900 mm
i   = 0.45 × cbrt(23.237900) + 0.001 × 23.237900
    ≈ 1.307 µm
IT6 ≈ 10 × 1.307 = 13.07 µm → table: 13 µm
IT7 ≈ 16 × 1.307 = 20.91 µm → table: 21 µm
IT8 ≈ 25 × 1.307 = 32.68 µm → table: 33 µm
```

Counterexample: in the (6, 10] step, the historical IT7 equation gives approximately 14.37 µm, but the tabulated width is 15 µm. Do not write `round(16*i)` as an exact ISO calculator.

## 5. Calculating the tolerance zones

### 5.1 Generic method: direct lookup or fundamental deviation + width

The most reliable route is to read both signed limit deviations for the complete class and size from ISO 286-2. This also avoids special-case errors. Alternatively, get the IT width and the appropriate anchored endpoint from ISO 286-1, then derive the remaining endpoint.

For an interval `[lower, upper]` with width `T`:

```text
If the lower deviation F is provided: lower = F; upper = F + T
If the upper deviation F is provided: upper = F; lower = F − T
If symmetric about zero: lower = −T/2; upper = +T/2
```

The lookup record must tell the calculation which endpoint it supplies. A positive or negative sign alone is not sufficient to infer this for every class. J/j and some other grade-dependent cases require particular table entries.

```text
Hole, EI provided           Shaft, es provided

  ES ┌──────────┐             es ┌──────────┐
     │          │                │          │
 T_H │          │            T_S │          │
     │          │                │          │
  EI └──────────┘             ei └──────────┘
     ES = EI + T_H               ei = es − T_S
```

### 5.2 Hole basis: H

An H hole starts at the nominal dimension:

$$ EI = 0,\qquad ES = T_H $$

Consequently `D_min = N` and `D_max = N + T_H/1000`. Varying the shaft class produces different fits while keeping the hole position fixed.

### 5.3 Shaft basis: h

An h shaft ends at the nominal dimension:

$$ es = 0,\qquad ei = -T_S $$

Consequently `d_max = N` and `d_min = N − T_S/1000`. Varying the hole position produces the desired fit.

### 5.4 Symmetric positions JS and js

```text
ES = +T_H/2     EI = −T_H/2
es = +T_S/2     ei = −T_S/2
```

For 25 js6 the width is 13 µm, so the deviations are +6.5 and −6.5 µm. Preserve half micrometres; rounding the deviations to whole micrometres can change the width. For exact class availability and any table-specific rules, use the applicable ISO tables.

### 5.5 Selected shaft fundamental deviations (µm)

The following compact reference covers d, e, f, g (upper endpoints) and k6, m6, n6, p6 (lower endpoints). It is sufficient for the common examples in this guide, not every possible class. For k, grade-dependent exceptions mean a k6 entry must not be applied to every k grade. Sources: [S5, S6].

| Nominal interval (mm) | d: es | e: es | f: es | g: es | k6: ei | m6: ei | n6: ei | p6: ei |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| >0–3 | −20 | −14 | −6 | −2 | 0 | 2 | 4 | 6 |
| >3–6 | −30 | −20 | −10 | −4 | 1 | 4 | 8 | 12 |
| >6–10 | −40 | −25 | −13 | −5 | 1 | 6 | 10 | 15 |
| >10–18 | −50 | −32 | −16 | −6 | 1 | 7 | 12 | 18 |
| >18–30 | −65 | −40 | −20 | −7 | 2 | 8 | 15 | 22 |
| >30–50 | −80 | −50 | −25 | −9 | 2 | 9 | 17 | 26 |
| >50–80 | −100 | −60 | −30 | −10 | 2 | 11 | 20 | 32 |
| >80–120 | −120 | −72 | −36 | −12 | 3 | 13 | 23 | 37 |
| >120–180 | −145 | −85 | −43 | −14 | 3 | 15 | 27 | 43 |
| >180–250 | −170 | −100 | −50 | −15 | 4 | 17 | 31 | 50 |
| >250–315 | −190 | −110 | −56 | −17 | 4 | 20 | 34 | 56 |
| >315–400 | −210 | −125 | −62 | −18 | 4 | 21 | 37 | 62 |
| >400–500 | −230 | −135 | −68 | −20 | 5 | 23 | 40 | 68 |

For these D, E, F, G hole positions, the corresponding lower endpoint is the opposite sign of the shaft upper endpoint: `EI = −es_corresponding_position`. The hole width is still its own IT grade. Use only defined classes.

### 5.6 Why some hole positions need a correction

Do not obtain every hole class by simply negating its shaft counterpart. ISO 286-1 uses special grade-dependent corrections for some holes above 3 mm, including applicable K/M/N classes through IT8 and P through ZC through IT7. Read the notes and the actual correction columns in the standard, not just a general rule. Where a `+Δ` entry applies, the table gives an upper endpoint of the form:

$$ ES = -F_s + \Delta,\qquad EI = ES - T_H $$

Here `F_s` is the corresponding base deviation magnitude with its signed shaft value, and for the usual grade-pair correction `Δ = IT_n − IT_(n−1)`. Use the published correction value and class-specific restrictions. This is not a universal rule for all positions, sizes or grades.

Illustration at 20 K7 (ISO 286-1 worked method):

```text
IT7 = 21 µm; IT6 = 13 µm; Δ = 21 − 13 = 8 µm
Corresponding k base deviation = +2 µm
ES = −2 + 8 = +6 µm
EI = 6 − 21 = −15 µm
D_min = 20 − 15/1000 = 19.985 mm
D_max = 20 + 6/1000 = 20.006 mm
```

For an implementation supporting all positions, use direct upper/lower pairs from verified ISO 286-2 data, including narrower size intervals, dashes for undefined classes, special J/j rules and the 2013 corrections. Do not treat a missing table cell as zero.

### 5.7 Historical fundamental deviation equations

The original empirical model explains why shaft offsets become larger for larger sizes. Selected historical approximations (D_m in mm, result in µm):

| Position | Anchored endpoint | Approximate relation |
|---|---|---|
| d | es | −16 D_m^0.44 |
| e | es | −11 D_m^0.41 |
| f | es | −5.5 D_m^0.41 |
| g | es | −2.5 D_m^0.34 |
| h | es | 0 |
| k, IT4–IT7 | ei | +0.6 D_m^(1/3), with exceptions |
| m | ei | IT7 − IT6 |
| n | ei | +5 D_m^0.34 |

For g at 25 mm, `−2.5 × 23.2379^0.34 ≈ −7.29 µm`; the exact table entry is −7 µm. For f at 50 mm, use `D_m = sqrt(30 × 50)`, giving approximately −24.63 µm; the table entry is −25 µm.

Other letters have additional size-dependent expressions, offsets, grade rules and rounding conventions. They are not needed for the exact table-based algorithm; do not extrapolate them to undefined classes. Historical derivation reference: [S7, S8].

## 6. All size and fit calculations

### 6.1 Maximum and minimum sizes

When N is in mm and deviations are in µm:

$$ D_{max}=N+\frac{ES}{1000},\qquad D_{min}=N+\frac{EI}{1000} $$

$$ d_{max}=N+\frac{es}{1000},\qquad d_{min}=N+\frac{ei}{1000} $$

Tolerance widths:

$$ T_H=ES-EI=1000(D_{max}-D_{min}) $$

$$ T_S=es-ei=1000(d_{max}-d_{min}) $$

### 6.2 Worst-case clearance/interference

The largest hole paired with the smallest shaft produces the loosest fit. The smallest hole paired with the largest shaft produces the tightest fit.

In mm:

$$ C_{max,mm}=D_{max}-d_{min} $$

$$ C_{min,mm}=D_{min}-d_{max} $$

Because the basic size cancels, calculate the signed differences directly in µm:

$$ C_{max}=ES-ei $$

$$ C_{min}=EI-es $$

This is both simpler and less vulnerable to subtraction errors from rounded sizes.

```text
Tightest pairing                         Loosest pairing
smallest hole − largest shaft            largest hole − smallest shaft
   D_min     −    d_max                     D_max     −    d_min
      │              │                         │              │
      └──── C_min ───┘                         └──── C_max ───┘
```

### 6.3 Fit classification including exact-zero cases

| Condition | Classification | Meaning |
|---|---|---|
| C_min > 0 | Clearance | Every acceptable pair has positive clearance |
| C_min = 0, C_max > 0 | Clearance, line-to-line possible | No dimensional interference is possible |
| C_min < 0 < C_max | Transition | Either clearance or interference is possible |
| C_max = 0, C_min < 0 | Interference, line-to-line possible | No positive clearance is possible |
| C_max < 0 | Interference | Every acceptable pair has interference |
| C_min = C_max = 0 | Degenerate line-to-line case | Not a normal positive-width ISO fit |

This is the ISO nominal-model convention [S2, S3]. The AmesWeb prose uses simplified strict inequalities and does not fully state the boundary cases. For a faithful engineering implementation, use the disjoint sign tests above; the live page's exact labels were not verified. In particular, merely observing that the largest shaft exceeds the smallest hole does not establish a guaranteed interference fit.

### 6.4 Positive interference magnitudes

The signed fit convention is positive for clearance and negative for interference. For a fully interfering fit:

$$ I_{max}=-C_{min}=es-EI $$

$$ I_{min}=-C_{max}=ei-ES $$

For a transition fit, the largest possible interference is `max(0, −C_min)`; the largest possible positive clearance is `max(0, C_max)`. There is no guaranteed positive interference or clearance in a transition fit. If reporting signed values, label them as signed to avoid confusing maximum interference with the numerically largest signed value.

### 6.5 Total fit variation and midpoint (additional checks)

$$ W=C_{max}-C_{min}=T_H+T_S $$

Proof: `(ES − ei) − (EI − es) = (ES − EI) + (es − ei)`.

$$ C_{mid}=\frac{C_{min}+C_{max}}{2} $$

The midpoint is not a predicted mean unless a suitable manufacturing distribution is assumed. For a clearance fit of coaxial circular parts, radial clearance is one half of diametral clearance. For an interference fit the radial overlap magnitude is similarly half of the diametral interference, before deformation. The page calculates size differences, not actual contact pressure, assembly force or probabilities.

## 7. Worked examples

All sizes below are in mm and deviations in µm. The examples use standard table values, with the same worst-case arithmetic for every fit.

### 7.1 Page example: 25 H7/h6 — locational clearance

1. Size step: (18, 30]. IT7 = 21; IT6 = 13.
2. H7: EI = 0; ES = 0 + 21 = +21.
3. h6: es = 0; ei = 0 − 13 = −13.
4. Hole: min = 25 + 0/1000 = 25.000; max = 25 + 21/1000 = 25.021.
5. Shaft: min = 25 − 13/1000 = 24.987; max = 25 + 0/1000 = 25.000.
6. Minimum fit = 0 − 0 = 0 µm = 0.000 mm.
7. Maximum fit = 21 − (−13) = 34 µm = 0.034 mm.
8. Check: 34 − 0 = 21 + 13 = 34 µm. Clearance fit; line-to-line contact is possible.

```text
   µm       HOLE H7        SHAFT h6
  +21       ┌──────┐
            │      │
    0 ──────└──────┘───────┌──────┐──── nominal
                           │      │
  −13                      └──────┘

  Fit range:    0 ├──────────────────┤ +34 µm
```

### 7.2 Page example: 20 H7/g6 — sliding clearance

1. Size step: (18, 30]. IT7 = 21; IT6 = 13.
2. H7: EI = 0, ES = +21.
3. g6: es = −7; ei = −7 − 13 = −20.
4. Hole: min = 20.000; max = 20.021.
5. Shaft: min = 20 − 20/1000 = 19.980; max = 20 − 7/1000 = 19.993.
6. Minimum fit = 0 − (−7) = +7 µm = 0.007 mm.
7. Maximum fit = 21 − (−20) = +41 µm = 0.041 mm.
8. Check: 41 − 7 = 34 = 21 + 13. Guaranteed positive dimensional clearance.

```text
   µm       HOLE H7        SHAFT g6
  +21       ┌──────┐
            │      │
    0 ──────└──────┘────────────────── nominal
                           ↑ 7 µm minimum clearance
   −7                      ┌──────┐
                           │      │
  −20                      └──────┘

  Fit range:   +7 ├──────────────────┤ +41 µm
```

### 7.3 Page example: 50 H8/f7 — close running clearance

1. Size step: (30, 50], **not** (50, 80]. IT8 = 39; IT7 = 25.
2. H8: EI = 0, ES = +39.
3. f7: es = −25; ei = −25 − 25 = −50.
4. Hole: min = 50.000; max = 50.039.
5. Shaft: min = 50 − 50/1000 = 49.950; max = 50 − 25/1000 = 49.975.
6. Minimum fit = 0 − (−25) = +25 µm = 0.025 mm.
7. Maximum fit = 39 − (−50) = +89 µm = 0.089 mm.
8. Check: 89 − 25 = 64 = 39 + 25. Clearance fit.

```text
   µm       HOLE H8        SHAFT f7
  +39       ┌──────┐
            │      │
    0 ──────└──────┘────────────────── nominal

  −25                      ┌──────┐
                           │      │
  −50                      └──────┘

  Fit range:  +25 ├──────────────────┤ +89 µm
```

### 7.4 Quick selection: 25 H7/k6 — transition

1. Size step: (18, 30]. IT7 = 21; IT6 = 13.
2. H7: EI = 0, ES = +21.
3. k6: ei = +2; es = 2 + 13 = +15.
4. Hole: 25.000 to 25.021.
5. Shaft: 25 + 2/1000 = 25.002 to 25 + 15/1000 = 25.015.
6. Minimum fit = 0 − 15 = −15 µm = −0.015 mm.
7. Maximum fit = 21 − 2 = +19 µm = +0.019 mm.
8. Check: 19 − (−15) = 34 µm. Transition fit: up to 15 µm interference or up to 19 µm clearance.

```text
   µm       HOLE H7        SHAFT k6
  +21       ┌──────┐
  +15       │      │       ┌──────┐
            │      │       │      │
   +2       │      │       └──────┘
    0 ──────└──────┘────────────────── nominal

  Fit range: −15 ├──────────┼────────────┤ +19 µm
                            0
```

### 7.5 25 H7/p6 — guaranteed interference

1. Size step: (18, 30]. IT7 = 21; IT6 = 13.
2. H7: EI = 0, ES = +21.
3. p6: ei = +22; es = 22 + 13 = +35.
4. Hole: 25.000 to 25.021.
5. Shaft: 25.022 to 25.035.
6. Minimum signed fit = 0 − 35 = −35 µm = −0.035 mm.
7. Maximum signed fit = 21 − 22 = −1 µm = −0.001 mm.
8. Positive interference range = 1 to 35 µm; check: −1 − (−35) = 34 µm.

```text
   µm       HOLE H7        SHAFT p6
  +35                      ┌──────┐
                           │      │
  +22                      └──────┘
  +21       ┌──────┐       ↑ 1 µm minimum interference
            │      │
    0 ──────└──────┘────────────────── nominal

  Fit range: −35 ├──────────────────┤ −1    0 µm
```

This is an interference fit by size. It does not prove the joint is structurally safe or that pressing is the appropriate assembly method.

### 7.6 25 H7/js6 — symmetric shaft

IT7 = 21, IT6 = 13. EI = 0; ES = 21. The symmetric shaft has ei = −6.5 and es = +6.5. Hole limits are 25.0000 to 25.0210; shaft limits are 24.9935 to 25.0065. Signed fit = `0 − 6.5 = −6.5` to `21 − (−6.5) = +27.5 µm`. Transition fit. Fit width = 34 µm.

### 7.7 25 G7/h6 — shaft-basis fit

IT7 = 21, IT6 = 13. For G, EI = +7; ES = 7 + 21 = +28. For h6, es = 0; ei = −13. Hole limits are 25.007 to 25.028; shaft limits are 24.987 to 25.000. Signed fit = `7 − 0 = +7` to `28 − (−13) = +41 µm`. This produces the same clearance endpoints as 25 H7/g6 but different part size intervals.

### 7.8 Summary of calculated results

| Designation | Hole min–max (mm) | Shaft min–max (mm) | Signed fit (µm) | Type |
|---|---|---|---|---|
| 25 H7/h6 | 25.000–25.021 | 24.987–25.000 | 0 to +34 | Clearance (zero possible) |
| 20 H7/g6 | 20.000–20.021 | 19.980–19.993 | +7 to +41 | Clearance |
| 50 H8/f7 | 50.000–50.039 | 49.950–49.975 | +25 to +89 | Clearance |
| 25 H7/k6 | 25.000–25.021 | 25.002–25.015 | −15 to +19 | Transition |
| 25 H7/p6 | 25.000–25.021 | 25.022–25.035 | −35 to −1 | Interference |
| 25 H7/js6 | 25.0000–25.0210 | 24.9935–25.0065 | −6.5 to +27.5 | Transition |
| 25 G7/h6 | 25.007–25.028 | 24.987–25.000 | +7 to +41 | Clearance |

## 8. Diagrams and their construction

The preceding text diagrams are embedded directly in Markdown and need no external images or plugins. They are schematic rather than drawn to a common numerical scale. The following method produces scaled SVG diagrams equivalent in purpose to the calculator's graphic.

### 8.1 Tolerance-zone graphic

Use the **deviations** in µm as the vertical coordinates, not the absolute diameters. Display positive numbers above zero. Place the hole in one column and the shaft in a second column. Plot both on the same axis and label their upper and lower endpoints.

For drawing area height H, top margin M and all deviation extrema plus zero, choose `v_min = min(EI, ei, 0)` and `v_max = max(ES, es, 0)`. Add suitable padding to the bounds. SVG coordinates grow downwards, so:

$$ y(v)=M+H\frac{v_{max}-v}{v_{max}-v_{min}} $$

For each zone:

```text
Rectangle top    = y(upper deviation)
Rectangle bottom = y(lower deviation)
Rectangle height = y(lower) − y(upper)
Zero line        = y(0)
```

Example for 25 H7/g6, using a simple illustrative scale from −25 to +25 µm, a 200 px plotting height and a 30 px top margin:

```text
y(v) = 30 + 200 × (25 − v)/50 = 130 − 4v
Hole top:    y(21)  = 46 px
Hole bottom: y(0)   = 130 px
Hole height: 84 px
Shaft top:   y(−7)  = 158 px
Shaft bottom:y(−20) = 210 px
Shaft height:52 px
Zero line:   130 px
```

### 8.2 Signed fit-range graphic

Plot the complete interval `[C_min,C_max]` on a horizontal axis. Include zero in the axis bounds, even if the entire fit range is on one side of zero. Choose different colors or hatch patterns for negative and positive regions and label both endpoints; color alone is not enough.

For axis width B, left margin A and padded axis limits `q_min`, `q_max`:

$$ x(c)=A+B\frac{c-q_{min}}{q_{max}-q_{min}} $$

Example for 25 H7/k6: use q_min = −20, q_max = +20, A = 40 px, B = 320 px. Then x(−15) = 80 px; x(0) = 200 px; x(+19) = 352 px.

```text
   INTERFERENCE                CLEARANCE
   negative µm                 positive µm
 −20       −15            0            +19 +20
  │         ●═════════════╪═════════════●   │
            minimum       │             maximum
```

### 8.3 Flowchart of the full calculation

```mermaid
flowchart TD
    A[Enter common basic size in mm] --> B[Choose hole and shaft classes]
    B --> C{Inputs and class combination valid?}
    C -- No --> D[Show validation error]
    C -- Yes --> E[Find size step and exact ISO data]
    E --> F[Obtain EI, ES, ei, es in micrometres]
    F --> G[Calculate four absolute size limits]
    F --> H[Calculate Cmin = EI - es and Cmax = ES - ei]
    H --> I{Cmin at least zero?}
    I -- Yes --> J[Clearance fit]
    I -- No --> K{Cmax at most zero?}
    K -- Yes --> L[Interference fit]
    K -- No --> M[Transition fit]
    G --> N[Display limits and deviations]
    J --> N
    L --> N
    M --> N
    N --> O[Draw zones and fit range]
    O --> P[Copy results or SVG]
```

The diagram assumes positive tolerance widths. An all-zero degenerate fit should be handled separately. If a Markdown viewer does not render Mermaid, the logic is fully repeated in plain text and code in section 10.

## 9. How to select a suitable fit

Start with the function of the assembly, not a familiar tolerance designation. Define the allowable clearance or interference range under the worst combination of acceptable part dimensions. Use the most economical grade widths that still meet the requirement. Common starting points (not universal design rules):

| Fit | Typical starting application |
|---|---|
| H11/d11 | Loose running, generous space |
| H9/d9 | Free-running assembly |
| H8/f7 | Relatively close running fit |
| H7/g6 | Guided sliding or precise removable location |
| H7/h6 | Close locational fit with possible zero clearance |
| H7/k6 | Transition location |
| H7/n6 | Tighter transition location, depending on size |
| H7/p6 | Interference location, depending on size |

Always calculate the actual fit for the diameter; a fit designation alone is not a guarantee of the category at every size. Manufacturer-specific bearing seats and other application requirements may override these starting points.

Suppose the desired clearance at 25 mm is 5 to 45 µm for every accepted pair. A candidate is acceptable only if:

```text
C_min >= required minimum = 5
C_max <= required maximum = 45
```

H7/g6 gives 7 to 41 µm and therefore meets the dimensional target. H7/h6 gives 0 to 34 µm and fails the minimum requirement. H7/k6 permits interference and also fails. The total available design interval is 45 − 5 = 40 µm; the sum of the chosen part tolerances must not exceed 40 µm. Here 21 + 13 = 34 µm.

For a guaranteed interference target of 5 to 40 µm, convert it to signed fit limits [−40, −5]. The 25 H7/p6 example gives [−35, −1], failing the required minimum interference. This illustrates why the exact numbers matter.

## 10. Rebuilding the calculator

### 10.1 Recommended data architecture for complete ISO coverage

Use a verified, versioned dataset of limit deviations instead of an empirical formula-only approach. Store each supported class/size interval with its exact lower and upper values. Example JSON records, in µm:

```json
[
  {"feature":"hole","class":"H7","over_mm":18,"through_mm":30,"lower_um":0,"upper_um":21},
  {"feature":"shaft","class":"g6","over_mm":18,"through_mm":30,"lower_um":-20,"upper_um":-7},
  {"feature":"shaft","class":"js6","over_mm":18,"through_mm":30,"lower_um":-6.5,"upper_um":6.5}
]
```

Production data may include all available ISO classes and size steps (the ISO system covers sizes through 3150 mm, subject to class restrictions). Do not assume that every size, letter and grade combination exists. Acquire the complete authorized ISO tables, apply the relevant corrigenda, validate each row, and then use the following algorithm:

```text
INPUT nominal, hole_class, shaft_class
Validate nominal > 0; parse class letters and grade without losing case
Lookup one hole row matching class and lower < nominal <= upper
Lookup one shaft row matching class and lower < nominal <= upper
If either row is missing or duplicated: reject the input
EI, ES = hole row lower, upper
 ei, es = shaft row lower, upper
Assert ES > EI and es > ei
Dmin = nominal + EI/1000; Dmax = nominal + ES/1000
dmin = nominal + ei/1000; dmax = nominal + es/1000
Cmin = EI - es; Cmax = ES - ei
Classify by signs as in section 6
Generate both diagrams from unrounded numeric values
Convert presentation units and format values only after calculations
RETURN all outputs
```

### 10.2 Executable Python reference calculator

Save this code as `iso_fit.py` and run `python iso_fit.py`. It uses only the standard library. It implements the data subset in sections 4 and 5 for common preferred fits, and accepts an explicit exact pair for an additional class. Its whitelist deliberately limits the supported combinations rather than inventing unavailable data. The example dataset is not a substitute for validating the complete ISO tables for production use.

<!-- PYTHON_REFERENCE_START -->
```python
from decimal import Decimal as D
import re

# Upper bounds; each lower bound is the preceding upper bound.
BOUNDS = (3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500)
# Columns: IT5, IT6, IT7, IT8, IT9, IT10, IT11 (micrometres).
IT = (
    (4, 6, 10, 14, 25, 40, 60),
    (5, 8, 12, 18, 30, 48, 75),
    (6, 9, 15, 22, 36, 58, 90),
    (8, 11, 18, 27, 43, 70, 110),
    (9, 13, 21, 33, 52, 84, 130),
    (11, 16, 25, 39, 62, 100, 160),
    (13, 19, 30, 46, 74, 120, 190),
    (15, 22, 35, 54, 87, 140, 220),
    (18, 25, 40, 63, 100, 160, 250),
    (20, 29, 46, 72, 115, 185, 290),
    (23, 32, 52, 81, 130, 210, 320),
    (25, 36, 57, 89, 140, 230, 360),
    (27, 40, 63, 97, 155, 250, 400),
)
# Columns: d, e, f, g upper; k6, m6, n6, p6 lower.
FD = (
    (-20, -14, -6, -2, 0, 2, 4, 6),
    (-30, -20, -10, -4, 1, 4, 8, 12),
    (-40, -25, -13, -5, 1, 6, 10, 15),
    (-50, -32, -16, -6, 1, 7, 12, 18),
    (-65, -40, -20, -7, 2, 8, 15, 22),
    (-80, -50, -25, -9, 2, 9, 17, 26),
    (-100, -60, -30, -10, 2, 11, 20, 32),
    (-120, -72, -36, -12, 3, 13, 23, 37),
    (-145, -85, -43, -14, 3, 15, 27, 43),
    (-170, -100, -50, -15, 4, 17, 31, 50),
    (-190, -110, -56, -17, 4, 20, 34, 56),
    (-210, -125, -62, -18, 4, 21, 37, 62),
    (-230, -135, -68, -20, 5, 23, 40, 68),
)
HOLES = {"H6", "H7", "H8", "H9", "H10", "H11", "G7", "F7", "F8",
         "E9", "D10", "D9", "JS6", "JS7"}
SHAFTS = {"h5", "h6", "h7", "h8", "h9", "h10", "h11", "g5", "g6",
          "f6", "f7", "f8", "e8", "e9", "d9", "d10", "d11",
          "js6", "js7", "k6", "m6", "n6", "p6"}


def size_index(n):
    n = D(str(n))
    if not n.is_finite() or not (D(0) < n <= D(500)):
        raise ValueError("Reference dataset requires 0 < nominal <= 500 mm")
    return next(i for i, upper in enumerate(BOUNDS) if n <= upper)


def deviations(n, cls, feature):
    allowed = HOLES if feature == "hole" else SHAFTS if feature == "shaft" else set()
    if cls not in allowed:
        raise ValueError(f"Unsupported {feature} class: {cls}; consult ISO tables")
    pos, grade = re.fullmatch(r"([A-Za-z]+)(\d+)", cls).groups()
    idx = size_index(n)
    t = D(IT[idx][int(grade) - 5])
    p = pos.lower()
    if p == "js":
        return -t / 2, t / 2
    if p == "h":
        return (D(0), t) if feature == "hole" else (-t, D(0))
    if p in ("d", "e", "f", "g"):
        f = D(FD[idx]["defg".index(p)])
        return (-f, -f + t) if feature == "hole" else (f - t, f)
    # Whitelist limits these positions to the shaft classes k6/m6/n6/p6.
    f = D(FD[idx][4 + "kmnp".index(p)])
    return f, f + t


def calculate_from_deviations(n, hole, shaft):
    """Exact arithmetic for any verified deviation pairs (lower, upper), in um."""
    n = D(str(n))
    if not n.is_finite() or n <= 0:
        raise ValueError("Nominal must be positive and finite")
    EI, ES = map(lambda v: D(str(v)), hole)
    ei, es = map(lambda v: D(str(v)), shaft)
    if not all(v.is_finite() for v in (EI, ES, ei, es)):
        raise ValueError("Non-finite deviation")
    if not (EI < ES and ei < es):
        raise ValueError("Each interval must have a positive tolerance width")
    hmin, hmax = n + EI / 1000, n + ES / 1000
    smin, smax = n + ei / 1000, n + es / 1000
    if hmin <= 0 or smin <= 0:
        raise ValueError("Nonpositive physical size; check class and nominal")
    cmin, cmax = EI - es, ES - ei
    if cmin >= 0:
        fit_type = "clearance"
    elif cmax <= 0:
        fit_type = "interference"
    else:
        fit_type = "transition"
    assert cmax - cmin == (ES - EI) + (es - ei)
    return dict(nominal_mm=n, EI=EI, ES=ES, ei=ei, es=es,
                hole_min_mm=hmin, hole_max_mm=hmax,
                shaft_min_mm=smin, shaft_max_mm=smax,
                hole_width_um=ES-EI, shaft_width_um=es-ei,
                cmin_um=cmin, cmax_um=cmax,
                fit_type=fit_type, fit_width_um=cmax-cmin,
                max_interference_um=max(D(0), -cmin),
                max_clearance_um=max(D(0), cmax))


def calculate(n, hole_class, shaft_class):
    result = calculate_from_deviations(
        n, deviations(n, hole_class, "hole"), deviations(n, shaft_class, "shaft"))
    result["designation"] = f"{n} {hole_class}/{shaft_class}"
    return result


def lookup_exact(n, feature, cls, rows):
    """For extending to a complete, validated direct-deviation dataset."""
    n = D(str(n))
    if not n.is_finite() or n <= 0:
        raise ValueError("Invalid nominal size")
    matches = [r for r in rows if r["feature"] == feature and r["class"] == cls
               and D(str(r["over_mm"])) < n <= D(str(r["through_mm"]))]
    if len(matches) != 1:
        raise ValueError("Expected exactly one verified ISO lookup record")
    return matches[0]["lower_um"], matches[0]["upper_um"]


if __name__ == "__main__":
    for n, h, s in [(25, "H7", "h6"), (20, "H7", "g6"),
                    (50, "H8", "f7"), (25, "H7", "k6"),
                    (25, "H7", "p6"), (25, "H7", "js6"),
                    (25, "G7", "h6")]:
        r = calculate(n, h, s)
        print(r["designation"], r["fit_type"],
              f'{r["cmin_um"]} to {r["cmax_um"]} um')
    # Exact deviations for the additional 20 K7 example:
    print(calculate_from_deviations(20, (-15, 6), (-13, 0)))
```
<!-- PYTHON_REFERENCE_END -->

### 10.3 Executable SVG rendering function

Append this function to the same Python file (or import the calculator in another script). It uses the calculated values to create a self-contained, scalable, original SVG of both diagrams. It is not a reproduction of AmesWeb's visual design.

<!-- PYTHON_SVG_START -->
```python
from html import escape
from pathlib import Path


def draw_svg(r, filename="fit_diagram.svg"):
    EI, ES, ei, es = (float(r[key]) for key in ("EI", "ES", "ei", "es"))
    cmin, cmax = float(r["cmin_um"]), float(r["cmax_um"])
    lo, hi = min(0, EI, ei), max(0, ES, es)
    pad = max((hi-lo)*0.12, 1)
    lo, hi = lo-pad, hi+pad
    y = lambda v: 65 + 250*(hi-v)/(hi-lo)
    qlo, qhi = min(0, cmin), max(0, cmax)
    qpad = max((qhi-qlo)*0.12, 1)
    qlo, qhi = qlo-qpad, qhi+qpad
    x = lambda v: 65 + 590*(v-qlo)/(qhi-qlo)
    label = lambda v: f"{v:+g}" if v != 0 else "0"
    title = escape(str(r.get("designation", "ISO fit diagram")))
    a = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 490" '
         f'role="img" aria-label="{title}">',
         '<rect width="720" height="490" fill="white"/>',
         '<g font-family="Arial,sans-serif" fill="#17212b" font-size="14">',
         f'<text x="28" y="27" font-size="19" font-weight="bold">{title}</text>',
         '<text x="28" y="48">Tolerance zones relative to nominal (µm)</text>',
         f'<line x1="65" x2="650" y1="{y(0)}" y2="{y(0)}" '
         'stroke="#555" stroke-dasharray="6 4"/>',
         f'<text x="28" y="{y(0)+4}">0</text>']
    for left, lower, upper, name, color in (
        (150, EI, ES, "Hole", "#cde7fa"), (435, ei, es, "Shaft", "#f5d8a6")):
        top, bottom = y(upper), y(lower)
        a += [f'<rect x="{left}" y="{top}" width="105" height="{bottom-top}" '
              f'fill="{color}" stroke="#253748" stroke-width="1.5"/>',
              f'<text x="{left+52}" y="{top-7}" text-anchor="middle">{label(upper)}</text>',
              f'<text x="{left+52}" y="{bottom+17}" text-anchor="middle">{label(lower)}</text>',
              f'<text x="{left+52}" y="338" text-anchor="middle">{name}</text>']
    a += ['<text x="28" y="375" font-weight="bold">Signed fit range (µm)</text>',
          f'<line x1="{x(qlo)}" x2="{x(qhi)}" y1="415" y2="415" stroke="#777"/>',
          f'<line x1="{x(0)}" x2="{x(0)}" y1="395" y2="435" stroke="#555"/>',
          f'<text x="{x(0)}" y="455" text-anchor="middle">0</text>']
    for left, right, color in ((cmin, min(cmax, 0), "#b84b3c"),
                               (max(cmin, 0), cmax, "#177b69")):
        if left < right:
            a.append(f'<line x1="{x(left)}" x2="{x(right)}" y1="415" y2="415" '
                     f'stroke="{color}" stroke-width="8"/>')
    for value, yy in ((cmin, 400), (cmax, 445)):
        a += [f'<circle cx="{x(value)}" cy="415" r="4" fill="#17212b"/>',
              f'<text x="{x(value)}" y="{yy}" text-anchor="middle">{label(value)}</text>']
    a += ['<text x="28" y="478" font-size="12">Negative = interference; positive = clearance</text>',
          '</g></svg>']
    Path(filename).write_text("\n".join(a), encoding="utf-8")
    return filename

# Example: draw_svg(calculate(25, "H7", "k6"))
```
<!-- PYTHON_SVG_END -->

The generated SVG can be opened directly in a browser or embedded in a Markdown file with `![Tolerance zones](fit_diagram.svg)` if the file is stored alongside the Markdown. For a browser app, use the same coordinate transformations with SVG DOM elements and update the graphic when inputs change. For very narrow intervals, place labels to the side or stagger them to prevent overlaps. The reference SVG is a simple static implementation, not a fully responsive charting library.

### 10.4 Web user interface design

Build an input group with a numeric nominal size, hole and shaft selectors and a display-unit selector. Use the verified dataset to populate only valid choices. Quick-fit buttons should set the two positions and grades; example buttons should set nominal size as well. Update all results and charts from one calculation function whenever a valid input changes. When an input is invalid, clear the previous result and show a useful error rather than displaying stale output.

For a browser implementation, store signed deviations in integer tenths of a micrometre or use decimal arithmetic to preserve half-micrometre values and fine grades. Perform classification before formatting. Use separate copy actions for hole, shaft and fit results; the diagram can be copied by serializing its SVG element with `XMLSerializer`. A Clipboard API call can copy the SVG markup as text on a secure, supported page; provide a manual select-and-copy fallback.

### 10.5 Test plan

| Test | Expected result |
|---|---|
| 25 H7/h6 | 0 to +34 µm; clearance |
| 20 H7/g6 | +7 to +41 µm; clearance |
| 50 H8/f7 | +25 to +89 µm; clearance |
| 25 H7/k6 | −15 to +19 µm; transition |
| 25 H7/p6 | −35 to −1 µm; interference |
| 25 H7/js6 | −6.5 to +27.5 µm; transition |
| 25 G7/h6 | +7 to +41 µm; clearance |
| 30 H7/h6 | 0 to +34 µm; lower size interval |
| 30.001 H7/h6 | 0 to +41 µm; next size interval |
| 50.001 H8/f7 | +30 to +106 µm; next size interval |
| Hole (0, 10), shaft (10, 20) | −20 to 0 µm; interference (zero possible) |
| Nominal 0, negative, NaN, infinity | Validation error |
| 501 mm in reference subset | Unsupported range error |
| Hole g6 or shaft H7 | Unsupported class error |
| Unknown class | Validation error; do not substitute zero |

Also test exact data lookup gaps, duplicates, decimal values and every size-step boundary. Confirm each computed width equals the corresponding verified IT table value; confirm fit width is the sum of the component widths.

## 11. Spreadsheet method

For a manual spreadsheet, enter the four standard deviations from verified ISO data and use these formulas. All inputs must be numeric, with a positive nominal size, positive physical limits and valid tolerance widths. The following cells assume deviations are in µm and the basic size is in mm.

| Cell | Label | Example value or formula |
|---|---|---|
| B2 | Nominal mm | `25` |
| B3 | Hole EI µm | `0` |
| B4 | Hole ES µm | `21` |
| B5 | Shaft ei µm | `-20` |
| B6 | Shaft es µm | `-7` |
| B8 | Hole min mm | `=B2+B3/1000` |
| B9 | Hole max mm | `=B2+B4/1000` |
| B10 | Shaft min mm | `=B2+B5/1000` |
| B11 | Shaft max mm | `=B2+B6/1000` |
| B12 | Min signed fit µm | `=B3-B6` |
| B13 | Max signed fit µm | `=B4-B5` |
| B14 | Fit type | `=IF(OR(B2<=0,B4<=B3,B6<=B5,B8<=0,B10<=0),"Invalid",IF(B12>=0,"Clearance",IF(B13<=0,"Interference","Transition")))` |
| B15 | Hole tolerance µm | `=B4-B3` |
| B16 | Shaft tolerance µm | `=B6-B5` |
| B17 | Fit width µm | `=B13-B12` |
| B18 | Max interference magnitude µm | `=MAX(0,-B12)` |
| B19 | Max clearance µm | `=MAX(0,B13)` |
| B20 | Internal consistency | `=ABS(B17-B15-B16)<0.000001` |

Use data validation to disallow blanks and nonnumeric inputs. To automate lookup in Excel 365, create a table named `ISOData` containing `Feature`, `Class`, `Over_mm`, `Through_mm`, `Lower_um`, `Upper_um`; put hole class in D2 and shaft class in D3. The lower hole deviation formula is:

```excel
=LET(m,(ISOData[Feature]="hole")*EXACT(ISOData[Class],D2)*(B2>ISOData[Over_mm])*(B2<=ISOData[Through_mm]),IF(SUM(m)=1,XLOOKUP(1,m,ISOData[Lower_um]),NA()))
```

Change `Lower_um` to `Upper_um` for ES, and use `"shaft"` and D3 for the shaft rows. `EXACT` preserves class case. `SUM(m)=1` prevents silently accepting multiple records. Use a verified dataset and do not suppress lookup errors as zero. In a chart, use an XY scatter with two vertical segments between the lower and upper endpoints; add a horizontal series at zero. An ordinary stacked bar chart can misrepresent negative intervals that cross zero.

## 12. Manufacturing, inspection and checks

### 12.1 Translating outputs to an engineering drawing

For 25 H7/g6, the hole callout is `⌀25 H7` and the shaft callout is `⌀25 g6`. Explicit size limits are equivalent numerically:

```text
Hole:     ⌀25  +0.021 / +0.000 mm
Shaft:    ⌀25  −0.007 / −0.020 mm
```

Check drawing conventions and any geometric requirements that must accompany the size tolerance. The fit is not a geometric position, roundness, cylindricity or surface-finish tolerance.

### 12.2 Checking measured parts

A measured hole is numerically in size tolerance if `D_min <= measured hole <= D_max`. A measured shaft is numerically in size tolerance if `d_min <= measured shaft <= d_max`. For instance, in 25 H7/g6:

```text
Measured hole = 25.010 mm    (within 25.000 to 25.021)
Measured shaft = 24.988 mm   (within 24.980 to 24.993)
Actual diametral clearance = 25.010 − 24.988 = 0.022 mm = 22 µm
```

Both parts meet the nominal numerical limits; actual clearance falls between 7 and 41 µm. A measurement near a limit requires a suitable uncertainty and conformity decision rule. Use calibrated bore gauges, micrometers or other suitable equipment and the specified size characteristic. Do not infer full drawing conformity from a single diameter measurement.

### 12.3 Temperature effects (additional engineering calculation)

Reference dimensional inspection is normally at 20 °C unless otherwise specified. In an ideal free-expansion model:

$$ L(T)=L_{20}(1+\alpha(T-20)) $$

For separate hole and shaft temperatures and material coefficients, an approximate operating clearance is:

$$ C(T)=D_{20}(1+\alpha_H\Delta T_H)-d_{20}(1+\alpha_S\Delta T_S) $$

Use mm for all lengths and reciprocal kelvins for thermal expansion coefficients. Example with both nominal dimensions approximately 25 mm, aluminium hole coefficient 23×10⁻⁶/K, steel shaft 12×10⁻⁶/K and both heated by 30 K:

```text
Approximate change in clearance = 25 × (23−12)×10⁻⁶ × 30
                               = 0.00825 mm = +8.25 µm
```

This is an illustrative material assumption, not a value supplied by AmesWeb. Actual coefficients, temperature gradients, constraints and deformation must be considered. An interference fit also requires a separate analysis of pressure, stress, material strength, surface conditions and assembly method. The tolerance calculator alone cannot establish those quantities.

### 12.4 Common errors

- Using the nominal diameter itself instead of its size interval's geometric mean in historical formulas.
- Rounding approximation formulas and assuming the results are exact ISO values.
- Treating the upper boundary of a size band as belonging to the next band.
- Negating every shaft class to obtain its hole counterpart without checking the correction rules.
- Reversing hole and shaft subtraction, or confusing upper deviation with absolute magnitude.
- Calling a fit interference merely because its tightest pair has negative clearance.
- Rounding half-micrometre values or using floating-point equality on already rounded millimetre limits.
- Assuming unsupported tolerance classes are valid or that a missing entry equals zero.
- Confusing a diametral clearance of 20 µm with a radial clearance of 20 µm.
- Specifying unnecessarily tight machining tolerances, or assuming the nominal fit alone covers form, orientation, lubrication, temperature and loading.

## 13. Quick reference

```text
INPUT: nominal N (mm), hole class, shaft class
LOOKUP: EI, ES, ei, es (µm) from exact ISO tables

HOLE:  D_min = N + EI/1000
       D_max = N + ES/1000
SHAFT: d_min = N + ei/1000
       d_max = N + es/1000

FIT:   C_min = EI − es
       C_max = ES − ei

WIDTH: T_H = ES − EI
       T_S = es − ei
       C_max − C_min = T_H + T_S

TYPE:  C_min >= 0                clearance
       C_max <= 0                interference
       C_min < 0 < C_max          transition
       (Assumes positive widths.)

H:     EI = 0; ES = IT_hole
h:     es = 0; ei = −IT_shaft
JS/js: symmetric deviations = ±IT/2

Convert µm to mm by dividing by 1000.
Plot signed deviations on a common zero-based axis.
```

## 14. Sources

The page description is based on [S1]. Definitions and exact table workflow follow ISO 286; the numerical subset is cross-checked against engineering reference tables. The illustrations, code, spreadsheet formulas and worked arithmetic are independently authored. ISO's catalogues identify both 2010 editions as current when reviewed in 2026. Refer to the standard and corrigenda for authoritative values and applicability restrictions.

- **S1:** [AmesWeb — ISO Tolerance Calculator](https://amesweb.info/fits-tolerances/tolerance-calculator.aspx), input/output controls and stated lookup method; [preferred fits charts](https://amesweb.info/fits-tolerances/preferred-tolerances-table.aspx); [related limits and fits tools](https://amesweb.info/fits-tolerances/limits-fits-tolerances-standards.aspx).
- **S2:** [ISO 286-1:2010 — official catalogue](https://www.iso.org/standard/45975.html) and [2013 corrigendum](https://www.iso.org/standard/63968.html).
- **S3:** [ISO 286-2:2010 — official catalogue](https://www.iso.org/standard/54915.html) and [2013 corrigendum](https://www.iso.org/obp/ui?_escaped_fragment_=iso%3Astd%3Aiso%3A286%3A-2%3Aed-2%3Av1%3Acor%3A1%3Av1%3Aen).
- **S4:** [ISO 286-1:2010 text and preview](https://standards.iteh.ai/catalog/standards/iso/8447967a-a60c-4980-a9bc-04c64d4db96f/iso-286-1-2010), especially fit definitions and section 4.3 (limit-deviation calculation and corrections).
- **S5:** [EngineeringWiki — ISO limits and fits](https://engineeringwiki.org/tables/limits-and-fits) — selected IT and fundamental deviation values.
- **S6:** [Calibr — ISO tolerance chart](https://calibr.pro/tables/iso-tolerance-chart/) — common shaft and hole limits; [Machining Charts — ISO 286](https://machiningcharts.com/iso-286/) — IT grades and limitations of historical formula rounding.
- **S7:** [Historical ISO 286-1:1988 catalogue](https://www.iso.org/standard/4202.html) (withdrawn; for derivation context only).
- **S8:** [aNOWysis — Limits, Fits and Tolerances: Method](https://anowysis.com/analysis-tools/mechanical/tolerances/limits-and-fits/method/) — historical factor and deviation relationships, rounding and size steps.

Other standards referenced by AmesWeb's broader engineering hub include ANSI/ASME B4.1 (inch fits), B4.2 (metric preferred fits), and ISO 2768 (general tolerances). They are different systems or requirements and are not interchangeable lookup datasets for this calculator.
