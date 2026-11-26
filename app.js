const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const messages = document.getElementById("messages");
const sendBtn = document.getElementById("sendBtn");
const statusEl = document.getElementById("systemStatus");
const micBtn = document.getElementById("micBtn");

function addMessage(role, text, extraClass = "") {
  const article = document.createElement("article");
  article.className = `message ${role === "user" ? "user-message" : "jarvis-message"} ${extraClass}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "YOU" : "UJ";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  const name = document.createElement("span");
  name.className = "message-name";
  name.textContent = role === "user" ? "YOU" : "JARVIS";
  const p = document.createElement("p");
  p.textContent = text;
  bubble.append(name, p);
  article.append(avatar, bubble);
  messages.append(article);
  messages.scrollTop = messages.scrollHeight;
  return article;
}

async function sendMessage(message) {
  const clean = message.trim();
  if (!clean) return;
  addMessage("user", clean);
  input.value = "";
  input.style.height = "auto";
  sendBtn.disabled = true;
  statusEl.textContent = "PROCESSING";
  const waiting = addMessage("assistant", "Thinking…", "typing");
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({message: clean})
    });
    const data = await response.json();
    waiting.remove();
    if (!response.ok) throw new Error(data.detail || "The request could not be completed.");
    addMessage("assistant", data.reply || "I don't have a response yet.");
    statusEl.textContent = "SYSTEM READY";
  } catch (error) {
    waiting.remove();
    addMessage("assistant", error.message || "Connection error. Please try again.");
    statusEl.textContent = "CONNECTION ISSUE";
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 130) + "px";
});
document.getElementById("clearBtn").addEventListener("click", () => {
  messages.innerHTML = "";
  addMessage("assistant", "Conversation cleared. What would you like to discuss?");
});
document.getElementById("suggestions").addEventListener("click", event => {
  if (event.target.tagName === "BUTTON") sendMessage(event.target.textContent);
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  micBtn.addEventListener("click", () => {
    try {
      recognition.start();
      micBtn.classList.add("listening");
      statusEl.textContent = "LISTENING";
    } catch (_) {}
  });
  recognition.onresult = event => {
    input.value = event.results[0][0].transcript;
    input.dispatchEvent(new Event("input"));
    statusEl.textContent = "VOICE CAPTURED";
  };
  recognition.onend = () => {
    micBtn.classList.remove("listening");
    if (statusEl.textContent === "LISTENING") statusEl.textContent = "SYSTEM READY";
  };
  recognition.onerror = () => {
    micBtn.classList.remove("listening");
    statusEl.textContent = "VOICE UNAVAILABLE";
  };
} else {
  micBtn.disabled = true;
  micBtn.title = "Voice input is not supported by this browser. Try a current version of Chrome.";
  micBtn.style.opacity = ".4";
}
