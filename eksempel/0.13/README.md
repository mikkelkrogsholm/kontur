# Kontur 0.13.0

A dial can lose its meaning if the tracer drops a few tiny ticks. This release checks edge coverage and repeated pixel patterns before removing small isolated patches. It also recovers editable strokes and branches on suitable drawings, preserves overlapping translucent outlines and improves straight edges on oblique polygons.

[Detail tests](../../tests/details/README.md) · [Junction tests](../../tests/topology/README.md) · [Freehand](../0.12/README.md) · [Strokes](../0.11/README.md)

## Release candidates

Both candidates were measured on the same 30 images and five Fontur designs against 0.12 and the pre-cleanup 0.13 build. They preserved every SVG in the fixed set and all five font designs. The additional noise and mark tests distinguish the candidates.

| Candidate | Dust remaining out of 80 | Pattern components | Small control components |
|---|---:|---:|---:|
| Before cleanup | 80 | 29 | 15 |
| [First attempt](candidate-1.md) | 1 | 29 | 8 |
| [Selected build](candidate-2.md) | 0 | 29 | 15 |

The table uses isolated four-pixel specks. The selected engine also filters the one, two, six and nine pixel samples and retains the twelve pixel sample. All 18 detail exports match the pre-cleanup SVGs byte for byte. The full panel totals 5,908,341 bytes and 509,024 nodes. The improvement here is on the challenge inputs.

| Input | Downloaded SVG |
|---|---|
| ![Pattern](../../docs/examples/dots.png) | ![Preserved dots](../../docs/examples/dots.svg) |
| ![Noisy rectangle](../../docs/examples/dust.png) | ![Cleaned rectangle](../../docs/examples/dust.svg) |

## Limits

The decision depends on local evidence. Dirt with soft edges can still look like ink, and isolated hard marks may be filtered. Set speck removal to zero for maximum retention. The cursive drawing still has one extra hole. Complex paths, masks and gradients can prevent branch separation. Some overlapping translucent colors remain approximate.

## Packaging checks

The selected offline app passed 30 downloads, 21 independent edits and 26 extra detail tests in each of Chromium, Firefox and WebKit. All 48 network edits were retained. Both candidate reports use the same locked 0.12 reference and five Fontur designs from revision 4ff816a. The release preserves the existing edit tests without requiring new branch edits from a cleanup change.

The released HTML has SHA-256 `3a89b4fd0ceea5ab1b34e1a7575be5496b97af16bbf04143a96d4a581c304368`.
