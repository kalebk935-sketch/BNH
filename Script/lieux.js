function createVenueElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createVenueDetail(label, value) {
  const detail = createVenueElement('div', 'day-program-detail');
  detail.append(
    createVenueElement('span', 'fact-label', label),
    createVenueElement('span', '', value)
  );
  return detail;
}

function createProgramCard(category, place, details) {
  const card = createVenueElement('article', 'day-program-card');
  card.append(
    createVenueElement('p', 'eyebrow', category),
    createVenueElement('h3', 'venue-name', place.name)
  );
  details.forEach((detail) => card.append(createVenueDetail(detail.label, detail.value)));
  return card;
}

document.querySelectorAll('.program-section').forEach((section) => section.remove());

document.querySelectorAll('.venue-section[data-venue]').forEach((section) => {
  const programKey = section.dataset.venue;
  const program = window.INVITATION_DAY_PROGRAMS[programKey];

  if (!program) {
    console.error(`Aucun programme du jour n’est configuré pour « ${programKey} ».`);
    const error = createVenueElement('p', 'venue-error', 'Le programme du jour de cette invitation n’est pas disponible.');
    error.setAttribute('role', 'alert');
    section.append(error);
    return;
  }

  const heading = createVenueElement('div', 'section-heading');
  heading.append(
    createVenueElement('p', 'eyebrow', 'LE GRAND JOUR'),
    createVenueElement('h2', '', 'Programme du jour')
  );
  heading.lastElementChild.id = 'venue-title';

  const places = createVenueElement('div', 'venue-details day-program-frame');
  places.append(
    createProgramCard('CÉRÉMONIE CIVILE', program.civil, [
      { label: 'DATE', value: program.civil.date },
      { label: 'LIEU', value: program.civil.address },
      { label: 'HEURE', value: program.civil.time }
    ]),
    createProgramCard('ÉGLISE', program.church, [
      { label: 'DATE', value: program.church.date },
      { label: 'ADRESSE', value: program.church.address },
      { label: 'HEURE', value: program.church.time },
      { label: 'ARRÊT', value: program.church.stop },
      { label: 'REPÈRE', value: program.church.reference }
    ]),
    createProgramCard('SALLE', program.reception, [
      { label: 'DATE', value: program.reception.date },
      { label: 'ADRESSE', value: program.reception.address },
      { label: 'ENTRÉE', value: program.reception.entry }
    ])
  );

  section.replaceChildren(heading, places);
});
