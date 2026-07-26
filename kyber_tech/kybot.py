from google import genai
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

client = genai.Client(api_key="AIzaSyCZ1HbwDTFB8yrYpbqCNE_wxi5yusVrCuQ")

@app.route('/chat', methods=['POST'])
def chat():
    data = request.json
    user_message = data.get("message")

    if not user_message:
        return jsonify({"error": "Mensagem vazia"}), 400

    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=user_message
        )
        return jsonify({"response": response.text})
    except Exception as e:
        print("Erro interno no servidor:", str(e))
        return jsonify({"error": "Falha de comunicação com a API."}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)