
const SUPABASE_URL = "https://yeikrjmjgciwltvdvfme.supabase.co";

const SUPABASE_KEY = "sb_publishable_kacytPSagiCoZBDXnBu-sw_3l3iFY72";

const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const authForm = document.getElementById("authForm");
const usernameInput = document.getElementById("username");
const usernameGroup = document.getElementById("usernameGroup");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const submitButton = document.getElementById("submitButton");
const switchButton = document.getElementById("switchButton");
const switchText = document.getElementById("switchText");
const statusMessage = document.getElementById("statusMessage");

const authSection = document.getElementById("authSection");
const homeSection = document.getElementById("homeSection");
const userPanel = document.getElementById("userPanel");
const logoutButton = document.getElementById("logoutButton");

const currentUsername = document.getElementById("currentUsername");
const welcomeUsername = document.getElementById("welcomeUsername");
const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const headerSubtitle = document.getElementById("headerSubtitle");

let isRegistering = false;

function showStatus(message, type = "") {
    statusMessage.textContent = message;
    statusMessage.className = "status " + type;
}

function setRegisterMode(enabled) {
    isRegistering = enabled;

    usernameGroup.classList.toggle("hidden", !enabled);

    authTitle.textContent = enabled
        ? "Criar sua conta"
        : "Bem-vindo ao SYNCO";

    authDescription.textContent = enabled
        ? "Crie seu perfil no SYNCO MESSAGE."
        : "Entre na sua conta para continuar.";

    submitButton.textContent = enabled
        ? "Criar conta"
        : "Entrar";

    switchText.textContent = enabled
        ? "Já tem uma conta?"
        : "Ainda não tem conta?";

    switchButton.textContent = enabled
        ? "Fazer login"
        : "Criar conta";

    passwordInput.autocomplete = enabled
        ? "new-password"
        : "current-password";

    showStatus("");
}

switchButton.addEventListener("click", () => {
    setRegisterMode(!isRegistering);
});

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const username = usernameInput.value.trim().toLowerCase();

    submitButton.disabled = true;
    submitButton.textContent = "Aguarde...";

    try {
        if (isRegistering) {
            if (!/^[a-z0-9_]{3,20}$/.test(username)) {
                throw new Error(
                    "Use um nome de usuário de 3 a 20 caracteres, com letras minúsculas, números ou _."
                );
            }

            const { data, error } = await client.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        username: username
                    },
                    emailRedirectTo: window.location.origin +
                        window.location.pathname
                }
            });

            if (error) throw error;

            if (data.session) {
                showStatus("Conta criada com sucesso!", "success");
            } else {
                showStatus(
                    "Conta criada! Confira seu e-mail para confirmar o cadastro.",
                    "success"
                );
            }

        } else {
            const { error } = await client.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;
        }

    } catch (error) {
        showStatus(error.message || "Ocorreu um erro.", "error");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = isRegistering
            ? "Criar conta"
            : "Entrar";
    }
});

async function updateInterface(session) {
    if (!session) {
        authSection.classList.remove("hidden");
        homeSection.classList.add("hidden");
        userPanel.classList.add("hidden");
        logoutButton.classList.add("hidden");

        headerSubtitle.textContent = "Seu espaço de comunicação.";
        return;
    }

    const { data, error } = await client
        .from("profiles")
        .select("username")
        .eq("id", session.user.id)
        .maybeSingle();

    if (error) {
        console.error("Erro ao carregar perfil:", error);
    }

    const username = data?.username || "usuario";

    currentUsername.textContent = "@" + username;
    welcomeUsername.textContent = "@" + username;

    authSection.classList.add("hidden");
    homeSection.classList.remove("hidden");
    userPanel.classList.remove("hidden");
    logoutButton.classList.remove("hidden");

    headerSubtitle.textContent = "Conectado como @" + username;
}

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    const { error } = await client.auth.signOut();

    if (error) {
        showStatus(error.message, "error");
    }

    logoutButton.disabled = false;
});

client.auth.onAuthStateChange((event, session) => {
    if (event === "INITIAL_SESSION" ||
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT" ||
        event === "TOKEN_REFRESHED") {
        updateInterface(session);
    }
});

