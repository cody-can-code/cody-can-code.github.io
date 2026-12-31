const letterInputs = [...document.querySelectorAll('.answer-letter')];
const guessFeedback = document.querySelector('#guess-feedback');
const guessCount = document.querySelector('#guess-count');
const revealButton = document.querySelector('.reveal-button');
const answerCard = document.querySelector('#clue-answer');
const themeToggles = [...document.querySelectorAll('.theme-toggle')];

const savedTheme = (() => {
  try {
    return localStorage.getItem('cody-site-theme');
  } catch {
    return null;
  }
})();
const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
let isDarkMode = savedTheme ? savedTheme === 'dark' : prefersDark;

function updateTheme() {
  const theme = isDarkMode ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  themeToggles.forEach((button) => {
    const action = isDarkMode ? 'Switch to light mode' : 'Switch to dark mode';
    button.setAttribute('aria-label', action);
    button.setAttribute('aria-pressed', String(isDarkMode));
    button.title = action;
  });
}

updateTheme();

themeToggles.forEach((button) => {
  button.addEventListener('click', () => {
    isDarkMode = !isDarkMode;
    updateTheme();
    try {
      localStorage.setItem('cody-site-theme', isDarkMode ? 'dark' : 'light');
    } catch {
      // The selected theme still applies for this page view when storage is unavailable.
    }
  });
});

const solution = 'VISION';
let guesses = 0;
let isComplete = false;
let previousGuessIncorrect = false;

function normalizeLetters(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleUpperCase()
    .replace(/[^A-Z]/g, '');
}

function clearIncorrectGuess() {
  letterInputs.forEach((input) => {
    input.value = '';
    input.classList.remove('is-incorrect');
    input.removeAttribute('aria-invalid');
  });
  previousGuessIncorrect = false;
  guessFeedback.removeAttribute('data-state');
  guessFeedback.textContent = 'Enter your next six-letter guess.';
}

function checkGuess() {
  if (isComplete) return;

  const guess = letterInputs.map((input) => input.value).join('');
  if (guess.length !== solution.length) return;

  guesses += 1;
  guessCount.textContent = `${guesses} ${guesses === 1 ? 'guess' : 'guesses'}`;

  if (guess === solution) {
    revealAnswer(`Solved in ${guesses} ${guesses === 1 ? 'guess' : 'guesses'}. Nicely done!`);
    return;
  }

  previousGuessIncorrect = true;
  letterInputs.forEach((input) => {
    input.classList.add('is-incorrect');
    input.setAttribute('aria-invalid', 'true');
  });
  guessFeedback.textContent = 'Not quite. Type your next guess to try again.';
  guessFeedback.dataset.state = 'incorrect';
}

function fillLetters(startIndex, value) {
  if (previousGuessIncorrect) clearIncorrectGuess();

  const letters = normalizeLetters(value).slice(0, letterInputs.length - startIndex);
  letters.split('').forEach((letter, offset) => {
    letterInputs[startIndex + offset].value = letter;
  });

  const nextIndex = startIndex + letters.length;
  if (letterInputs.every((input) => input.value)) {
    checkGuess();
  } else if (nextIndex < letterInputs.length) {
    letterInputs[nextIndex].focus();
  } else {
    letterInputs[startIndex].focus();
  }
}

function revealAnswer(message) {
  if (isComplete) return;

  isComplete = true;
  answerCard.hidden = false;
  revealButton.setAttribute('aria-expanded', 'true');
  revealButton.disabled = true;
  revealButton.innerHTML = 'Answer revealed <svg class="reveal-check" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3.2 3.2L13 4.5" /></svg>';
  letterInputs.forEach((input) => { input.disabled = true; });
  guessFeedback.textContent = message;
  guessFeedback.dataset.state = 'correct';
}

letterInputs.forEach((input, index) => {
  input.addEventListener('input', () => {
    const letters = normalizeLetters(input.value);
    input.value = letters.slice(-1);

    if (previousGuessIncorrect) {
      const currentLetter = input.value;
      clearIncorrectGuess();
      if (!currentLetter) {
        letterInputs[0].focus();
        return;
      }
      input.value = currentLetter;
    }

    if (input.value && index < letterInputs.length - 1) {
      letterInputs[index + 1].focus();
    }

    if (letterInputs.every((letterInput) => letterInput.value)) checkGuess();
  });

  input.addEventListener('paste', (event) => {
    event.preventDefault();
    fillLetters(index, event.clipboardData?.getData('text') ?? '');
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (letterInputs.some((letterInput) => !letterInput.value)) {
        guessFeedback.textContent = 'Fill all six letters to make a guess.';
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      letterInputs[index - 1].focus();
    } else if (event.key === 'ArrowRight' && index < letterInputs.length - 1) {
      event.preventDefault();
      letterInputs[index + 1].focus();
    } else if (event.key === 'Backspace' && !input.value && index > 0) {
      letterInputs[index - 1].focus();
    }
  });

  input.addEventListener('focus', () => input.select());
});

revealButton?.addEventListener('click', () => {
  revealAnswer('Answer revealed. The best work starts with a clear why.');
});
