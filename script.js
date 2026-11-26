// 1. Mobile menu: show or hide the links when the Menu button is clicked
const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");

function closeMenu() {
  navLinks.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
}

menuBtn.addEventListener("click", function () {
  const isOpen = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(isOpen));
});

// Close the menu after choosing a link
navLinks.addEventListener("click", closeMenu);

// Close the menu with the Escape key
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeMenu();
  }
});

// 2. Highlight the nav link of the section you are viewing
const sections = document.querySelectorAll("section[id]");
const links = document.querySelectorAll(".nav-links a");

function updateActiveLink() {
  let current = "";
  sections.forEach(function (section) {
    if (window.scrollY >= section.offsetTop - 120) {
      current = section.id;
    }
  });

  // At the very bottom of the page, the short Contact section should be active
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 2) {
    current = "contact";
  }

  links.forEach(function (link) {
    link.classList.toggle("active", link.getAttribute("href") === "#" + current);
  });
}

window.addEventListener("scroll", updateActiveLink, { passive: true });
updateActiveLink(); // run once on page load

// 3. Contact form: check the fields, then send them to a form service
// TODO: paste your real endpoint here, for example from Formspree:
// "https://formspree.io/f/yourFormId"
const FORM_ENDPOINT = "";

const form = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const submitBtn = form.querySelector("button[type='submit']");

function showStatus(text, type) {
  formStatus.textContent = text; // textContent (not innerHTML) keeps this safe from XSS
  formStatus.className = type;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault(); // stop the page from reloading

  const emailField = document.getElementById("email");
  const name = document.getElementById("name").value.trim();
  const email = emailField.value.trim();
  const message = document.getElementById("message").value.trim();

  if (name === "" || email === "" || message === "") {
    showStatus("Please fill in all fields.", "error");
    return;
  }
  if (!emailField.checkValidity()) {
    showStatus("Please enter a valid email address.", "error");
    return;
  }

  // Honeypot: real visitors never see this field. If it is filled, it is a bot.
  if (document.getElementById("website").value !== "") {
    showStatus("Thanks. Your message was sent.", "ok"); // pretend success, send nothing
    form.reset();
    return;
  }

  // Do not claim success if there is nowhere to send the message yet
  if (FORM_ENDPOINT === "") {
    showStatus("Sorry, the contact form is not connected yet. Please try again later.", "error");
    return;
  }

  submitBtn.disabled = true;
  showStatus("Sending...", "ok");

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: new FormData(form)
    });

    if (response.ok) {
      showStatus("Thanks, " + name + ". Your message was sent.", "ok");
      form.reset();
    } else {
      showStatus("Sorry, something went wrong. Please try again.", "error");
    }
  } catch (error) {
    showStatus("Could not send. Please check your connection and try again.", "error");
  } finally {
    submitBtn.disabled = false;
  }
});

// 4. Footer year
document.getElementById("year").textContent = new Date().getFullYear();
