const form = document.getElementById("form");
const input = document.getElementById("input");
const messages = document.getElementById("messages");
const send = document.getElementById("send");
const mic = document.getElementById("mic");
const language = document.getElementById("language");
let busy = false;

function safeText(s) {
  return s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function addMessage(role, text, loading=false) {
  messages.querySelector(".empty, .welcome-message")?.remove();
  const el = document.createElement("div");
  el.className = "message " + role;
  el.innerHTML = `<div class="avatar">${role === "user" ? "🙂" : "🤖"}</div><div class="bubble">${loading ? "Thinking… 🤔" : safeText(text).replace(/\\n/g, "<br>")}</div>`;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  return el;
}
function speechLang(text) {
  if (language.value !== "auto") return language.value;
  return /[\\u0900-\\u097F]/.test(text) ? "hi-IN" : "en-IN";
}
function speak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = speechLang(text);
  utter.rate = 0.92;
  utter.pitch = 1.12;
  const langPrefix = utter.lang.split("-")[0].toLowerCase();
  const voice = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(langPrefix));
  if (voice) utter.voice = voice;
  utter.onstart = () => { document.body.classList.add("speaking"); document.getElementById("status").textContent = "● Robot is speaking…"; };
  utter.onend = () => { document.body.classList.remove("speaking"); document.getElementById("status").textContent = "● Ready to listen"; };
  speechSynthesis.speak(utter);
}
async function sendMessage(value) {
  const message = value.trim();
  if (!message || busy) return;
  busy = true; input.value = ""; input.style.height = "auto"; send.disabled = true;
  addMessage("user", message);
  const loading = addMessage("assistant", "", true);
  document.getElementById("status").textContent = "● Thinking…";
  try {
    const res = await fetch("/api/chat", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message})
    });
    const data = await res.json();
    loading.remove();
    const answer = res.ok ? data.reply : (data.error || "Something went wrong.");
    addMessage("assistant", answer);
    if (res.ok) speak(answer);
    else document.getElementById("status").textContent = "● Please try again";
  } catch (e) {
    loading.remove();
    addMessage("assistant", "Could not connect to the local agent. Check that app.py is running.");
    document.getElementById("status").textContent = "● Connection issue";
  } finally { busy = false; send.disabled = false; input.focus(); }
}
form.addEventListener("submit", e => { e.preventDefault(); sendMessage(input.value); });
input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight,100)+"px"; });
document.querySelectorAll("[data-message]").forEach(btn => btn.addEventListener("click", () => {
  input.value = btn.dataset.message;
  sendMessage(input.value);
}));
document.getElementById("clear").addEventListener("click", () => {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  document.body.classList.remove("speaking");
  messages.innerHTML = '<div class="welcome-message"><span>✦</span><p>Hi Ayush! I’m ready when you are. Start your question with <b>“Ayush,”</b> and we’ll learn together.</p></div>';
  document.getElementById("status").textContent = "● Ready to listen";
});
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) {
  const rec = new SR();
  rec.continuous = false; rec.interimResults = false;
  mic.addEventListener("click", () => {
    rec.lang = language.value === "auto" ? "en-IN" : language.value;
    try { rec.start(); } catch (_) {}
  });
  rec.onstart = () => { mic.classList.add("listening"); document.getElementById("status").textContent = "● Listening… बोलिए"; };
  rec.onresult = e => {
    let transcript = e.results[0][0].transcript.trim();
    // Preserve the user's existing rule that prompts must start with their name.
    if (!/^ayush\\b/i.test(transcript)) transcript = "Ayush, " + transcript;
    input.value = transcript; sendMessage(transcript);
  };
  rec.onerror = e => { document.getElementById("status").textContent = e.error === "not-allowed" ? "● Allow microphone permission" : "● Couldn't hear you; try again"; };
  rec.onend = () => mic.classList.remove("listening");
} else {
  mic.addEventListener("click", () => { document.getElementById("status").textContent = "● Use a recent Chrome or Edge browser for voice input"; });
}
