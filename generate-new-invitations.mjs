import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const templatePath = path.join(projectRoot, 'INV-000.html');
const outputDirectory = path.join(projectRoot, 'new');
const template = fs.readFileSync(templatePath, 'utf8');

const invitees = [
  { id: '078', name: 'Francine', phone: '097 345 0408', table: 9 },
  { id: '079', name: 'Maman Clarisse', phone: '083 258 9098', table: 13 },
  { id: '080', name: 'SAME Kayembe', phone: '099 32 711 190', table: 7 },
  { id: '081', name: 'JOEL', phone: '097 67 90 314', table: 14 },
  { id: '082', name: 'MAMAN MBOMBO', phone: '099 5379 138', table: 13 },
  { id: '083', name: 'MAMAN ANNY', phone: '099 111 0807', table: 13 },
  { id: '084', name: 'PAPA ALPHONSE', phone: '082 780 4627', table: 5 },
  { id: '085', name: 'LEON MPINDA', phone: '0825310532', table: 2 },
  { id: '086', name: 'COUPLE MONSIEUR JOEL', phone: '082 9039588', table: 13 },
  { id: '087', name: 'MONSIEUR PATRICE', phone: '0972848457', table: 13 },
  { id: '088', name: 'ANGELLA', phone: '+260 77 7905165', table: 1 },
  { id: '089', name: 'GOMER BONZADI', phone: '0823839396', table: 14 },
  { id: '090', name: 'TONY BENZA', phone: '0973494888', table: 14 }
];

const tableNames = {
  1: 'TULIPE',
  2: 'GARDENIA',
  3: 'MARGUERITE',
  4: 'LAVANDE',
  5: 'IRIS',
  6: 'FREESIA',
  7: 'PIVOINE',
  8: 'ROSE',
  9: 'LOTUS',
  10: 'FLEUR D’ORANGER',
  11: 'HORTENSIA',
  12: 'MAGNOLIA',
  13: 'CAMÉLIA',
  14: 'ŒILLET'
};

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const guestSectionPattern = /    <section class="guest-section reveal"[\s\S]*?    <\/section>/;
if (!guestSectionPattern.test(template)) {
  throw new Error('La section des invités est introuvable dans INV-000.html.');
}

fs.mkdirSync(outputDirectory, { recursive: true });
for (const filename of fs.readdirSync(outputDirectory)) {
  if (/^INV-\d{3}\.html$/i.test(filename)) {
    fs.unlinkSync(path.join(outputDirectory, filename));
  }
}

for (const invitee of invitees) {
  const name = escapeHtml(invitee.name);
  const tableName = tableNames[invitee.table];
  const isCouple = invitee.name.startsWith('COUPLE ');
  const guestEyebrow = isCouple ? 'À L’ATTENTION DU COUPLE' : 'CETTE INVITATION EST POUR';
  const guestSection = `    <section class="guest-section reveal" aria-labelledby="guest-title">
      <div class="guest-frame">
        <p class="eyebrow">${guestEyebrow}</p>
        <h2 id="guest-title" class="guest-names"><span>${name}</span></h2>
        <div class="short-rule" aria-hidden="true"></div>
        <p class="guest-message">Jessica et Bonheur seraient heureux de vous accueillir pour célébrer cette journée à vos côtés.</p>
        <div class="guest-table-card" role="group" aria-label="Votre table : ${tableName}">
          <span class="guest-table-label">VOTRE TABLE</span>
          <span class="guest-table-ornament" aria-hidden="true">✳</span>
          <strong class="guest-table-name">${tableName}</strong>
        </div>
      </div>
    </section>`;

  const html = template
    .replace(guestSectionPattern, guestSection)
    .replace('<title>Une célébration de l’amour — LEGACY</title>', `<title>Invitation de ${name} — LEGACY</title>`)
    .replaceAll('href="../CSS/style.css"', 'href="../CSS/style.css"')
    .replaceAll('src="../Resources/', 'src="../Resources/')
    .replaceAll('src="../Script/', 'src="../Script/');

  fs.writeFileSync(path.join(outputDirectory, `INV-${invitee.id}.html`), html, 'utf8');
}

console.log(`${invitees.length} invitations créées dans new/ (INV-078 à INV-090).`);
