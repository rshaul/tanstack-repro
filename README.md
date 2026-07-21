# TanStack Router — splat param `%2F` decoding

Run `npm start` (StackBlitz runs it automatically).

A splat param spans multiple path segments, so consuming it means splitting on
`/`. The router decodes the whole splat with `decodeURIComponent` first, so an
encoded `%2F` inside a segment is promoted to a separator and the original
segmentation is unrecoverable.

`location.pathname` for the same URL preserves the `%2F`, because it is decoded
with `decodeURI` via `decodePath` — so the two disagree about the same URL.

Named params are unaffected: they are bounded to a single segment, so
`decodeURIComponent` is correct and build -> match round-trips.
