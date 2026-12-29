'use strict';

const limits = {
  alpha: 128,
  minRegionArea: 4,
  regionIoU: 0.5,
  probeRadius: 2,
  hubRadius: 13
};

// Runs in a browser with the original PNG and the downloaded SVG as images.
async function inspect({input, output, junctions, limits}) {
  const decode = async url => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  };
  const source = await decode(input);
  const {naturalWidth: width, naturalHeight: height} = source;
  const canvas = Object.assign(document.createElement('canvas'), {width, height});
  const context = canvas.getContext('2d', {willReadFrequently: true});
  const pixelCount = width * height;
  const frame = [0, 0, width - 1, height - 1];
  const directions = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];

  function raster(image) {
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const rgba = context.getImageData(0, 0, width, height).data;
    const mask = new Uint8Array(pixelCount);
    for (let i = 0; i < pixelCount; i++) {
      mask[i] = Number(rgba[i * 4 + 3] >= limits.alpha);
    }
    return mask;
  }

  async function render(svg) {
    const url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
    try {
      return raster(await decode(url));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function label(mask, value, bounds, neighbors) {
    const [left, top, right, bottom] = bounds;
    const labels = new Int32Array(pixelCount);
    const queue = new Int32Array(pixelCount);
    const regions = [null];
    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        const first = y * width + x;
        if (labels[first] || mask[first] !== value) continue;
        const id = regions.length;
        let head = 0;
        let tail = 1;
        let reachesBorder = false;
        labels[first] = id;
        queue[0] = first;
        while (head < tail) {
          const pixel = queue[head++];
          const column = pixel % width;
          const row = Math.floor(pixel / width);
          reachesBorder ||= column === left || column === right || row === top || row === bottom;
          for (const [dx, dy] of neighbors) {
            const nx = column + dx;
            const ny = row + dy;
            if (nx < left || nx > right || ny < top || ny > bottom) continue;
            const next = ny * width + nx;
            if (labels[next] || mask[next] !== value) continue;
            labels[next] = id;
            queue[tail++] = next;
          }
        }
        regions.push({area: tail, reachesBorder});
      }
    }
    return {labels, regions};
  }

  function regionDiff(original, rendered, value) {
    const neighbors = value === 1 ? directions : directions.slice(0, 4);
    const labelsIn = label(original, value, frame, neighbors);
    const labelsOut = label(rendered, value, frame, neighbors);
    const accepted = region => region && region.area >= limits.minRegionArea &&
      (value === 1 || !region.reachesBorder);
    const input = labelsIn.regions.filter(accepted).length;
    const output = labelsOut.regions.filter(accepted).length;
    const intersections = new Map();
    for (let i = 0; i < pixelCount; i++) {
      const a = labelsIn.labels[i];
      const b = labelsOut.labels[i];
      if (!accepted(labelsIn.regions[a]) || !accepted(labelsOut.regions[b])) continue;
      const key = a * labelsOut.regions.length + b;
      intersections.set(key, (intersections.get(key) || 0) + 1);
    }
    const matches = [];
    for (const [key, area] of intersections) {
      const a = Math.floor(key / labelsOut.regions.length);
      const b = key % labelsOut.regions.length;
      const iou = area / (labelsIn.regions[a].area + labelsOut.regions[b].area - area);
      if (iou >= limits.regionIoU) matches.push({a, b, iou});
    }
    matches.sort((a, b) => b.iou - a.iou);
    const matchedInput = new Set();
    const matchedOutput = new Set();
    for (const {a, b} of matches) {
      if (matchedInput.has(a) || matchedOutput.has(b)) continue;
      matchedInput.add(a);
      matchedOutput.add(b);
    }
    const matched = matchedInput.size;
    return {input, output, matched, missing: input - matched, extra: output - matched};
  }

  function probe(indices, [cx, cy]) {
    const radius = limits.probeRadius;
    let nearest = 0;
    let distance = radius ** 2 + 1;
    for (let y = Math.max(0, cy - radius); y <= Math.min(height - 1, cy + radius); y++) {
      for (let x = Math.max(0, cx - radius); x <= Math.min(width - 1, cx + radius); x++) {
        const candidate = indices[y * width + x];
        const delta = (x - cx) ** 2 + (y - cy) ** 2;
        if (candidate && delta <= radius ** 2 && delta < distance) {
          nearest = candidate;
          distance = delta;
        }
      }
    }
    return nearest;
  }

  function readJunction(mask, {center, window, arms}, verifyDegree = true) {
    const {labels} = label(mask, 1, window, directions);
    const hub = probe(labels, center);
    const endpoints = arms.map(({tip, guard}) => ({
      tip,
      guard,
      ink: Boolean(probe(mask, tip)),
      guardClear: !probe(mask, guard),
      connected: Boolean(hub && probe(labels, tip) === hub)
    }));
    const present = endpoints.filter(({ink, guardClear}) => ink && guardClear).length;
    const connected = endpoints.filter(arm => arm.connected).length;
    let separateArms = null;
    if (verifyDegree) {
      const cut = mask.slice();
      const [x, y] = center;
      const radius = limits.hubRadius;
      for (let row = y - radius; row <= y + radius; row++) {
        for (let column = x - radius; column <= x + radius; column++) {
          if ((column - x) ** 2 + (row - y) ** 2 <= radius ** 2) cut[row * width + column] = 0;
        }
      }
      const cutLabels = label(cut, 1, window, directions).labels;
      separateArms = new Set(arms.map(({tip}) => probe(cutLabels, tip)).filter(Boolean)).size;
    }
    const intact = present === arms.length && connected === arms.length && separateArms === arms.length;
    return {hub: Boolean(hub), present, connected, separateArms, intact, endpoints};
  }

  const original = raster(source);
  const rendered = await render(output);
  const png = canvas.toDataURL('image/png').split(',')[1];
  const components = regionDiff(original, rendered, 1);
  const holes = regionDiff(original, rendered, 0);
  const features = junctions.map(junction => ({
    id: junction.id, kind: junction.kind, center: junction.center,
    input: readJunction(original, junction), output: readJunction(rendered, junction),
    edits: []
  }));
  const root = new DOMParser().parseFromString(output, 'image/svg+xml').documentElement;
  const vectors = [...root.querySelectorAll('path, circle, ellipse, rect, line, polyline, polygon')].filter(
    element => !element.closest('defs, clipPath, mask, pattern, marker, symbol')
  );
  const stroked = vectors.filter(element => {
    const stroke = element.getAttribute('stroke') ?? element.closest('[stroke]')?.getAttribute('stroke');
    return stroke && stroke !== 'none';
  });
  const widthProfiles = vectors.filter(element => element.matches('[data-centerline][data-widths]'));
  const targets = features.flatMap((feature, index) => feature.output.intact ? [index] : []);
  if (targets.length) {
    for (const [index, vector] of vectors.entries()) {
      // Remove one export object and render the complete SVG again.
      const parent = vector.parentNode;
      const sibling = vector.nextSibling;
      vector.remove();
      const edited = await render(new XMLSerializer().serializeToString(root));
      parent.insertBefore(vector, sibling);
      for (const target of targets) {
        const junction = junctions[target];
        const removedArms = junction.arms.flatMap(({tip}, arm) => probe(edited, tip) ? [] : [arm + 1]);
        if (!removedArms.length || removedArms.length === junction.arms.length) continue;
        const after = readJunction(edited, junction, false);
        if (!after.hub || after.connected !== junction.arms.length - removedArms.length) continue;
        const [left, top, right, bottom] = junction.window;
        let changedOutsideWindow = 0;
        for (let i = 0; i < pixelCount; i++) {
          if (edited[i] === rendered[i]) continue;
          const x = i % width;
          const y = Math.floor(i / width);
          if (x < left || x > right || y < top || y > bottom) changedOutsideWindow++;
        }
        features[target].edits.push({
          vector: index + 1, element: vector.localName, removedArms, changedOutsideWindow
        });
      }
    }
  }

  const expected = junctions.reduce((sum, junction) => sum + junction.arms.length, 0);
  const sumField = (side, field) => features.reduce((sum, feature) => sum + feature[side][field], 0);
  const junctionCount = side => features.filter(feature => feature[side].intact).length;
  return {
    png, topology: {
      components, holes,
      endpoints: {expected, input: sumField('input', 'present'), output: sumField('output', 'present')},
      connections: {expected, input: sumField('input', 'connected'), output: sumField('output', 'connected')},
      junctions: {expected: junctions.length, input: junctionCount('input'), output: junctionCount('output')},
      features,
      editability: {
        vectorElements: vectors.length,
        strokedElements: stroked.length,
        widthProfiles: widthProfiles.length,
        intactBranchJunctionsWithSelectiveEdit: features.filter(({edits}) => edits.length).length,
        intactBranchJunctionsWithLocalEdit: features.filter(({edits}) =>
          edits.some(edit => edit.changedOutsideWindow === 0)).length,
        individuallyRemovableArms: features.reduce((sum, {edits}) => sum +
          new Set(edits.filter(edit => edit.removedArms.length === 1 && edit.changedOutsideWindow === 0)
            .map(edit => edit.removedArms[0])).size, 0)
      }
    }
  };
}
module.exports = {inspect, limits};
