let currentLanguage = "en";
let mode = "register";

const $ = (id) => document.getElementById(id);

function setLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.querySelectorAll("[data-en][data-ta]").forEach((element) => {
    const value = element.dataset[language];
    if (value) element.textContent = value;
  });
  $("languageBtn").textContent = language === "en" ? "தமிழ்" : "English";
  $("fullName").placeholder = language === "en" ? "Your name" : "உங்கள் பெயர்";
  $("email").placeholder = language === "en" ? "you@example.com" : "உங்கள் மின்னஞ்சல்";
}
$("languageBtn").addEventListener("click", () => setLanguage(currentLanguage === "en" ? "ta" : "en"));

function setMode(nextMode) {
  mode = nextMode;
  $("registerTab").classList.toggle("active", mode === "register");
  $("loginTab").classList.toggle("active", mode === "login");
  $("nameLabel").hidden = mode === "login";
  $("fullName").hidden = mode === "login";
  $("typeWrap").hidden = mode === "login";
  $("fullName").required = mode === "register";
  $("password").autocomplete = mode === "login" ? "current-password" : "new-password";
  $("submitBtn").textContent = mode === "login"
    ? (currentLanguage === "en" ? "Login to CareerPath" : "CareerPath-இல் உள்நுழை")
    : (currentLanguage === "en" ? "Create my account" : "எனது கணக்கை உருவாக்கு");
  $("formMessage").textContent = "";
}
$("registerTab").addEventListener("click", () => setMode("register"));
$("loginTab").addEventListener("click", () => setMode("login"));

$("accountForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = $("formMessage");
  message.textContent = currentLanguage === "en" ? "Please wait..." : "தயவுசெய்து காத்திருக்கவும்...";
  $("submitBtn").disabled = true;

  const payload = {
    fullName: $("fullName").value.trim(),
    email: $("email").value.trim(),
    password: $("password").value,
    userType: $("userType").value,
    language: currentLanguage
  };

  try {
    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Something went wrong.");

    // Starter demo stores the short-lived session token in sessionStorage.
    sessionStorage.setItem("careerpath_token", result.token);
    $("accountForm").hidden = true;
    $("signedIn").hidden = false;
    $("signedIn").textContent = currentLanguage === "en"
      ? `Welcome, ${result.user.fullName}! Your account is ready. The next step is to complete your career profile.`
      : `வணக்கம், ${result.user.fullName}! உங்கள் கணக்கு தயார். அடுத்ததாக உங்கள் தொழில் சுயவிவரத்தை நிரப்புங்கள்.`;
  } catch (error) {
    message.textContent = error.message;
  } finally {
    $("submitBtn").disabled = false;
  }
});

setLanguage("en");
setMode("register");
