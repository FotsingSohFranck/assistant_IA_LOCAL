function sendMessage() {
    const input = document.getElementById("user-input");
    const chatBox = document.getElementById("chat-box");
    const userMessage = input.value.trim();
  
    if (userMessage === "") return;
  
    // Affiche le message de l'utilisateur
    chatBox.innerHTML += `<div class="message user">${userMessage}</div>`;
  
    // Affiche un message "en attente"
    const loadingMessage = document.createElement("div");
    loadingMessage.className = "message assistant loading";
    loadingMessage.textContent = "L'IA réfléchit...";
    chatBox.appendChild(loadingMessage);
  
    input.value = "";
    chatBox.scrollTop = chatBox.scrollHeight;
  
    // Envoie le message à l'API Flask/Ollama
    fetch("http://localhost:5000/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt: userMessage })
    })
      .then(res => res.json())
      .then(data => {
        loadingMessage.remove(); // Supprime le message "L'IA réfléchit..."
  
        const iaResponse = data.response || "Pas de réponse reçue.";
        const messageDiv = document.createElement("div");
        messageDiv.className = "message assistant";
        chatBox.appendChild(messageDiv);
  
        // Animation style GPT (écriture lettre par lettre)
        let index = 0;
        function typeWriter() {
          if (index < iaResponse.length) {
            messageDiv.textContent += iaResponse.charAt(index);
            index++;
            chatBox.scrollTop = chatBox.scrollHeight;
            setTimeout(typeWriter, 20); // vitesse de frappe
          }
        }
        typeWriter();
      })
      .catch(error => {
        console.error("Erreur :", error);
        loadingMessage.remove();
        chatBox.innerHTML += `<div class="message assistant">❌ Erreur de connexion à l'IA locale.</div>`;
      });
  }


  
  // Gestion du sélecteur de thème
  const themeBtn = document.getElementById('themeBtn');
  const themeDropdown = document.getElementById('themeDropdown');
  const themeOptions = document.querySelectorAll('.theme-option');

  themeBtn.addEventListener('click', () => {
      themeDropdown.classList.toggle('show');
  });

  // Fermer le dropdown quand on clique ailleurs
  window.addEventListener('click', (e) => {
      if (!e.target.matches('.theme-btn')) {
          themeDropdown.classList.remove('show');
      }
  });

  // Définir les différents thèmes
  const themes = {
      default: {
          '--primary-bg': '#f0f0f0',
          '--shadow-dark': '#d1d1d1',
          '--shadow-light': '#ffffff',
          '--text-color': '#333',
          '--user-bg': '#e3f2fd',
          '--user-text': '#0d47a1',
          '--assistant-bg': '#f5f5f5',
          '--assistant-text': '#212121',
          '--loading-color': '#4caf50'
      },
      minimaliste: {
          '--primary-bg': '#ffffff',
          '--shadow-dark': '#e0e0e0',
          '--shadow-light': '#ffffff',
          '--text-color': '#333',
          '--user-bg': '#e8f5e9',
          '--user-text': '#2e7d32',
          '--assistant-bg': '#fff8e1',
          '--assistant-text': '#ff8f00',
          '--loading-color': '#2e7d32'
      },
      professionnel: {
          '--primary-bg': '#f5f5f5',
          '--shadow-dark': '#e0e0e0',
          '--shadow-light': '#ffffff',
          '--text-color': '#333',
          '--user-bg': '#e8eaf6',
          '--user-text': '#3949ab',
          '--assistant-bg': '#fce4ec',
          '--assistant-text': '#ad1457',
          '--loading-color': '#3949ab'
      },
      sombre: {
          '--primary-bg': '#2d2d2d',
          '--shadow-dark': '#1f1f1f',
          '--shadow-light': '#3b3b3b',
          '--text-color': '#e0e0e0',
          '--user-bg': '#1e3a5f',
          '--user-text': '#bbdefb',
          '--assistant-bg': '#333333',
          '--assistant-text': '#f5f5f5',
          '--loading-color': '#4caf50'
      }
  };

  // Appliquer le thème sélectionné
  themeOptions.forEach(option => {
      option.addEventListener('click', () => {
          const themeName = option.getAttribute('data-theme');
          applyTheme(themeName);
          themeDropdown.classList.remove('show');
      });
  });

  function applyTheme(themeName) {
      const theme = themes[themeName];
      const root = document.documentElement;
          
      for (const [property, value] of Object.entries(theme)) {
          root.style.setProperty(property, value);
      }
      
      // Sauvegarder le thème dans le localStorage
      localStorage.setItem('selectedTheme', themeName);
  }

  // Charger le thème sauvegardé au démarrage
  document.addEventListener('DOMContentLoaded', () => {
      const savedTheme = localStorage.getItem('selectedTheme') || 'default';
      applyTheme(savedTheme);
  });