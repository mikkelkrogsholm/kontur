# Kontur 0.4 gennem udviklingen

[Resultat og testmetode](../../tests/README.md) · [Kørsler med alle billedmål](forloeb.json) · [Den færdige version](resultat.json)

Den 27. december 2026 blev alle fem billeder eksporteret i 21 standardkørsler under udviklingen af 0.4. Det svarer til 105 målinger af 18 forskellige programfiler. Gentagelser af samme version er med. Derudover blev den tidligere metode kontrolleret separat.

Hver celle viser **knudepunkter · byte** i SVG-filen. Koden i anden kolonne er starten på programfilens SHA-256. En gentaget kode betyder, at programfilen var identisk.

| Kørsel | Kode | Lunde | Havn | Cykel | Bånd | Kaffe |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 0.3 | a7e2bea | 216 · 8.028 | 484.460 · 5.580.802 | 3.106 · 82.040 | 33.229 · 369.609 | 81.860 · 864.091 |
| 1 | a66e6a1 | 216 · 8.028 | 484.460 · 5.580.802 | 3.106 · 82.040 | 33.232 · 374.041 | 81.860 · 864.091 |
| 2 | e9106d2 | 216 · 8.028 | 484.452 · 5.581.930 | 3.106 · 82.040 | 33.188 · 374.592 | 81.864 · 864.387 |
| 3 | 79392ee | 216 · 8.028 | 484.452 · 5.581.930 | 3.106 · 82.040 | 33.188 · 374.592 | 81.864 · 864.387 |
| 4 | 81fd7dd | 216 · 8.028 | 484.452 · 5.581.930 | 3.106 · 82.040 | 33.188 · 374.592 | 81.864 · 864.387 |
| 5 | f8bebe5 | 216 · 8.028 | 484.339 · 5.582.092 | 3.106 · 82.040 | 33.149 · 374.504 | 81.676 · 863.918 |
| 6 | db2f79f | 216 · 8.028 | 484.450 · 5.478.073 | 3.106 · 82.040 | 33.188 · 369.632 | 81.864 · 850.151 |
| 7 | ad62fda | 216 · 8.028 | 484.452 · 5.476.566 | 3.106 · 82.040 | 33.188 · 369.147 | 81.862 · 849.896 |
| 8 | d1ace5e | 216 · 8.028 | 483.611 · 5.474.062 | 3.106 · 82.040 | 33.049 · 368.250 | 81.747 · 849.390 |
| 9 | 5ee1bbb | 216 · 8.028 | 483.616 · 5.474.159 | 3.106 · 82.040 | 33.073 · 368.160 | 81.746 · 849.352 |
| 10 | 9285d94 | 216 · 8.028 | 483.606 · 5.474.022 | 3.106 · 82.040 | 33.055 · 368.151 | 81.746 · 849.367 |
| 11 | e438f5c | 216 · 8.028 | 483.616 · 5.474.159 | 3.106 · 82.040 | 33.119 · 368.712 | 81.746 · 849.367 |
| 12 | e438f5c | 216 · 8.028 | 483.616 · 5.474.159 | 3.106 · 82.040 | 33.119 · 368.712 | 81.746 · 849.367 |
| 13 | 7130c72 | 216 · 8.028 | 483.616 · 5.474.159 | 3.106 · 82.040 | 33.119 · 368.712 | 81.746 · 849.367 |
| 14 | 7130c72 | 216 · 8.028 | 483.616 · 5.474.159 | 3.106 · 82.040 | 33.119 · 368.712 | 81.746 · 849.367 |
| 15 | ca122e8 | 216 · 8.028 | 482.747 · 5.466.665 | 3.106 · 82.040 | 26.463 · 300.702 | 81.363 · 845.387 |
| 16 | 3ba3537 | 216 · 8.028 | 483.539 · 5.473.138 | 3.106 · 82.040 | 29.490 · 331.230 | 81.726 · 849.024 |
| 17 | ba0d3af | 216 · 8.028 | 483.614 · 5.474.149 | 3.106 · 82.040 | 31.831 · 358.595 | 81.740 · 849.345 |
| 18 | 66e8280 | 216 · 8.028 | 483.587 · 5.473.740 | 3.106 · 82.040 | 30.230 · 338.825 | 81.746 · 849.367 |
| 19 | c518cd3 | 216 · 8.028 | 483.587 · 5.474.106 | 3.106 · 82.040 | 30.220 · 338.663 | 81.746 · 849.367 |
| 20 | 9edb7b2 | 216 · 8.028 | 483.592 · 5.474.430 | 3.106 · 82.040 | 30.241 · 339.217 | 81.731 · 849.396 |
| 21 | c518cd3 | 216 · 8.028 | 483.587 · 5.474.106 | 3.106 · 82.040 | 30.220 · 338.663 | 81.746 · 849.367 |

## Hvad afgjorde valget?

Den første udgave med mindre præcise konturer i bløde farveskift gav den mindste fil på Bånd. Den mistede også detaljer i Havn og Kaffe. Den valgte udgave kræver et helt kurvestykke med lav kontrast og tager højde for ændringer i lysstyrke. Den giver mindst lige så gode resultater som 0.3 på alle fem inden for målepræcisionen.

Den næstsidste kørsel gav en lidt lavere farvefejl på Havn, men også en lidt lavere strukturscore. Den sidste kørsel gentager derfor den foregående løsning. Tider, gennemsigtighed, struktur, farvefejl og antal former kan ses pr. billede i [måledataene](forloeb.json).
