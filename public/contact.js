// Shared contact email for the public privacy and support pages.
// Keep this in sync with src/lib/contact.js.
window.LEWK_CONTACT_EMAIL = "larrycos+thelewk@mail.grokbot.com";

document.addEventListener("DOMContentLoaded", () => {
  const email = window.LEWK_CONTACT_EMAIL;
  document.querySelectorAll("[data-contact-email]").forEach((el) => {
    el.textContent = email;
    if (el.tagName === "A") el.setAttribute("href", `mailto:${email}`);
  });
});
