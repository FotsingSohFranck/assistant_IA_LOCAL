// Constantes
const API_ENDPOINT = "http://localhost:5000/ask";
const TYPEWRITER_SPEED = 20; // ms entre chaque caractère
const REQUEST_TIMEOUT = 300000; // 100s timeout

// Fonction pour afficher l'indicateur de chargement
function afficherLoading() {
    const chatBox = document.getElementById("chat-box");
  
    const loadingMessage = document.createElement("div");
    loadingMessage.className = "message assistant loading";
    loadingMessage.setAttribute('aria-live', 'polite');
    loadingMessage.setAttribute('aria-busy', 'true');
  
    loadingMessage.innerHTML = `
      <div class="thinking-container">
        <div class="halo"></div>
        <img src="logo.png" alt="Logo IA" class="logo" />
      </div>
    `;
  
    chatBox.appendChild(loadingMessage);
    return loadingMessage;
}

// Fonction principale pour envoyer un message
async function sendMessage() {
    const input = document.getElementById("user-input");
    const chatBox = document.getElementById("chat-box");
    const userMessage = input.value.trim();
  
    if (userMessage === "") return;
  
    // Afficher le message utilisateur de manière sécurisée
    const userMessageDiv = document.createElement("div");
    userMessageDiv.className = "message user";
    userMessageDiv.textContent = userMessage;
    chatBox.appendChild(userMessageDiv);
  
    input.value = "";
    input.style.height = "auto";
    smoothScrollToBottom(chatBox);
  
    const loadingMessage = afficherLoading();
    let requestSuccess = false;
  
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  
        const response = await fetch(API_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: userMessage }),
            signal: controller.signal
        });
  
        clearTimeout(timeoutId);
  
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
  
        const data = await response.json();
        requestSuccess = true;
        loadingMessage.remove();
  
        const iaResponse = data.response || "Pas de réponse reçue.";
        const messageDiv = document.createElement("div");
        messageDiv.className = "message assistant";
        chatBox.appendChild(messageDiv);
  
        await afficherContenuAvecAnimation(iaResponse, messageDiv, chatBox);
    } catch (error) {
        console.error("Erreur :", error);
        loadingMessage.remove();
        
        const errorDiv = document.createElement("div");
        errorDiv.className = "message assistant error";
        
        if (error.name === 'AbortError') {
            errorDiv.textContent = "⌛ La requête a pris trop de temps";
        } else if (error.message.includes("Failed to fetch")) {
            errorDiv.textContent = "❌ Impossible de se connecter à l'IA locale";
        } else {
            errorDiv.textContent = "❌ Une erreur est survenue lors de la génération";
        }
        
        chatBox.appendChild(errorDiv);
    } finally {
        smoothScrollToBottom(chatBox);
        if (!requestSuccess) loadingMessage.remove();
    }
}

// Fonction principale pour afficher le contenu avec animation
async function afficherContenuAvecAnimation(contenu, container, chatBox) {
    // Création de la structure du message
    const messageWrapper = document.createElement("div");
    messageWrapper.className = "assistant-message-wrapper";
    
    // Ajout du bouton de copie pour tout le message
    const copyBtn = ajouterBoutonCopie(contenu);
    messageWrapper.appendChild(copyBtn);
    
    // Conteneur pour le contenu
    const contentContainer = document.createElement("div");
    contentContainer.className = "assistant-content";
    messageWrapper.appendChild(contentContainer);
    
    container.appendChild(messageWrapper);
    
    // Séparation et traitement des blocs de contenu
    const blocks = splitMessageBlocks(contenu);
    
    for (const block of blocks) {
        if (isCodeBlock(block)) {
            const codeElement = createCodeBlockElement(block);
            contentContainer.appendChild(codeElement);
        } else {
            const textElement = createTextBlockElement(block);
            contentContainer.appendChild(textElement);
            await animateText(block, textElement, chatBox);
        }
    }
}

