import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const sourcePath = path.join(projectRoot, 'INV-000.html');
const dataPath = path.join(projectRoot, 'Script', 'invitations.json');
const outputDirectory = path.join(projectRoot, 'Invitations');
const template = fs.readFileSync(sourcePath, 'utf8');
const invitees = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const tableNames = {
  1: 'JASMIN',
  2: 'ORCHIDEE',
  3: 'LYS',
  4: 'VIOLETTE',
  5: 'TOURNESOL',
  6: 'BLEUET',
  7: 'CIGALEE',
  8: 'CHRYSANTHEME',
  9: 'CINEMONE',
  10: 'JACINTHE',
  11: 'COQUELICOT',
  12: 'FRANGIPANIER',
  13: 'MIMOSA',
  14: 'ALAMANDA'
};

if (invitees.length !== 77) {
  throw new Error(`77 entrées attendues dans Script/invitations.json, ${invitees.length} trouvées.`);
}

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
  if (/^INV-\d{3}-.+\.html$/i.test(filename)) {
    fs.unlinkSync(path.join(outputDirectory, filename));
  }
}

for (const invitee of invitees) {
  const name = escapeHtml(invitee.name);
  const tableName = invitee.table == null ? 'À DÉFINIR' : tableNames[invitee.table];
  const isCouple = invitee.type === 'Couple' || Number(invitee.id) <= 63;
  const guestEyebrow = isCouple ? 'À L’ATTENTION DU COUPLE' : 'CETTE INVITATION EST POUR';

  if (!tableName) {
    throw new Error(`Nom de table manquant pour le numéro ${invitee.table}.`);
  }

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
    .replace('<title>Une célébration de l’amour — LEGACY</title>', `<title>Invitation de ${name} — LEGACY</title>`);
  fs.writeFileSync(path.join(outputDirectory, `INV-${invitee.id}.html`), html, 'utf8');
}

const readme = [
  '# Registre des invitations',
  '',
  `Répertoire des ${invitees.length} invitations. Les pages HTML personnalisées se trouvent dans le dossier \`Invitations/\`.`,
  '',
  '| N° invitation | Type | Invité(s) | Table | Téléphone / remarque du PDF |',
  '| --- | --- | --- | --- | --- |',
  ...invitees.map(({ id, name, phone, type, table }) => `| INV-${id} | ${type ?? (Number(id) <= 63 ? 'Couple' : 'Individuel')} | ${name} | ${tableNames[table] ?? 'À définir'} | ${phone} |`),
  ''
].join('\n');
fs.writeFileSync(path.join(projectRoot, 'README.md'), readme, 'utf8');

const generatedFiles = fs.readdirSync(outputDirectory).filter((filename) => /^INV-\d{3}\.html$/.test(filename));
const readmeContent = fs.readFileSync(path.join(projectRoot, 'README.md'), 'utf8');
const validationErrors = [];

if (generatedFiles.length !== invitees.length) {
  validationErrors.push(`${invitees.length} fichiers attendus, ${generatedFiles.length} trouvés`);
}

for (const invitee of invitees) {
  const filename = `INV-${invitee.id}.html`;
  const html = fs.readFileSync(path.join(outputDirectory, filename), 'utf8');
  const tableName = invitee.table == null ? 'À DÉFINIR' : tableNames[invitee.table];
  const isCouple = invitee.type === 'Couple' || Number(invitee.id) <= 63;
  const guestEyebrow = isCouple ? 'À L’ATTENTION DU COUPLE' : 'CETTE INVITATION EST POUR';
  const expectedReadmeRow = `| INV-${invitee.id} | ${isCouple ? 'Couple' : 'Individuel'} | ${invitee.name} | ${tableName} | ${invitee.phone} |`;

  if (!html.includes(`<span>${escapeHtml(invitee.name)}</span>`)) {
    validationErrors.push(`nom incorrect dans ${filename}`);
  }
  if (!html.includes(`<p class="eyebrow">${guestEyebrow}</p>`)) {
    validationErrors.push(`indication couple/individuel incorrecte dans ${filename}`);
  }
  if (!html.includes(`<strong class="guest-table-name">${tableName}</strong>`)) {
    validationErrors.push(`nom de table incorrect dans ${filename}`);
  }
  if (/guest-table-name">\d+<\/strong>/.test(html)) {
    validationErrors.push(`un numéro de table apparaît encore dans ${filename}`);
  }
  if (!readmeContent.includes(expectedReadmeRow)) {
    validationErrors.push(`ligne README incorrecte pour INV-${invitee.id}`);
  }
}

if (validationErrors.length) {
  throw new Error(validationErrors.join('\n'));
}

const coupleCount = invitees.filter((invitee) => invitee.type === 'Couple' || Number(invitee.id) <= 63).length;
console.log(`${generatedFiles.length} invitations générées et vérifiées, dont ${coupleCount} invitations pour des couples.`);
