// Todo list app

const cards = document.querySelectorAll(".card");
const dashboard = document.getElementById("dashboard");

cards.forEach((card) => {
  card.addEventListener("click", () => {
    dashboard.classList.add("hidden");

    const target = card.dataset.target;
    localStorage.setItem("activeSection", target);
    const targetSection = document.getElementById(target);

    if (targetSection) {
      targetSection.classList.remove("hidden");
    }
  });
});

const backBtns = document.querySelectorAll(".back");

backBtns.forEach((backBtn) => {
  backBtn.addEventListener("click", () => {
    const currentSection = backBtn.closest("section");

    localStorage.removeItem("activeSection");

    if (currentSection) {
      currentSection.classList.add("hidden");
    }

    dashboard.classList.remove("hidden");
  });
});

const taskList = document.getElementById("task-list");
const addBtn = document.getElementById("add-task-btn");
const taskInput = document.getElementById("task");

addBtn.addEventListener("click", () => {
  const taskText = taskInput.value.trim();
  if (taskText === "") return;

  createTask(taskText, false, false);
  saveTasks();
});

function saveTasks() {
  let tasks = [];

  const items = taskList.querySelectorAll("li");
  items.forEach((li) => {
    const text = li.querySelector(".task-text").textContent;
    const complete = li.classList.contains("done");
    const important = li.classList.contains("important");

    tasks.push({ text, complete, important });
  });

  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function createTask(text, done, important) {
  const li = document.createElement("li");
  li.classList.add("item");

  if (done) li.classList.add("done");
  if (important) li.classList.add("important");

  const checkBox = document.createElement("input");
  checkBox.type = "checkbox";
  checkBox.checked = done;

  const textSpan = document.createElement("span");
  textSpan.classList.add("task-text");
  textSpan.textContent = text;

  const starBtn = document.createElement("button");
  starBtn.classList.add("mini", "star");
  starBtn.textContent = important ? "★" : "☆";

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("mini", "delete");
  deleteBtn.textContent = "🗑";

  checkBox.addEventListener("change", () => {
    li.classList.toggle("done", checkBox.checked);
    saveTasks();
  });

  starBtn.addEventListener("click", () => {
    const isImportant = li.classList.toggle("important");
    starBtn.textContent = isImportant ? "★" : "☆";
    saveTasks();
  });

  deleteBtn.addEventListener("click", () => {
    li.remove();
    saveTasks();
  });

  li.append(checkBox, textSpan, starBtn, deleteBtn);
  taskList.append(li);

  taskInput.value = "";
}

function loadTasks() {
  const saved = JSON.parse(localStorage.getItem("tasks")) || [];

  saved.forEach((task) => {
    createTask(task.text, task.complete, task.important);
  });
}

loadTasks();

// Daily Planner app

const inputSlots = document.querySelectorAll(".plan-input");
const clearBtn = document.querySelectorAll(".mini.clear");

function savePlans() {
  const plans = [];

  inputSlots.forEach((input) => {
    const text = input.value.trim();
    plans.push(text);
  });

  localStorage.setItem("plans", JSON.stringify(plans));
}

function loadPlans() {
  const saved = JSON.parse(localStorage.getItem("plans")) || [];

  inputSlots.forEach((input, index) => {
    input.value = saved[index] || "";
  });
}

function highlightCurrentHour() {
  const currentHour = new Date().getHours();

  document.querySelectorAll("#planner-list .item").forEach((item) => {
    const timeText = item.querySelector("time").textContent.trim();

    const match = timeText.match(/^(\d{1,2}):\d{2}\s*(AM|PM)$/i);

    if (!match) return;

    let hour = parseInt(match[1], 10);
    const period = match[2].toUpperCase();

    if (period === "AM" && hour === 12) {
      hour = 0;
    } else if (period === "PM" && hour !== 12) {
      hour += 12;
    }

    item.classList.toggle("current", hour === currentHour);
  });
}

clearBtn.forEach((btn) => {
  btn.addEventListener("click", () => {
    const li = btn.closest(".item");
    const planInput = li.querySelector(".plan-input");

    planInput.value = "";
    savePlans();
  });
});

inputSlots.forEach((slot) => {
  slot.addEventListener("input", () => {
    savePlans();
  });
});

highlightCurrentHour();
setInterval(highlightCurrentHour, 60000);
loadPlans();

// Daily Goals app

const addGoalBtn = document.getElementById("add-goal-btn");
const goalInput = document.getElementById("goal");
const goalList = document.getElementById("goal-list");

addGoalBtn.addEventListener("click", () => {
  const goalText = goalInput.value.trim();
  if (goalText === "") return;

  createGoal(goalText, false);
  saveGoals();
  goalInput.value = "";
});

function createGoal(text, done) {
  const li = document.createElement("li");
  li.classList.add("item");

  if (done) li.classList.add("done");

  const textSpan = document.createElement("span");
  textSpan.classList.add("goal-text");
  textSpan.textContent = text;

  const checkBox = document.createElement("input");
  checkBox.type = "checkbox";
  checkBox.checked = done;

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("mini", "delete");
  deleteBtn.textContent = "🗑";

  checkBox.addEventListener("input", () => {
    li.classList.toggle("done", checkBox.checked);
    updateProgress();
  });

  deleteBtn.addEventListener("click", () => {
    li.remove();
    updateProgress();
  });

  li.append(checkBox, textSpan, deleteBtn);
  goalList.append(li);
  updateProgress();
}

function updateProgress() {
  const total = goalList.querySelectorAll("li").length;
  const completed = goalList.querySelectorAll("li.done").length;

  const goalCount = document.getElementById("goal-count");
  goalCount.textContent = `${completed} of ${total} completed`;

  const goalBar = document.getElementById("goal-bar");
  goalBar.max = total;
  goalBar.value = completed;
}

function saveGoals() {
  let goals = [];

  const items = goalList.querySelectorAll("li");
  items.forEach((item) => {
    const text = item.querySelector(".goal-text").textContent;
    const done = item.classList.contains("done");

    goals.push({ text, done });
  });

  localStorage.setItem("goals", JSON.stringify(goals));
}

function loadGoals() {
  const saved = JSON.parse(localStorage.getItem("goals")) || [];

  saved.forEach((goal) => {
    createGoal(goal.text, goal.done);
  });
}

loadGoals();

// Pomodoro timer app

let timerLeft = 25 * 60;
let timerId = null;

function updateDisplay() {
  const mins = String(Math.floor(timerLeft / 60)).padStart(2, "0");
  const secs = String(timerLeft % 60).padStart(2, "0");
  document.getElementById("timer-display").textContent = `${mins}:${secs}`;
}

const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");

function pauseTimer() {
  clearInterval(timerId);
  timerId = null;
}

startBtn.addEventListener("click", () => {
  if (timerId !== null) return;

  timerId = setInterval(() => {
    if (timerLeft <= 0) {
      pauseTimer();
      return;
    }

    timerLeft -= 1;
    updateDisplay();
  }, 1000);
});

pauseBtn.addEventListener("click", pauseTimer);

resetBtn.addEventListener("click", () => {
  pauseTimer();
  timerLeft = 25 * 60;
  updateDisplay();
});

// Motivation quote app

const quoteBtn = document.getElementById("new-quote-btn");
const quoteText = document.getElementById("quote-text");
const quoteAuthor = document.getElementById("quote-author");

quoteBtn.addEventListener("click", () => {
  getQuote();
});

async function getQuote() {
  quoteText.textContent = "Loading...";
  quoteAuthor.textContent = "";
  try {
    const response = await fetch("https://dummyjson.com/quotes/random");

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const parsed = await response.json();

    quoteText.textContent = parsed.quote;
    quoteAuthor.textContent = parsed.author;
  } catch (error) {
    quoteText.textContent = error.message;
    quoteAuthor.textContent = "";
  }
}

// Weather

const temp = document.getElementById("weather-temp");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const precipitation = document.getElementById("precipitation");
const weatherCondition = document.getElementById("weather-condition");
const weatherLocation = document.getElementById("weather-location");

async function getWeather(lat, lon) {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code`,
    );

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const parsed = await response.json();

    temp.textContent = `${parsed.current.temperature_2m}°C`;
    wind.textContent = `${parsed.current.wind_speed_10m}km/h`;
    humidity.textContent = `${parsed.current.relative_humidity_2m}%`;
    precipitation.textContent = `${parsed.current.precipitation}mm`;
    weatherCondition.textContent = getCondition(parsed.current.weather_code);
  } catch (error) {
    console.error("Failed to fetch weather data:", error);

    temp.textContent = "--°C";
    wind.textContent = "-- km/h";
    humidity.textContent = "--%";
    precipitation.textContent = "-- mm";
    weatherCondition.textContent = "Unavailable";
  }
}

function getCondition(code) {
  if (code === 0) return "Clear sky";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Foggy";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code === 85 || code === 86) return "Snow showers";
  if (code >= 95) return "Thunderstorm";
  return "Unknown";
}

async function getLocationName(lat, lon) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`,
    );

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    const address = data.address;

    const city =
      address.city ||
      address.town ||
      address.village ||
      address.suburb ||
      "Unknown location";

    weatherLocation.textContent = `📍 ${city}`;
  } catch (error) {
    console.error("Location name error:", error);
    weatherLocation.textContent = "📍 Your location";
  }
}