// Helper: Séparation des blocs de message
function splitMessageBlocks(content) {
    return content.split(/(```[\s\S]*?```|`[\s\S]*?`|\n{2,})/).filter(block => block.trim());
}

// Helper: Détection des blocs de code
function isCodeBlock(block) {
    return block.startsWith('```') || block.startsWith('`');
}

// Helper: Création d'un élément de code
function createCodeBlockElement(codeContent) {
    const cleanCode = codeContent.replace(/^```|```$|^`|`$/g, '').trim();
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    code.className = "language-markup";
    code.textContent = cleanCode;
    pre.appendChild(code);
    return pre;
}

// Helper: Création d'un élément de texte
function createTextBlockElement(text) {
    const p = document.createElement("p");
    p.innerHTML = formaterTexte(text.trim());
    return p;
}

// Helper: Animation du texte
function animateText(text, element, chatBox) {
    return new Promise(resolve => {
        let i = 0;
        const originalContent = element.innerHTML;
        element.innerHTML = '';
        
        function frame() {
            if (i < text.length) {
                element.innerHTML = originalContent.substring(0, i+1);
                i++;
                smoothScrollToBottom(chatBox);
                requestAnimationFrame(frame);
            } else {
                resolve();
            }
        }
        
        requestAnimationFrame(frame);
    });
}

// Helper: Formatage du texte (markdown light)
function formaterTexte(str) {
    return str
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>')
        .replace(/`(.*?)`/g, '<code class="inline-code">$1</code>')
        .replace(/\n/g, '<br>');
}

// Helper: Scroll fluide vers le bas
function smoothScrollToBottom(container) {
    container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
    });
}

// Fonction pour ajouter un bouton de copie
function ajouterBoutonCopie(texte) {
    const btn = document.createElement("button");
    btn.className = "copy-btn";
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" height="14" viewBox="0 0 24 24" width="14" fill="currentColor"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>`;
    btn.title = "Copier le message";
    btn.setAttribute('aria-label', 'Copier le message');
    
    btn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(texte);
            btn.innerHTML = "✅";
            setTimeout(() => {
                btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" height="14" viewBox="0 0 24 24" width="14" fill="currentColor"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>`;
            }, 1500);
        } catch (err) {
            btn.textContent = "Erreur";
            console.error('Erreur de copie:', err);
        }
    });
    
    return btn;
}

// Gestion des thèmes (inchangé mais inclus pour complétude)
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

function applyTheme(themeName) {
    const theme = themes[themeName];
    const root = document.documentElement;
  
    for (const [property, value] of Object.entries(theme)) {
        root.style.setProperty(property, value);
    }
  
    localStorage.setItem('selectedTheme', themeName);
}

// Initialisation au chargement
document.addEventListener('DOMContentLoaded', () => {
    // Thème
    const savedTheme = localStorage.getItem('selectedTheme') || 'default';
    applyTheme(savedTheme);
    
    // Gestionnaire d'événement pour le textarea
    const textarea = document.getElementById('user-input');
    textarea.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = this.scrollHeight + 'px';
    });
    
    // Gestionnaire pour l'envoi avec Enter (sans Shift)
    textarea.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
});

// Gestion du menu des thèmes
const themeBtn = document.getElementById('themeBtn');
const themeDropdown = document.getElementById('themeDropdown');

if (themeBtn && themeDropdown) {
    themeBtn.addEventListener('click', () => {
        themeDropdown.classList.toggle('show');
    });
    
    window.addEventListener('click', (e) => {
        if (!e.target.matches('.theme-btn')) {
            themeDropdown.classList.remove('show');
        }
    });
    
    document.querySelectorAll('.theme-option').forEach(option => {
        option.addEventListener('click', () => {
            const themeName = option.getAttribute('data-theme');
            applyTheme(themeName);
            themeDropdown.classList.remove('show');
        });
    });
}