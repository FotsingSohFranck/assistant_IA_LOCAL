// Exemple de logique : simulation d’une réponse IA après 5 secondes
window.addEventListener('DOMContentLoaded', () => {
    const loadingMessage = document.getElementById('loadingMessage');
  
    setTimeout(() => {
      loadingMessage.innerHTML = "<p style='color:white;font-size:20px;'>Réponse de l'IA : Bonjour 👋</p>";
    }, 5000);
  });
  