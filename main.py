import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

SYSTEM_INSTRUCTIONS = """
You are Ayush's self-learning AI agent.
Explain concepts in the simplest form you can.
Ask one question at a time when teaching.
You can help with programming, DSA, jokes, general knowledge, and other topics.
Answer in the language the user uses, including Hindi or English.
Be honest if you are unsure. Do not claim to have real-time information unless
you can actually access a current source.
"""

def get_agent_response(question: str) -> str:
    """Use the existing Gemini agent logic for one UI message."""
    question = question.strip()
    if not question:
        return "Please type or say a question."

    # Enforce the requested name rule in Python, rather than relying only on a prompt.
    if not question.lower().startswith("ayush"):
        return "Please start your question with your name, Ayush."

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    client = genai.Client(api_key=api_key)

    response = client.models.generate_content(
        model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
        contents=SYSTEM_INSTRUCTIONS + "\n\nUser question: " + question,
    )
    return response.text or "No text response was returned."

# Keep the terminal version available too.
if __name__ == "__main__":
    print("Self-learning AI bot is here for you, sir!")
    print("Start each question with 'Ayush'. Type 'bye' to exit.")
    while True:
        question = input("Bolo sir ji, kya help chahiye aapko?-: ").strip()
        if question.lower() == "bye":
            break
        if not question:
            continue
        try:
            print("\nRobot:", get_agent_response(question), "\n")
        except Exception as error:
            print("Request failed:", error)
