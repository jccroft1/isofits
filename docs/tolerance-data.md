# Tolerance data sources and coverage

## Machining Charts

Data by **Machining Charts**, [ISO 286 tolerance charts](https://machiningcharts.com/iso-286/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), as stated in its [terms](https://machiningcharts.com/terms/), section 4.

- `src/lib/data/machiningcharts-iso286.json` is the unmodified [downloadable dataset](https://machiningcharts.com/iso-286/iso-286-tolerance-chart.json), including its source metadata.
- `src/lib/data/it-widths.ts` transcribes the page's three IT-width tables into one matrix, columns IT1–IT18 and rows matching `bounds` in `fits.ts`.
- The app adapts these tables to selectors and calculations. No endorsement by the publisher or ISO is implied.

The downloaded dataset provides 40 hole/shaft classes across 25 intervals, through 500 mm. Direct signed endpoints take precedence over the original reference subset. Null cells remain unavailable; notably T7/t6 start strictly above 24 mm. Intermediate steps are preserved for C/c and interference classes.

Additional H/h and JS/js grades 1–18 are calculated from the tabulated IT widths, using zero-anchored and symmetric zones respectively. These are derived endpoints, not extra directly published class records. Fractional micrometres are retained. We do not generalize other letters to arbitrary grades because their availability and fundamental deviations can depend on grade.

## Original reference subset

The existing additional D/E/F/G and d/e/f/g combinations, and JS6/js7, are retained from sections 4–5 of `amesweb_iso286_guide.md`. Their existing fundamental-deviation lookups are unchanged. The new source also adds k5 and direct hole correction values such as K6/K7, avoiding a generic hole/shaft reflection rule.

## Limitations

This is expanded **partial coverage**, not the complete ISO 286 standard or guaranteed AmesWeb parity. IT01/IT0, positions absent from the data, unsupported grades for non-H/JS positions, and sizes above 500 mm are not extrapolated. The source groups the first size interval as >0–3 mm; this app follows that grouping and does not assert independently verified subinterval coverage for very small sizes.

These are secondary engineering reference tables, not independently certified ISO data. Verify critical dimensions against the applicable standard and corrigenda. Nonpositive physical limit dimensions are rejected even when a reference interval exists.

## Validation

Run `npm test` for endpoint comparisons against every downloaded class/interval, tolerance-width consistency checks against the separate IT tables, boundary and unavailable-cell tests, original fit regression checks, fine-grade formatting, and invalid-input checks. These tests establish internal consistency and source agreement, not independent standards certification.