function requestLocation() {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;

      document.querySelector("#weather-data").hidden = false;
      document.querySelector("#location-hint").classList.add("hidden");
      weatherLocation.classList.remove("hidden");

      getWeather(latitude, longitude);
      getLocationName(latitude, longitude);
    },
    (error) => {
      console.log(error.code, error.message);
      document.querySelector("#weather-data").hidden = true;
      document.querySelector("#location-hint").classList.remove("hidden");
      weatherLocation.classList.add("hidden");
    },
  );
}

const locationBtn = document.querySelector(".location-btn");

locationBtn.addEventListener("click", () => {
  console.log("button clicked");
  requestLocation();
});

requestLocation();

// Live Timing

const time = document.getElementById("time");
const date = document.getElementById("date");

function updateDateTime() {
  const now = new Date();

  time.textContent = now.toLocaleTimeString("en-us", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  date.textContent = now.toLocaleDateString("en-us", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

updateDateTime();

setInterval(updateDateTime, 1000);

// dark and light theme toggle

const themeToggle = document.getElementById("theme-toggle");

const savedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
  document.body.classList.add("dark");
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// update the background

const greetings = document.getElementById("greeting");

function updateBackground() {
  const hour = new Date().getHours();
  const body = document.body;

  body.classList.remove("morning", "afternoon", "evening", "night");

  if (hour >= 5 && hour < 12) {
    body.classList.add("morning");
    greetings.textContent = "Good morning";
  } else if (hour >= 12 && hour < 17) {
    body.classList.add("afternoon");
    greetings.textContent = "Good afternoon";
  } else if (hour >= 17 && hour < 21) {
    body.classList.add("evening");
    greetings.textContent = "Good evening";
  } else {
    body.classList.add("night");
    greetings.textContent = "Good night";
  }
}

updateBackground();
setInterval(updateBackground, 60000);

// saving the state

window.addEventListener("DOMContentLoaded", () => {
  const savedSectionId = localStorage.getItem("activeSection");
  
  if (savedSectionId) {
    const targetSection = document.getElementById(savedSectionId);
    const dashboard = document.getElementById("dashboard"); // Use your actual dashboard ID/selector
    
    if (targetSection && dashboard) {
      dashboard.classList.add("hidden");
      targetSection.classList.remove("hidden");
    }
  }
});
