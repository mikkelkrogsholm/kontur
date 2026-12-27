# All five images in each trial

[Back to the release test](README.md) · [Data for all ten images in each trial](maalinger.json) · [0.5 baseline](../../../tests/reference-0.5.json)

The differences in mean absolute color error and SSIM are relative to 0.5. The table shows the larger loss across white and black backgrounds. A positive change in color error or a negative change in SSIM indicates a loss in quality. Changes in alpha error use the 0–255 scale. All sizes refer to uncompressed SVG files. Timings end when the save button becomes active and vary with the machine’s workload.

## R1

| Image | Δ MAE | Δ SSIM | Δ alpha | Nodes | Shapes | Bytes | Gradients | Stops | Color jumps | ms | Result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Puffin | 0.000000 | 0.0000000 | 0.0000000 | 216 | 14 | 8,028 | 0 | 0 | 0 | 237 | OK |
| Harbor | +0.163653 | -0.0018995 | 0.0000000 | 412,193 | 50,215 | 4,714,021 | 92 | 184 | 2,615 | 5,551 | Above limit |
| Bicycle | 0.000000 | 0.0000000 | 0.0000000 | 3,106 | 35 | 82,040 | 0 | 0 | 0 | 306 | OK |
| Ribbon | +0.095058 | -0.0008607 | -0.0000273 | 1,442 | 125 | 64,734 | 124 | 805 | 0 | 835 | OK |
| Coffee | +0.115288 | -0.0035358 | 0.0000000 | 68,080 | 7,627 | 717,680 | 19 | 38 | 1,585 | 833 | Above limit |

## R2

| Image | Δ MAE | Δ SSIM | Δ alpha | Nodes | Shapes | Bytes | Gradients | Stops | Color jumps | ms | Result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Puffin | 0.000000 | 0.0000000 | 0.0000000 | 216 | 14 | 8,028 | 0 | 0 | 0 | 254 | OK |
| Harbor | +0.104280 | -0.0011167 | 0.0000000 | 427,391 | 53,220 | 4,900,067 | 126 | 252 | 2,930 | 5,145 | Above limit |
| Bicycle | 0.000000 | 0.0000000 | 0.0000000 | 3,106 | 35 | 82,040 | 0 | 0 | 0 | 287 | OK |
| Ribbon | +0.095058 | -0.0008607 | -0.0000273 | 1,442 | 125 | 64,734 | 124 | 805 | 0 | 809 | OK |
| Coffee | +0.068168 | -0.0018869 | 0.0000000 | 71,578 | 8,360 | 756,834 | 20 | 40 | 1,684 | 790 | OK |

## R3

| Image | Δ MAE | Δ SSIM | Δ alpha | Nodes | Shapes | Bytes | Gradients | Stops | Color jumps | ms | Result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Puffin | 0.000000 | 0.0000000 | 0.0000000 | 216 | 14 | 8,028 | 0 | 0 | 0 | 220 | OK |
| Harbor | +0.092068 | -0.0009317 | 0.0000000 | 429,394 | 53,694 | 4,925,258 | 125 | 250 | 2,936 | 5,087 | OK |
| Bicycle | 0.000000 | 0.0000000 | 0.0000000 | 3,106 | 35 | 82,040 | 0 | 0 | 0 | 320 | OK |
| Ribbon | +0.095058 | -0.0008607 | -0.0000273 | 1,442 | 125 | 64,734 | 124 | 805 | 0 | 793 | OK |
| Coffee | +0.068168 | -0.0018869 | 0.0000000 | 71,578 | 8,360 | 756,834 | 20 | 40 | 1,684 | 740 | OK |

## R4

| Image | Δ MAE | Δ SSIM | Δ alpha | Nodes | Shapes | Bytes | Gradients | Stops | Color jumps | ms | Result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Puffin | 0.000000 | 0.0000000 | 0.0000000 | 216 | 14 | 8,028 | 0 | 0 | 0 | 238 | OK |
| Harbor | +0.092068 | -0.0009317 | 0.0000000 | 429,394 | 53,694 | 4,925,258 | 125 | 250 | 2,936 | 5,269 | OK |
| Bicycle | 0.000000 | 0.0000000 | 0.0000000 | 3,106 | 35 | 82,040 | 0 | 0 | 0 | 319 | OK |
| Ribbon | +0.095058 | -0.0008607 | -0.0000273 | 1,442 | 125 | 64,734 | 124 | 805 | 0 | 812 | OK |
| Coffee | +0.068560 | -0.0018718 | 0.0000000 | 71,587 | 8,406 | 757,899 | 20 | 40 | 1,698 | 742 | OK |

## R5

| Image | Δ MAE | Δ SSIM | Δ alpha | Nodes | Shapes | Bytes | Gradients | Stops | Color jumps | ms | Result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Puffin | 0.000000 | 0.0000000 | 0.0000000 | 216 | 14 | 8,028 | 0 | 0 | 0 | 255 | OK |
| Harbor | +0.092068 | -0.0009317 | 0.0000000 | 429,394 | 53,694 | 4,925,258 | 125 | 250 | 2,936 | 5,187 | OK |
| Bicycle | 0.000000 | 0.0000000 | 0.0000000 | 3,106 | 35 | 82,040 | 0 | 0 | 0 | 305 | OK |
| Ribbon | +0.095058 | -0.0008607 | -0.0000273 | 1,442 | 125 | 64,734 | 124 | 805 | 0 | 833 | OK |
| Coffee | +0.060118 | -0.0012972 | 0.0000000 | 72,332 | 8,369 | 764,069 | 20 | 40 | 1,694 | 817 | OK |
