# Native compatibility adapters

These shims compensate for a verified problem in a particular public VGen build. They are not plugin features or settings.

## Challenge Hall

VGen build 12614a2 forwards a named 400-pixel overscan setting for contest submissions as 400 items per lane. The public Hall consequently mounts about 1,600 offscreen cards on a four-column desktop. This adapter substitutes the site's existing default of 15 items per lane for the exact Hall case. It does not alter shared masonry exports, item identity/order, estimated dimensions, network, pagination, lazy media, or the site's component or refs.

The existing native module registration bridge calls adaptChallengeHallChunk once per record. The adapter requires the exact asset URL, uniquely identified 604100 caller factory, byte-derived fingerprint and literal legacy marker, plus an actual matching native forwardRef renderer and Hall props on /challenge. The caller alone gets a private import facade. Other callers, an already changed number, a rewritten factory, a future build and other routes pass through. No route-specific adapter flag or user setting is required. Once upstream no longer exhibits the mismatch, remove the adaptChallengeHallChunk import and its single call in portfolio-adapter.ts and delete this module/test. No stored setting or migration is involved.

See the isolated verification report for benchmark scope. This is a guarded compatibility hook against the specific currently deployed native module contract, not a public VGen extension API or durable replacement for an upstream fix.

