const searchInput = document.getElementById('searchInput');
const resultsList = document.getElementById('resultsList');
const resultsCount = document.getElementById('resultsCount');
const prevPage = document.getElementById('prevPage');
const nextPage = document.getElementById('nextPage');
const pageInfo = document.getElementById('pageInfo');
const modal = document.getElementById('wordModal');
const closeModalBtn = document.querySelector('.close-modal');

let currentPage = 1;
const perPage = 20; // plus d'entrées par page pour ressembler à un livre
let currentLetter = null;
let currentSearch = '';

// Générer alphabet
const alphabet = 'A B Ɓ C D Ɗ E F G H I J K L M N Ŋ Ñ O P Q R S T U V W X Y Ƴ Z'.split(' ');
const alphabetDiv = document.getElementById('alphabet');
alphabet.forEach(letter => {
  const link = document.createElement('a');
  link.href = '#';
  link.textContent = letter;
  link.dataset.letter = letter;
  link.onclick = e => {
    e.preventDefault();
    currentLetter = letter;
    currentPage = 1;
    loadWords();
  };
  alphabetDiv.appendChild(link);
});









let activeLetterElement = null;

// Générer alphabet (avec gestion active)
alphabet.forEach(letter => {
  const link = document.createElement('a');
  link.href = '#';
  link.textContent = letter;
  link.dataset.letter = letter;
  link.onclick = e => {
    e.preventDefault();
    currentLetter = letter;
    currentPage = 1;
    loadWords();
    // Mettre à jour visuellement la lettre active
    if (activeLetterElement) activeLetterElement.classList.remove('active');
    link.classList.add('active');
    activeLetterElement = link;
  };
  alphabetDiv.appendChild(link);
});

// Bouton "Tous" pour réinitialiser
document.getElementById('resetFilter').onclick = () => {
  currentLetter = null;
  currentPage = 1;
  if (activeLetterElement) activeLetterElement.classList.remove('active');
  activeLetterElement = null;
  loadWords();
};

// Mise à jour automatique de la lettre active selon le premier mot affiché
function updateActiveLetterFromFirstWord(words) {
  if (!words?.length || currentLetter) return; // déjà filtré ou pas de mots

  const firstLetter = words[0].mot_pulaar.charAt(0).toUpperCase();
  const link = Array.from(alphabetDiv.children).find(a => a.dataset.letter === firstLetter);
  if (link) {
    if (activeLetterElement) activeLetterElement.classList.remove('active');
    link.classList.add('active');
    activeLetterElement = link;
  }
}















// Charger mots
async function loadWords() {
  let query = supabase
    .from('mot')
    .select('*', { count: 'exact' })
    .range((currentPage-1)*perPage, currentPage*perPage - 1)
    .order('mot_pulaar', { ascending: true }); // tri alphabétique comme un dico

  if (currentLetter) query = query.ilike('mot_pulaar', `${currentLetter}%`);
  if (currentSearch) {
    query = query.or(`mot_pulaar.ilike.%${currentSearch}%,definition_en.ilike.%${currentSearch}%`);
  }

  const { data, count, error } = await query;
  if (error) return console.error(error);

  displayWords(data);
  resultsCount.textContent = `${count || 0} entrée(s)`;
  pageInfo.textContent = `Page ${currentPage}`;
  prevPage.disabled = currentPage === 1;
  nextPage.disabled = currentPage * perPage >= (count || 0);
 // Mettre à jour la lettre active selon le premier mot
  updateActiveLetterFromFirstWord(data);
}

