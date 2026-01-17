// supabase-client.js - Version définitive corrigée

// Vérification que le CDN a bien chargé la variable globale "supabase" (minuscule !)
if (typeof supabase === 'undefined') {
  console.error("Supabase n'est PAS chargé depuis le CDN. Vérifie : 1) connexion Internet, 2) le <script> CDN dans index.html, 3) pas de bloqueur pub.");
} else {
  const SUPABASE_URL = 'https://fqcohywpccmgontplgpf.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZxY29oeXdwY2NtZ29udHBsZ3BmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg2NTM3MDMsImV4cCI6MjA4NDIyOTcwM30.aenpuDKbNcETCNJj0FjBG6_G8JZXOXLgjPTFNpQaDdA';

  // Création du client avec la variable globale "supabase"
  window.supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  console.log("Supabase initialisé CORRECTEMENT !");
  console.log("Client Supabase :", window.supabase); // doit afficher un objet
}