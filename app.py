from flask import Flask, request, jsonify, send_from_directory
import ollama
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Autorise les requêtes cross-origin (ex : JS dans navigateur)


@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

# Sert le fichier HTML
@app.route('/interface')
def serve_interface():
    return send_from_directory('.', 'index.html')




# Sert les fichiers statiques : JS, CSS, images, etc.
@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory('.', filename)

# Reçoit les messages de l'utilisateur et appelle le modèle IA
@app.route('/ask', methods=['POST'])
def ask_ollama():
    try:
        data = request.json
        prompt = data.get("prompt", "").strip()

        if not prompt:
            return jsonify({"response": "❌ Prompt vide."}), 400

        # Appel au modèle Ollama local
        response = ollama.chat(
            model='gemma:2b-instruct',  # Remplace par ton modèle installé si besoin
            messages=[{"role": "user", "content": prompt}]
        )

        content = response.get("message", {}).get("content", "Aucune réponse générée.")
        return jsonify({"response": content})

    except Exception as e:
        return jsonify({"response": f"Erreur lors de l'appel au modèle : {str(e)}"}), 500

if __name__ == '__main__':
    app.run(debug=True)
