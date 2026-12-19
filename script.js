document.documentElement.classList.add("js-enabled");

// Keep the phone menu open only while it is needed.
const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  siteNav.classList.toggle("is-open", !isExpanded);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  });
});

const revealItems = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Reveal sections as they enter the screen.
if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const contactForm = document.querySelector("#contact-form");
const formNote = document.querySelector("#form-note");

// Rules for each field: returns an error message, or "" when the field is fine.
const validators = {
  name(value) {
    if (value === "") return "Please enter your name.";
    if (value.length < 2) return "Your name must be at least 2 characters.";
    return "";
  },
  email(value) {
    if (value === "") return "Please enter your email address.";
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(value)) return "Please enter a valid email, like name@example.com.";
    return "";
  },
  message(value) {
    if (value === "") return "Please write a message.";
    if (value.length < 10) return "Your message must be at least 10 characters.";
    return "";
  }
};

// Check one field and show or clear its error message. Returns true if the field is fine.
function validateField(field) {
  const error = validators[field.name](field.value.trim());
  const errorBox = document.querySelector(`#${field.id}-error`);

  errorBox.textContent = error;
  field.classList.toggle("has-error", error !== "");
  field.classList.toggle("is-valid", error === "");
  field.setAttribute("aria-invalid", String(error !== ""));
  return error === "";
}

const formFields = Array.from(contactForm.querySelectorAll("input, textarea"));

formFields.forEach((field) => {
  // Check a field when the visitor leaves it.
  field.addEventListener("blur", () => validateField(field));
  // Once a field shows an error, re-check it as the visitor fixes it.
  field.addEventListener("input", () => {
    if (field.classList.contains("has-error")) validateField(field);
  });
});

// Build a ready-to-send email draft; the visitor sends it from their own email app.
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const results = formFields.map((field) => validateField(field));
  const firstBadIndex = results.indexOf(false);

  if (firstBadIndex !== -1) {
    formNote.textContent = "Please fix the highlighted fields and try again.";
    formNote.classList.add("is-error");
    formFields[firstBadIndex].focus();
    return;
  }

  formNote.classList.remove("is-error");

  const formData = new FormData(contactForm);
  const name = formData.get("name").toString().trim();
  const email = formData.get("email").toString().trim();
  const message = formData.get("message").toString().trim();
  const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
  const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);

  formNote.textContent = "Your email app is opening with your message ready. Review it there and send it when you are ready.";
  window.location.href = `mailto:onyangoawuo62@gmail.com?subject=${subject}&body=${body}`;
});
