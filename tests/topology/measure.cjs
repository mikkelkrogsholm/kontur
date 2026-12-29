'use strict';

const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const fixtures = require('./fixtures.cjs');
const {inspect, limits} = require('./topology.cjs');

const [engine, folder] = process.argv.slice(2);
assert.ok(['chromium', 'firefox', 'webkit'].includes(engine) && folder,
  'Run from the Kontur checkout with node /path/to/panel/measure.cjs chromium /path/to/evidence');
const kontur = process.cwd();
const app = path.resolve(folder, 'Kontur.html');
assert.ok(fs.existsSync(app), 'Missing offline app at ' + app);
const dir = path.resolve(folder, 'topology');
const {trace} = require(path.join(kontur, 'experiments/precision/bench.cjs'));
const playwright = require(require.resolve('playwright-core', {paths: [kontur]}));
const digest = data => createHash('sha256').update(data).digest('hex');
const pngURL = data => 'data:image/png;base64,' + data.toString('base64');

async function contactSheet(page, cells) {
  await page.setViewportSize({width: 1160, height: 900});
  await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8">
    <title>Kontur topology panel</title>
    <style>
      * { box-sizing: border-box }
      body { margin: 0; padding: 28px; background: #edf0f3; color: #233143;
        font: 16px system-ui, sans-serif }
      h1 { margin: 0 0 16px; font-size: 25px }
      main { display: grid; grid-template-columns: 220px 1fr 1fr; gap: 14px; align-items: center }
      header { font-weight: 650 }
      strong { display: block; margin-bottom: 6px }
      small { display: block; margin-bottom: 4px }
      img { display: block; width: 100%; background: #fff; border-radius: 6px }
    </style>
    <h1>Kontur topology panel</h1>
    <main><span></span><header>Raster input</header><header>Downloaded SVG</header></main>`);
  await page.evaluate(async rows => {
    const grid = document.querySelector('main');
    const pending = [];
    const append = (parent, tag, content) => {
      const element = document.createElement(tag);
      element.textContent = content;
      parent.append(element);
      return element;
    };
    for (const {name, input, rendered, topology} of rows) {
      const caption = append(grid, 'div', '');
      append(caption, 'strong', name);
      for (const [label, region] of [['Components', topology.components], ['Holes', topology.holes]]) {
        append(caption, 'small', label + ' ' + region.input + ' → ' + region.output +
          ' · ' + region.matched + ' matched');
      }
      append(caption, 'small', 'Junctions ' + topology.junctions.output + '/' + topology.junctions.expected);
      append(caption, 'small', 'Independently removable arms ' + topology.editability.individuallyRemovableArms);
      for (const [index, data] of [input, rendered].entries()) {
        const image = append(grid, 'img', '');
        image.src = data;
        image.alt = name + (index ? ' SVG rendering' : ' input');
        pending.push(image.decode());
      }
    }
    await Promise.all(pending);
  }, cells);
  await page.screenshot({path: path.join(dir, 'contact-sheet.png'), fullPage: true});
}

async function run() {
  fs.mkdirSync(dir, {recursive: true});
  const browser = await playwright[engine].launch();
  try {
    const rows = {};
    const cells = [];
    const page = await browser.newPage();
    for (const [id, fixture] of Object.entries(fixtures)) {
      const source = fs.readFileSync(path.join(__dirname, 'fixtures', id + '.svg'));
      const png = execFileSync('rsvg-convert', [], {input: source});
      const input = path.join(dir, id + '.png');
      fs.writeFileSync(input, png);
      fs.writeFileSync(path.join(dir, id + '.source.svg'), source);
      const row = await trace(browser, app, dir, {input, id});
      const output = fs.readFileSync(path.join(dir, id + '.svg'), 'utf8');
      const result = await page.evaluate(inspect, {
        input: pngURL(png), output, junctions: fixture.junctions, limits
      });
      const {topology} = result;
      const badFixture = topology.features.find(feature => !feature.input.intact);
      assert.ok(!badFixture, id + ' fixture junction mismatch ' + JSON.stringify(badFixture?.input));
      const rendered = Buffer.from(result.png, 'base64');
      fs.writeFileSync(path.join(dir, id + '.rendered.png'), rendered);
      rows[id] = {...row, sourceSha256: digest(source), inputSha256: digest(png), topology};
      cells.push({name: fixture.name, input: pngURL(png), rendered: pngURL(rendered), topology});
      console.log(id, 'topology', JSON.stringify({
        components: topology.components, holes: topology.holes, junctions: topology.junctions,
        editability: topology.editability
      }));
    }
    fs.writeFileSync(path.join(dir, 'metrics.json'), JSON.stringify(rows, null, 2) + '\n');
    await contactSheet(page, cells);
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
