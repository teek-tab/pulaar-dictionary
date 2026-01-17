// main.js - Fonctions communes à toute l'app

// Fermeture modal au clic extérieur ou sur close
document.addEventListener('click', function(e) {
  const modal = document.getElementById('wordModal');
  if (modal && e.target === modal) {
    modal.style.display = 'none';
  }
});

// Toggle dark mode (optionnel mais sympa)
const themeToggle = document.querySelector('#themeToggle'); // ajoute un bouton dans header si tu veux
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  });
}

// Charger thème sauvegardé
if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.classList.add('dark');
}

// Loader global (optionnel : masque pendant chargement)
function showLoader() {
  document.body.classList.add('loading');
}
function hideLoader() {
  document.body.classList.remove('loading');
}

// main.js (ajoute à la fin)

// État utilisateur
let currentUser = null;

// Vérifier si déjà connecté au chargement
supabase.auth.getUser().then(({ data }) => {
  if (data.user) {
    currentUser = data.user;
    updateUserUI();
  }
});

// Mise à jour interface utilisateur
function updateUserUI() {
  const status = document.getElementById('userStatus');
  const loginBtn = document.getElementById('loginBtn');
  const registerBtn = document.getElementById('registerBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const contribForm = document.getElementById('contributionForm');

  if (currentUser) {
    status.textContent = `Connecté : ${currentUser.email || currentUser.user_metadata?.username || 'Utilisateur'}`;
    loginBtn.style.display = 'none';
    registerBtn.style.display = 'none';
    logoutBtn.style.display = 'inline';
    contribForm.style.display = 'block';
  } else {
    status.textContent = 'Non connecté';
    loginBtn.style.display = 'inline';
    registerBtn.style.display = 'inline';
    logoutBtn.style.display = 'none';
    contribForm.style.display = 'none';
  }
}

// Ouvrir modal connexion
document.getElementById('loginBtn').onclick = () => {
  document.getElementById('loginModal').style.display = 'flex';
};

// Ouvrir modal inscription
document.getElementById('registerBtn').onclick = () => {
  document.getElementById('registerModal').style.display = 'flex';
};

// Déconnexion
document.getElementById('logoutBtn').onclick = async () => {
  await supabase.auth.signOut();
  currentUser = null;
  updateUserUI();
};

// Connexion
document.getElementById('loginForm').onsubmit = async e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return alert("Erreur : " + error.message);

  currentUser = data.user;
  updateUserUI();
  document.getElementById('loginModal').style.display = 'none';
  alert("Connecté !");
};

// Inscription
document.getElementById('registerForm').onsubmit = async e => {
  e.preventDefault();
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const username = document.getElementById('registerUsername').value;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username } } // stocke le username
  });

  if (error) return alert("Erreur : " + error.message);

  alert("Inscription réussie ! Vérifie ton email pour confirmer.");
  document.getElementById('registerModal').style.display = 'none';
};

// Mot de passe oublié
document.getElementById('forgotPassword').onclick = async e => {
  e.preventDefault();
  const email = prompt("Entre ton email pour recevoir un lien de réinitialisation :");
  if (!email) return;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + '/reset-password.html' // crée cette page plus tard si besoin
  });

  alert(error ? "Erreur : " + error.message : "Lien envoyé ! Vérifie ta boîte mail.");
};

// Ajouter/corriger un mot (exemple basique)
document.getElementById('wordForm').onsubmit = async e => {
  e.preventDefault();
  if (!currentUser) return alert("Connecte-toi d'abord !");

  const data = {
    mot_pulaar: document.getElementById('motPulaar').value,
    prononciation: document.getElementById('prononciation').value,
    type_mot: document.getElementById('typeMot').value,
    definition_pulaar: document.getElementById('defPulaar').value,
    definition_en: document.getElementById('defEn').value,
    exemple_pulaar: document.getElementById('exPulaar').value,
    exemple_en: document.getElementById('exEn').value,
    ajoute_par: currentUser.id
  };

  const { error } = await supabase.from('mot').insert([data]);
  if (error) return alert("Erreur : " + error.message);

  alert("Mot ajouté/corrigé ! Il sera visible après vérification.");
  document.getElementById('wordForm').reset();
};