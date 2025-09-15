// auth.js — handles login and registration
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const showRegister = document.getElementById("showRegister");
const showLogin = document.getElementById("showLogin");

// Switch forms
showRegister.addEventListener("click", (e) => {
  e.preventDefault();
  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");
});
showLogin.addEventListener("click", (e) => {
  e.preventDefault();
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
});

// Register user
registerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("regUser").value.trim();
  const pass = document.getElementById("regPass").value.trim();

  if (!user || !pass) {
    alert("Please fill all fields.");
    return;
  }

  if (localStorage.getItem(user)) {
    alert("User already exists! Please login.");
  } else {
    localStorage.setItem(user, pass);
    alert("Registration successful! You can now login.");
    registerForm.reset();
    showLogin.click();
  }
});

// Login user
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("loginUser").value.trim();
  const pass = document.getElementById("loginPass").value.trim();

  const storedPass = localStorage.getItem(user);
  if (storedPass && storedPass === pass) {
    localStorage.setItem("loggedInUser", user);
    window.location.href = "weather.html";
  } else {
    alert("Invalid username or password.");
  }
});