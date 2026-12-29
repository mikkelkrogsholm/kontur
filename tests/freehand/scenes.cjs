'use strict';
// Synthetic drawings. Only the rendered PNG goes into the application.
const line=(d,w,c='#283760')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const svg=(body,w=340,h=220)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`;
const fixed={
 calligraphy:svg(line('M32 100C112 3 202 190 300 88',10)+line('M47 147Q160 184 285 148',3,'#ac5934')),
 handwriting:svg(line('M32 140Q58 103 77 54Q46 169 89 114C119 75 84 167 130 123S143 159 181 121Q196 103 210 119Q226 153 261 107Q278 92 299 102',5)+line('M114 87l2 -3',6)+line('M58 171C138 128 180 201 298 151',4)),
 brush:svg('<path fill="#943457" d="M25 121C93 48 216 55 317 111C218 84 108 105 25 121Z"/>'+line('M73 151Q163 111 289 146',3,'#e39746')),
 technical:svg(line('M63 47L277 173M63 173L277 47',9)+line('M36 28H304M36 192H304',3,'#a95734')+line('M36 47V173M304 47V173',3,'#a95734')),
 emblem:svg('<path fill="#154553" fill-rule="evenodd" d="M170 14L285 41Q285 152 170 205Q55 152 55 41ZM170 26L66 50Q70 148 170 193Q270 148 274 50Z"/>'+line('M93 109L125 73L154 106L192 51L251 117',7,'#154553')+line('M104 133C136 95 189 169 234 124',6,'#ac5934')+'<circle cx="142" cy="58" r="10" fill="#ac5934"/>')
};
const probes={
 wave:svg(line('M32 100C112 3 202 190 300 88',10)),
 swell:svg('<path fill="#283760" d="M30 110Q170 74 310 110Q170 146 30 110Z"/>'),
 crossing:svg(line('M63 47L277 173M63 173L277 47',9)),
 tee:svg(line('M46 76H299M163 76V191',12)),
 elbow:svg(line('M31 72L154 144L283 54',11)),
 loop:svg('<ellipse cx="169" cy="104" rx="88" ry="62" stroke="#283760" stroke-width="9" fill="none"/>')
};
module.exports={fixed,probes,line,svg};
