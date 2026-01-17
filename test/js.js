function afficherLoading() {
    const chatBox = document.getElementById("chat-box");
  
    const loadingMessage = document.createElement("div");
    loadingMessage.className = "message assistant loading";
  
    loadingMessage.innerHTML = `
      <div class="thinking-container">
        <div class="halo"></div>
        <img src="logo.png" alt="Logo IA" class="logo" />
      </div>
    `;
  
    chatBox.appendChild(loadingMessage);
    return loadingMessage;
  }
  
  function sendMessage() {
    const input = document.getElementById("user-input");
    const chatBox = document.getElementById("chat-box");
    const userMessage = input.value.trim();
  
    if (userMessage === "") return;
  
    // Affiche le message utilisateur
    chatBox.innerHTML += `<div class="message user">${userMessage}</div>`;
    input.value = "";
    chatBox.scrollTop = chatBox.scrollHeight;
  
    const loadingMessage = afficherLoading();
  
    fetch("http://localhost:5000/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt: userMessage })
    })
      .then(res => res.json())
      .then(data => {
        loadingMessage.remove();
  
        const iaResponse = data.response || "Pas de réponse reçue.";
        const messageDiv = document.createElement("div");
        messageDiv.className = "message assistant";
        chatBox.appendChild(messageDiv);
  
        afficherContenuAvecAnimation(iaResponse, messageDiv, chatBox);
      })
      .catch(error => {
        console.error("Erreur :", error);
        loadingMessage.remove();
        chatBox.innerHTML += `<div class="message assistant">❌ Erreur de connexion à l'IA locale.</div>`;
      });
  }
  
  // Gère l'affichage du texte avec animation, en distinguant texte et code
  function afficherContenuAvecAnimation(contenu, container, chatBox) {
    const blocks = contenu.split(/```([\s\S]*?)```|(?:\r?\n){2,}/g); // sépare les blocs de code et les paragraphes
    let index = 0;
  
    function afficherBloc() {
      if (index >= blocks.length) return;
  
      const bloc = blocks[index];
  
      if (bloc === undefined || bloc.trim() === "") {
        index++;
        afficherBloc();
        return;
      }
  
      const element = document.createElement("div");
  
      // Si c'est un bloc de code (il est en position impaire car séparé par ``` dans le split)
      if (index % 2 === 1) {
        element.innerHTML = `<pre><code>${escapeHtml(bloc)}</code></pre>`;

        
        container.appendChild(element);
        chatBox.scrollTop = chatBox.scrollHeight;
        index++;
        afficherBloc();
      } else {
        // Affichage lettre par lettre pour le texte
        let i = 0;
        const paragraph = document.createElement("p");
        container.appendChild(paragraph);
  
        function typeWriter() {
          if (i < bloc.length) {
            paragraph.textContent += bloc.charAt(i);
            i++;
            chatBox.scrollTop = chatBox.scrollHeight;
            setTimeout(typeWriter, 20);
          } else {
            index++;
            afficherBloc();
          }
        }
        typeWriter();
      }
    }
  
    afficherBloc();
  }
  
  // Pour éviter que le code ne soit interprété en HTML
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  
  // Thème
  const themeBtn = document.getElementById('themeBtn');
  const themeDropdown = document.getElementById('themeDropdown');
  const themeOptions = document.querySelectorAll('.theme-option');
  
  themeBtn.addEventListener('click', () => {
    themeDropdown.classList.toggle('show');
  });
  
  window.addEventListener('click', (e) => {
    if (!e.target.matches('.theme-btn')) {
      themeDropdown.classList.remove('show');
    }
  });
  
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
  
    localStorage.setItem('selectedTheme', themeName);
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('selectedTheme') || 'default';
    applyTheme(savedTheme);
  });
  
  // Auto resize textarea
  const textarea = document.getElementById('user-input');
  textarea.addEventListener('input', () => {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  });
  