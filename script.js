
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const messages = document.getElementById("messages");

function sendMessage() {
    const text = input.value.trim();

    if (text.length === 0) return;

    const bubble = document.createElement("div");

    bubble.classList.add("bubble", "mine");
    bubble.textContent = text;

    messages.appendChild(bubble);

    input.value = "";
    input.focus();

    messages.scrollTop = messages.scrollHeight;
}

form.addEventListener("submit", function(event) {
    event.preventDefault();
    sendMessage();
});
