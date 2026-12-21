// Configuração pública do app web do Firebase (projeto mesa-one-piece). Não é segredo: a proteção vem das regras do Firestore.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCjgfGshOVBVb_jQUv5PLBRVjg0kWnyiuI",
  authDomain: "mesa-one-piece.firebaseapp.com",
  projectId: "mesa-one-piece",
  storageBucket: "mesa-one-piece.firebasestorage.app",
  messagingSenderId: "735373367330",
  appId: "1:735373367330:web:2d127e46c2bb3bcb25127b"
};

// E-mail do mestre (só este login abre a área do mestre; a regra real fica no Firestore).
window.MESTRE_EMAIL = "fenrirsw0@gmail.com";
