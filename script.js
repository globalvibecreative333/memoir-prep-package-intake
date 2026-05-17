// ============================================================
// Memoir Prep Package — Intake form submission
// ------------------------------------------------------------
// Shares the same Apps Script Web App URL as the other intakes.
// The `formType` field tells the backend which Drive folder to use.
// ============================================================

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzKZMvYI6XXD62qzfNJ4PNYJc4cD50yKqKAlAKdfcDyeUkPYVEKC_tqafe2RQ0-tZ7jmw/exec";

const FORM_TYPE = "prep-package";
const FORM_TITLE = "Memoir Prep Package Intake";

const QUESTION_LABELS = {
  q1: "1. What kind of material are you sending?",
  q2: "2. About how much material do you have?",
  q3: "3. What is the larger goal?",
  q4: "4. Is this about your life, a family member, a family line, a career, a relationship, an event or a mix?",
  q5: "5. What are the main story threads you already see?",
  q6: "6. What feels scattered or hard to sort?",
  q7: "7. Are there recordings or transcripts?",
  q8: "8. Are there genealogy records, photos or documents?",
  q9: "9. Are there people I should treat as central?",
  q10: "10. Are there people, topics or events that need caution?",
  q11: "11. Do you want this organized for writing, recording, family sharing, AI use or handoff to a writer/editor?",
  q12: "12. What would make this prep packet feel successful?",
  q13: "13. Preferred delivery email.",
};

const form = document.getElementById("intake-form");
const statusEl = document.getElementById("status");
const submitBtn = form.querySelector(".submit");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.className = "status";
  statusEl.textContent = "";

  const name = form.name.value.trim();
  const email = form.q13.value.trim();

  if (!name) {
    return showError("Please add your name so I can label your file.");
  }
  if (!email) {
    return showError("A delivery email is required (question 13).");
  }

  const q7Radio = form.querySelector('input[name="q7_has"]:checked');
  const q7Has = q7Radio ? q7Radio.value : "";
  const q7Detail = form.q7_detail.value.trim();
  const q7 = [q7Has, q7Detail].filter(Boolean).join(" — ");

  const q8Radio = form.querySelector('input[name="q8_has"]:checked');
  const q8Has = q8Radio ? q8Radio.value : "";
  const q8Detail = form.q8_detail.value.trim();
  const q8 = [q8Has, q8Detail].filter(Boolean).join(" — ");

  const q11Selected = Array.from(
    form.querySelectorAll('input[name="q11"]:checked')
  ).map((el) => el.value);
  const q11Other = form.q11_other.value.trim();
  const q11 = [...q11Selected, q11Other].filter(Boolean).join(", ");

  const payload = {
    formType: FORM_TYPE,
    formTitle: FORM_TITLE,
    name,
    submittedAt: new Date().toISOString(),
    answers: {
      q1: form.q1.value.trim(),
      q2: form.q2.value.trim(),
      q3: form.q3.value.trim(),
      q4: form.q4.value.trim(),
      q5: form.q5.value.trim(),
      q6: form.q6.value.trim(),
      q7,
      q8,
      q9: form.q9.value.trim(),
      q10: form.q10.value.trim(),
      q11,
      q12: form.q12.value.trim(),
      q13: email,
    },
    labels: QUESTION_LABELS,
  };

  submitBtn.disabled = true;
  statusEl.textContent = "Sending…";

  try {
    if (
      !APPS_SCRIPT_URL ||
      APPS_SCRIPT_URL === "PASTE_YOUR_WEB_APP_URL_HERE"
    ) {
      throw new Error(
        "The form isn't connected yet. Add your Apps Script URL in script.js."
      );
    }

    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }

    const data = await res.json().catch(() => ({}));
    if (data && data.ok === false) {
      throw new Error(data.error || "Something went wrong on the server.");
    }

    showThanks(name);
  } catch (err) {
    submitBtn.disabled = false;
    showError(err.message || "Couldn't send. Please try again.");
  }
});

function showError(msg) {
  statusEl.className = "status error";
  statusEl.textContent = msg;
}

function showThanks(name) {
  const page = document.querySelector(".page");
  while (page.firstChild) page.removeChild(page.firstChild);

  const section = document.createElement("section");
  section.className = "thanks";

  const heading = document.createElement("h2");
  heading.textContent = `Thank you, ${name}.`;

  const body = document.createElement("p");
  body.textContent =
    "Your intake is in. You'll hear back within a few days with your Memoir Prep Package at the email you provided.";

  section.appendChild(heading);
  section.appendChild(body);
  page.appendChild(section);

  window.scrollTo({ top: 0, behavior: "smooth" });
}
