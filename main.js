// The World of Music - interactive features
// Each feature only runs on the page that contains its elements.

/* ---------- 1. Music trivia quiz (homepage) ---------- */

function initQuiz() {
  const quizBox = document.getElementById("quiz");
  if (!quizBox) return;

  const questions = [
    {
      question: "In what year did Taylor Swift release her debut album?",
      options: ["2004", "2006", "2008", "2010"],
      answer: 1
    },
    {
      question: "Dr. Dre is best known as a what?",
      options: ["Singer", "Rapper", "Producer", "DJ"],
      answer: 2
    },
    {
      question: "Which 2009 song is considered Drake's breakthrough hit?",
      options: ["God's Plan", "Best I Ever Had", "Jaded", "Nice for What"],
      answer: 1
    }
  ];

  const questionEl = document.getElementById("quiz-question");
  const optionsEl = document.getElementById("quiz-options");
  const feedbackEl = document.getElementById("quiz-feedback");
  const resultEl = document.getElementById("quiz-result");
  const nextButton = document.getElementById("quiz-next");
  const restartButton = document.getElementById("quiz-restart");

  let current = 0;
  let score = 0;

  function showQuestion(moveFocus) {
    const q = questions[current];
    questionEl.textContent = (current + 1) + " of " + questions.length + ": " + q.question;
    feedbackEl.textContent = "";
    resultEl.textContent = "";
    nextButton.hidden = true;
    restartButton.hidden = true;
    optionsEl.innerHTML = "";

    q.options.forEach(function (text, index) {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      button.addEventListener("click", function () {
        choose(index);
      });
      li.appendChild(button);
      optionsEl.appendChild(li);
    });
    // Only move focus after the user acts, so the page doesn't jump on load
    if (moveFocus) {
      optionsEl.querySelector("button").focus();
    }
  }

  function choose(index) {
    const q = questions[current];
    const buttons = optionsEl.querySelectorAll("button");

    buttons.forEach(function (button, i) {
      button.disabled = true;
      if (i === q.answer) {
        button.classList.add("correct");
      } else if (i === index) {
        button.classList.add("wrong");
      }
    });

    if (index === q.answer) {
      score++;
      feedbackEl.textContent = "Correct!";
    } else {
      feedbackEl.textContent = "Not quite. The correct answer is highlighted in green.";
    }

    if (current < questions.length - 1) {
      nextButton.hidden = false;
      nextButton.focus();
    } else {
      showFinalScore();
    }
  }

  function showFinalScore() {
    questionEl.textContent = "Quiz complete!";
    optionsEl.innerHTML = "";
    resultEl.textContent = "You scored " + score + " out of " + questions.length + ".";
    restartButton.hidden = false;
    restartButton.focus();
  }

  nextButton.addEventListener("click", function () {
    current++;
    showQuestion(true);
  });

  restartButton.addEventListener("click", function () {
    current = 0;
    score = 0;
    showQuestion(true);
  });

  showQuestion(false);
}

/* ---------- 2. Sortable format table (History) ---------- */

function initSortTable() {
  const table = document.getElementById("formats-table");
  const button = document.getElementById("sort-year");
  if (!table || !button) return;

  const tbody = table.querySelector("tbody");
  const status = document.getElementById("sort-status");
  let newestFirst = false; // the table starts oldest first

  button.addEventListener("click", function () {
    newestFirst = !newestFirst;

    const rows = Array.from(tbody.rows);
    rows.sort(function (a, b) {
      const diff = Number(a.dataset.year) - Number(b.dataset.year);
      return newestFirst ? -diff : diff;
    });
    rows.forEach(function (row) {
      tbody.appendChild(row);
    });

    button.textContent = newestFirst ? "Sort by year: show oldest first" : "Sort by year: show newest first";
    status.textContent = "Table now shows " + (newestFirst ? "newest" : "oldest") + " formats first.";
  });
}

/* ---------- 3. Genre filter (Current) ---------- */

function initGenreFilter() {
  const select = document.getElementById("genre-filter");
  if (!select) return;

  const cards = document.querySelectorAll("[data-genre]");
  const status = document.getElementById("filter-status");

  function applyFilter() {
    const choice = select.value;
    let shown = 0;
    cards.forEach(function (card) {
      const match = choice === "all" || card.dataset.genre === choice;
      card.hidden = !match;
      if (match) shown++;
    });
    status.textContent = "Showing " + shown + " of " + cards.length + " genres.";
  }

  select.addEventListener("change", applyFilter);
  applyFilter();
}

/* ---------- 4. Contact form validation ---------- */

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = document.getElementById("form-status");

  const fields = {
    name: {
      input: document.getElementById("name"),
      error: document.getElementById("name-error"),
      check: function (value) {
        return value.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters).";
      }
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("email-error"),
      check: function (value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          ? ""
          : "Please enter an email address like name@example.com.";
      }
    },
    topic: {
      input: document.getElementById("topic"),
      error: document.getElementById("topic-error"),
      check: function (value) {
        return value ? "" : "Please choose a topic.";
      }
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("message-error"),
      check: function (value) {
        return value.trim().length >= 10 ? "" : "Please write at least 10 characters.";
      }
    }
  };

  function validateField(key) {
    const field = fields[key];
    const message = field.check(field.input.value);
    field.error.textContent = message;
    field.input.setAttribute("aria-invalid", message ? "true" : "false");
    return message === "";
  }

  // Re-check a field once the user has changed it, so errors clear as they fix them
  Object.keys(fields).forEach(function (key) {
    fields[key].input.addEventListener("blur", function () {
      if (fields[key].input.getAttribute("aria-invalid") === "true") {
        validateField(key);
      }
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    status.className = "form-status";

    let firstInvalid = null;
    Object.keys(fields).forEach(function (key) {
      const valid = validateField(key);
      if (!valid && !firstInvalid) {
        firstInvalid = fields[key].input;
      }
    });

    if (firstInvalid) {
      status.textContent = "Please fix the highlighted fields and try again.";
      status.classList.add("bad");
      firstInvalid.focus();
      return;
    }

    // This demo checks the entries only. It does not send email yet.
    const name = fields.name.input.value.trim();
    status.textContent = "Thanks, " + name + "! Your message passed every check. This demo form does not send email yet.";
    status.classList.add("ok");
    form.reset();
  });
}

/* ---------- Start everything ---------- */

document.addEventListener("DOMContentLoaded", function () {
  initQuiz();
  initSortTable();
  initGenreFilter();
  initContactForm();
});
