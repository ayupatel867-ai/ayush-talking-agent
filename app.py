import os

from flask import Flask, render_template, request, jsonify
from main import get_agent_response

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024

@app.get("/")
def home():
    return render_template("index.html")

@app.post("/api/chat")
def chat():
    data = request.get_json(silent=True) or {}
    question = (data.get("message") or "").strip()
    if not question:
        return jsonify({"error": "Please type or say a question."}), 400
    try:
        answer = get_agent_response(question)
        return jsonify({"reply": answer})
    except Exception as e:
        app.logger.exception("Gemini request failed")
        if "GEMINI_API_KEY" not in os.environ:
            return jsonify({"error": "The AI service is not configured yet. Add GEMINI_API_KEY in Render's environment settings."}), 503
        return jsonify({"error": "The AI service could not answer right now. Please try again."}), 502


@app.get("/health")
def health():
    """Simple health check used by Render."""
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
