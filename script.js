(() => {
  const storageKey = "erkab.studentRegistrations";
  const form = document.querySelector("#registration-form");
  const registrationView = document.querySelector("#registration-view");
  const successView = document.querySelector("#success-view");
  const message = document.querySelector("#form-message");

  function getRegistrations() {
    try {
      const records = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(records) ? records : [];
    } catch {
      return [];
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    message.hidden = true;

    if (!form.reportValidity()) return;

    const values = new FormData(form);
    const email = String(values.get("email")).trim().toLowerCase();
    const studentId = String(values.get("studentId")).trim().toLowerCase();
    const registrations = getRegistrations();
    const alreadyRegistered = registrations.some((record) =>
      record.email.toLowerCase() === email || record.studentId.toLowerCase() === studentId
    );

    if (alreadyRegistered) {
      message.textContent = "A registration with this email address or student ID already exists in this browser.";
      message.hidden = false;
      return;
    }

    const reference = `ERK-${Date.now().toString(36).toUpperCase()}`;
    const registration = {
      reference,
      fullName: String(values.get("fullName")).trim(),
      email,
      phone: String(values.get("phone")).trim(),
      studentId: String(values.get("studentId")).trim(),
      program: String(values.get("program")),
      startTerm: String(values.get("startTerm")),
      registeredAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify([...registrations, registration]));
    } catch {
      message.textContent = "This browser could not save the registration. Check your storage settings and try again.";
      message.hidden = false;
      return;
    }

    document.querySelector("#success-title").textContent = `You’re on your way, ${registration.fullName.split(" ")[0]}.`;
    document.querySelector("#success-copy").textContent = `Your registration for ${registration.program} (${registration.startTerm}) has been saved in this browser.`;
    document.querySelector("#reference-number").textContent = reference;
    registrationView.hidden = true;
    successView.hidden = false;
  });

  document.querySelector("#register-another").addEventListener("click", () => {
    form.reset();
    message.hidden = true;
    successView.hidden = true;
    registrationView.hidden = false;
    document.querySelector("#full-name").focus();
  });
})();
