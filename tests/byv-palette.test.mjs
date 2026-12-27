import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = name => readFileSync(new URL('../site/'+name, import.meta.url),'utf8');
const themes = [
  {
    "base": "#090a19",
    "panel": "#15172d",
    "line": "#393c59",
    "ink": "#fafaff",
    "soft": "#cccee4",
    "accent": "#d39aff",
    "blue": "#489aff",
    "purple": "#ac53ff",
    "gold": "#ffbf32"
  },
  {
    "base": "#f4f3ff",
    "panel": "white",
    "line": "#dfdfef",
    "ink": "#101342",
    "soft": "#474962",
    "accent": "#6920c9",
    "blue": "#155be6",
    "purple": "#8611e7",
    "gold": "#ac6200"
  }
];
const frames = ["communication-comics.html","lesson12.html","lesson110.html","lesson21.html","lesson27.html","lesson28.html","lesson19.html","lesson18.html","lesson17.html","lesson16.html","lesson15.html","lesson14.html","finding-your-voice.html","locker55.html","why-speak-now.html","two-voices.html"];
test('The six modules use the shared Build Your Voice palette', () => {
  const {placements} = JSON.parse(read('data/learn/index.json'));
  assert.equal(new Set(placements.map(p => p.lesson)).size,52);
  assert.equal(new Set(placements.map(p => p.lesson.split('-')[0])).size,6);
  assert.ok(read('index.html').includes('css/theme-prism.css'));
  for(const {lesson} of placements) {
    const source=read('data/learn/'+lesson+'.json');
    assert.doesNotMatch(source,/--app-bg:|--bg:|<style/i,lesson);
  }
  const palette=read('css/byv-palette.css');
  const shell=read('css/theme-prism.css');
  const legacy=read('css/module-one.css');
  for(const css of [shell,legacy]) assert.ok(css.startsWith('@import url("./byv-palette.css")'));
  for(const token of ['app-bg: var(--byv-base)','app-surface: var(--byv-panel)','app-ink: var(--byv-ink)','app-line: var(--byv-line)','pz-btn: var(--byv-button)']) assert.equal(shell.split('--'+token).length,3,token);
  for (const [i,theme] of themes.entries()){
    const block=palette.split('}')[i===0?1:0];
    for(const [key,value] of Object.entries(theme)) assert.ok(block.includes('--byv-'+key+': '+value+';'),key);
  }
  for(const path of frames){
    const html=read(path);
    if (path==='locker55.html') assert.ok(html.includes('syncLockerPalette'));
    if(html.includes('css/module-one.css')) {
      assert.match(html,/<body class="m1-sheet/,path);
    } else {
      assert.ok(html.includes('css/byv-palette.css'),path);
      for(const key of ['base','panel','ink','line']) assert.ok(html.split('var(--byv-'+key+')').length>=3,path+' '+key);
    }
  }
});
