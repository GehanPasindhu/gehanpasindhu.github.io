#!/usr/bin/env node
// Static site builder (no dependencies). Usage: node build.js
// Renders components from data/*.json into src/index.template.html -> index.html
const fs = require('fs');
const path = require('path');

const root = __dirname;
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const data = (name) => JSON.parse(read(`data/${name}.json`));

// ---- Shared registries: define once, reference by id everywhere ----

const tech = data('tech');   // id -> chip label
const links = data('links'); // id -> { href, label }
const facts = data('facts'); // {{token}} -> value, usable in any text

const lookup = (reg, kind) => (id) => {
  if (!(id in reg)) throw new Error(`Unknown ${kind} id: "${id}"`);
  return reg[id];
};
const getTech = lookup(tech, 'tech');
const getLink = (l) => {
  const id = typeof l === 'string' ? l : l.ref;
  const base = lookup(links, 'link')(id);
  return typeof l === 'string' ? base : { ...base, ...l };
};
const fill = (html) =>
  html.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in facts)) throw new Error(`Unknown fact token: {{${k}}}`);
    return facts[k];
  });

// ---- Components (data values are trusted HTML, entities already escaped) ----

const Chip = (id) => `<span class="chip">${getTech(id)}</span>`;
const Chips = (items) => `<div class="chips">${items.map(Chip).join('')}</div>`;

const ExternalLink = (l) => {
  const { href, label } = getLink(l);
  return `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
};

const Stat = ({ attrs, value, label }) =>
  `<div><b${attrs ? ' ' + attrs : ''}>${value}</b>${label}</div>`;

const Job = (j) => `<article class="job">
        <div class="when">${j.when}</div>
        <div>
          <h3>${j.title}</h3>
          <div class="org">${j.org}</div>
          <p>${j.summary}</p>${
  j.highlights.length
    ? `
          <details class="more" open>
            <summary>Highlights</summary>
            <ul>
${j.highlights.map((h) => `              <li>${h}</li>`).join('\n')}
            </ul>
          </details>`
    : ''
}${j.chips.length ? `\n          ${Chips(j.chips)}` : ''}
        </div>
      </article>`;

const Project = (p) => `<article class="card${p.feature ? ' feature' : ''}" data-tags="${p.tags}">
        <span class="kind">${p.kind}</span>
        <h3>${p.title}</h3>
        <div class="for">${p.for}</div>
        <p>${p.summary}</p>${
  p.features.length
    ? `
        <div class="ftr">
${p.features.map((f) => `          <div><strong>${f.name}</strong><span>${f.text}</span></div>`).join('\n')}
        </div>`
    : ''
}${
  p.facts.length
    ? `
        <div class="facts">
${p.facts.map((f) => `          <div><b>${f.value}</b>${f.text}</div>`).join('\n')}
        </div>`
    : ''
}${p.chips.length ? `\n        ${Chips(p.chips)}` : ''}${
  p.links.length === 1
    ? `\n        <div class="links">${ExternalLink(p.links[0])}</div>`
    : p.links.length
      ? `\n        <div class="links">\n${p.links.map((l) => `          ${ExternalLink(l)}`).join('\n')}\n        </div>`
      : ''
}
      </article>`;

const SkillRow = ({ group, items }) =>
  `<dt>${group}</dt><dd>${items.map(Chip).join('')}</dd>`;

const InfoRow = (cls) => ({ left, right }) =>
  `<div><span>${left}</span><span${cls ? ` class="${cls}"` : ''}>${right}</span></div>`;

// ---- Build ----

const join = (items, render, indent) =>
  items.map(render).join('\n' + indent);

const edu = data('education');
const slots = {
  stats: join(data('stats'), Stat, '    '),
  jobs: join(data('jobs'), Job, '      '),
  projects: data('projects').map(Project).join('\n\n      '),
  skills: join(data('skills'), SkillRow, '          '),
  education: join(edu.education, InfoRow('yr'), '          '),
  languages: join(edu.languages, InfoRow(''), '          '),
  social: join(data('social'), ExternalLink, '      '),
};

let html = read('src/index.template.html');
for (const [name, out] of Object.entries(slots)) {
  const marker = `<!-- @${name} -->`;
  if (!html.includes(marker)) throw new Error(`Missing marker ${marker} in template`);
  html = html.replace(marker, () => out);
}

fs.writeFileSync(path.join(root, 'index.html'), fill(html));
console.log('Built index.html');
