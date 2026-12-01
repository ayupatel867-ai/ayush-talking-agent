# Ayush AI Learning Lab

A voice-enabled Flask web app powered by the Gemini API. It replies in English or Hindi and is ready for deployment on Render.

## Run locally

1. Install dependencies: `pip install -r requirements.txt`
2. Copy `.env.example` to `.env` and add your Gemini API key.
3. Run: `python app.py`
4. Open `http://127.0.0.1:5000`

## Deploy on Render

1. Upload this project to a GitHub repository.
2. In Render, select **New +** → **Blueprint** and choose that repository.
3. Enter `GEMINI_API_KEY` when Render asks for it. Do not add this key to GitHub.
4. Create the service. Render will provide the public address after deployment.

The `render.yaml` file supplies the build command, start command, and health check automatically.