// Affichage style livre
function displayWords(words) {
  resultsList.innerHTML = '';
  if (!words?.length) {
    document.getElementById('emptyState').style.display = 'block';
    return;
  }
  document.getElementById('emptyState').style.display = 'none';

  words.forEach(word => {
    const entry = document.createElement('div');
    entry.className = 'entry';
    entry.innerHTML = `
      <div class="entry-header">
        <strong>${word.mot_pulaar}</strong>
        <span class="pron">/${word.prononciation || '—'}/</span>
        <span class="nature">${word.type_mot}</span>
      </div>
      
      <div class="definition-line">
        <div class="definition">${word.definition_pulaar || word.definition_en || '—'}</div>
        ${(word.exemple_pulaar || word.exemple_en) ? `
          <span class="example-toggle">
            <span class="toggle-arrow" id="toggle-${word.id}">🔻</span>
          </span>
        ` : ''}
      </div>
      
      <div id="ex-${word.id}" class="example">${word.exemple_pulaar || word.exemple_en || '—'}</div>
    `;
    entry.onclick = () => showWordDetail(word.id); // modal sur clic ligne

    // Toggle exemple avec flèche
    const toggle = entry.querySelector(`#toggle-${word.id}`);
    const exDiv = entry.querySelector(`#ex-${word.id}`);
    if (toggle && exDiv && (word.exemple_pulaar || word.exemple_en)) {
      toggle.onclick = e => {
        e.stopPropagation(); // empêche modal
        const isOpen = exDiv.classList.toggle('visible');
        toggle.textContent = isOpen ? '↑' : '↓';
        toggle.textContent = isOpen ? '🔺' : '🔻';
        toggle.classList.toggle('open', isOpen);
      };
    }

    resultsList.appendChild(entry);
  });
}

// Modal détail (à enrichir plus tard avec tables spécifiques)
async function showWordDetail(id) {
  const { data: word } = await supabase.from('mot').select('*').eq('id', id).single();
  if (!word) return;

  document.getElementById('modalTitle').textContent = word.mot_pulaar;
  document.getElementById('modalPrononciation').textContent = word.prononciation ? `//${word.prononciation}//` : '';
  document.getElementById('modalNature').textContent = word.type_mot;

  document.getElementById('modalDefPulaar').textContent = word.definition_pulaar || '—';
  document.getElementById('modalDefEn').textContent = word.definition_en || '—';

  const exPulaar = document.getElementById('modalExPulaar');
  const togglePulaar = document.getElementById('toggleExPulaar');
  if (word.exemple_pulaar) {
    exPulaar.textContent = word.exemple_pulaar;
    togglePulaar.style.display = 'inline';
  } else {
    togglePulaar.style.display = 'none';
  }

  const exEn = document.getElementById('modalExEn');
  const toggleEn = document.getElementById('toggleExEn');
  if (word.exemple_en) {
    exEn.textContent = word.exemple_en;
    toggleEn.style.display = 'inline';
  } else {
    toggleEn.style.display = 'none';
  }

  // Toggle exemples
  togglePulaar.onclick = () => exPulaar.classList.toggle('hidden') ? exPulaar.classList.add('visible') : exPulaar.classList.remove('visible');
  toggleEn.onclick = () => exEn.classList.toggle('hidden') ? exEn.classList.add('visible') : exEn.classList.remove('visible');

  // Relations (synonymes)
  const { data: relations } = await supabase
    .from('relation_mot')
    .select('*, mot!mot_id_2 (mot_pulaar)')
    .eq('mot_id_1', id)
    .eq('type_relation', 'synonyme');

  const list = document.getElementById('synonymesList');
  list.innerHTML = relations?.map(r => `<li>${r.mot.mot_pulaar}</li>`).join('') || '<li>Aucun mot lié</li>';

  modal.style.display = 'flex';
}

closeModalBtn.onclick = () => modal.style.display = 'none';
window.onclick = e => { if (e.target === modal) modal.style.display = 'none'; };

// Recherche live
searchInput.addEventListener('input', debounce(() => {
  currentSearch = searchInput.value.trim();
  currentPage = 1;
  loadWords();
}, 400));

prevPage.onclick = () => { currentPage--; loadWords(); };
nextPage.onclick = () => { currentPage++; loadWords(); };

// Démarrage
loadWords();

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}