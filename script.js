const views = [...document.querySelectorAll(".view-section")];
const authBtn = document.getElementById("authBtn");
const wrapper = document.querySelector(".wrapper");

const cars = {
  Elantra: { 
    rate: 150, 
    image: "Cars/Eln-bg.jpg", 
    label: "Hyundai Elantra",
     bgSize: "100% auto",
    bgPos: "center"      
  },
  Subaru: { 
    rate: 3000, 
    image: "Cars/car10.jpg", 
    label: "Subaru",
    bgSize: "80% auto",         
    bgPos: "center bottom 15%"   
  },
  GTR: { 
    rate: 3500, 
    image: "Cars/Cressida.jpg", 
    label: "GTR",
    bgSize: "cover",
    bgPos: "center"
  },
};

function updateAuthUI() {
  const currentUser = localStorage.getItem("currentUser");
  if (currentUser) {
    authBtn.textContent = "Log out";
  } else {
    authBtn.textContent = "Log-in";
  }
}

function switchView(name) {
  const target = document.getElementById(`view-${name}`);
  if (!target) return;
  views.forEach((view) => view.classList.toggle("hidden", view !== target));
  if (name === "fleet") updateWelcomeMessage();
  if (name === "invoice") renderInvoice();
  updateAuthUI();
  window.location.hash = name;
}

function updateWelcomeMessage() {
  const message = document.getElementById("welcomeMessage");
  if (message) {
    message.textContent = `Welcome Dear ${localStorage.getItem("currentUser") || "Customer"}`;
  }
}

function updateRentalView(carName) {
  const car = cars[carName] || cars.Elantra;
  document.getElementById("selectedCar").value = carName;
  document.getElementById("rentalCarName").textContent = car.label;
  
  // 1. تغيير الصورة
  document.getElementById("view-rental").style.backgroundImage = `url('${car.image}')`;
  
  // 2. تطبيق المقاس والمكان الخاص بهذي السيارة 👈
  document.getElementById("view-rental").style.backgroundSize = car.bgSize;
  document.getElementById("view-rental").style.backgroundPosition = car.bgPos;
  
  document.getElementById("rentDays").value = "1";
  document.getElementById("rentalWarning").textContent = "";
  updateRentalPrice();
  switchView("rental");
}
function updateRentalPrice() {
  const car = cars[document.getElementById("selectedCar").value] || cars.Elantra;
  const days = parseInt(document.getElementById("rentDays").value, 10) || 0;
  document.getElementById("priceDisplay").textContent = `Total Price: ${days * car.rate} SAR`;
  return { car, days, total: days * car.rate };
}

function renderInvoice() {
  const currentUser = localStorage.getItem("currentUser") || "Customer";
  document.getElementById("customer").textContent = currentUser;
  document.getElementById("car").textContent = localStorage.getItem("bookedCar") || "No booking selected";
  document.getElementById("days").textContent = localStorage.getItem("bookedDays") || "0";
  document.getElementById("price").textContent = localStorage.getItem("bookedPrice") || "0";
  document.getElementById("greeting").textContent = `Thank you, ${currentUser}.`;
}

function closeLogin() {
  if (wrapper) {
    wrapper.classList.remove("active-popup", "active");
  }
}

authBtn.addEventListener("click", () => {
  const currentUser = localStorage.getItem("currentUser");
  if (currentUser) {
    localStorage.removeItem("currentUser");
    updateAuthUI();
    switchView("home");
  } else {
    switchView("home");
    if (wrapper) wrapper.classList.add("active-popup");
  }
});

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-view]");
  if (trigger) {
    event.preventDefault();
    switchView(trigger.dataset.view);
    return;
  }

  const cardForm = event.target.closest("#view-fleet form[data-car]");
  if (cardForm) {
    event.preventDefault();
    updateRentalView(cardForm.dataset.car);
    return;
  }

  if (event.target.closest(".icon-close")) closeLogin();
  if (event.target.closest(".register-link")) {
    event.preventDefault();
    if (wrapper) wrapper.classList.add("active");
  }
  if (event.target.closest(".login-link")) {
    event.preventDefault();
    if (wrapper) wrapper.classList.remove("active");
  }
  if (event.target.closest("#printInvoice")) window.print();
});

document.addEventListener("input", (event) => {
  if (event.target.id === "rentDays") updateRentalPrice();
});

document.addEventListener(
  "invalid",
  (event) => {
    if (event.target.id !== "rentDays") return;
    document.getElementById("rentalWarning").textContent = "Please enter at least 1 rental day.";
  },
  true
);

document.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;

  if (form.id === "loginForm" || form.id === "signupForm") {
    const field = form.id === "loginForm" ? "user_name" : "user_name2";
    const username = form.elements[field].value.trim();
    if (!username) return;
    localStorage.setItem("currentUser", username);
    closeLogin();
    updateAuthUI();
    switchView("fleet");
    return;
  }

  if (form.id !== "rentForm") return;
  const warning = document.getElementById("rentalWarning");
  const { car, days, total } = updateRentalPrice();
  if (!Number.isInteger(days) || days < 1) {
    warning.textContent = "Please enter at least 1 rental day.";
    document.getElementById("rentDays").focus();
    return;
  }

  warning.textContent = "";
  localStorage.setItem("bookedCar", car.label);
  localStorage.setItem("bookedDays", String(days));
  localStorage.setItem("bookedPrice", String(total));
  switchView("invoice");
});

const initialView = window.location.hash.slice(1);
switchView(
  ["home", "fleet", "about", "rental", "invoice"].includes(initialView)
    ? initialView
    : "home"
);

window.addEventListener("hashchange", () => {
  const viewName = window.location.hash.slice(1);
  if (["home", "fleet", "about", "rental", "invoice"].includes(viewName)) {
    switchView(viewName);
  }
});