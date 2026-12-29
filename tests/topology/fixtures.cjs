'use strict';

module.exports = {
  cursive: {
    name: 'Cursive study',
    junctions: [{
      id: 'flourish-tee', kind: 'T', center: [251, 222], window: [140, 200, 358, 283],
      arms: [
        {tip: [163, 217], guard: [153, 217]},
        {tip: [335, 221], guard: [345, 221]},
        {tip: [246, 275], guard: [245, 285]}
      ]
    }]
  },
  botanical: {
    name: 'Botanical branches',
    junctions: [{
      id: 'seedling-fork', kind: 'Y', center: [80, 265], window: [38, 212, 119, 306],
      arms: [
        {tip: [54, 234], guard: [45, 230]},
        {tip: [105, 229], guard: [109, 220]},
        {tip: [79, 288], guard: [79, 298]}
      ]
    }]
  },
  calligraphy: {
    name: 'Calligraphy and swashes',
    junctions: [{
      id: 'swash-tee', kind: 'T', center: [365, 245], window: [288, 228, 469, 311],
      arms: [
        {tip: [303, 247], guard: [293, 249]},
        {tip: [449, 239], guard: [459, 237]},
        {tip: [362, 287], guard: [363, 297]}
      ]
    }]
  },
  ornament: {
    name: 'Geometric ornament',
    junctions: [
      {
        id: 'medallion-fork', kind: 'Y', center: [260, 160], window: [187, 116, 333, 249],
        arms: [
          {tip: [199, 125], guard: [190, 120]},
          {tip: [321, 125], guard: [330, 120]},
          {tip: [260, 237], guard: [260, 247]}
        ]
      },
      {
        id: 'left-pendant-tee', kind: 'T', center: [64, 194], window: [12, 179, 116, 259],
        arms: [
          {tip: [26, 194], guard: [16, 194]},
          {tip: [102, 194], guard: [112, 194]},
          {tip: [64, 248], guard: [64, 258]}
        ]
      },
      {
        id: 'right-pendant-tee', kind: 'T', center: [456, 194], window: [404, 179, 508, 259],
        arms: [
          {tip: [418, 194], guard: [408, 194]},
          {tip: [494, 194], guard: [504, 194]},
          {tip: [456, 248], guard: [456, 258]}
        ]
      }
    ]
  },
  'mixed-sketch': {
    name: 'Mixed architectural sketch',
    junctions: [
      {
        id: 'bare-tree-fork', kind: 'Y', center: [82, 174], window: [34, 111, 130, 238],
        arms: [
          {tip: [50, 126], guard: [45, 117]},
          {tip: [115, 129], guard: [121, 121]},
          {tip: [71, 225], guard: [68, 235]}
        ]
      },
      {
        id: 'roadside-tee', kind: 'T', center: [435, 162], window: [380, 140, 503, 223],
        arms: [
          {tip: [390, 163], guard: [380, 163]},
          {tip: [486, 156], guard: [496, 154]},
          {tip: [444, 213], guard: [447, 222]}
        ]
      }
    ]
  }
};
