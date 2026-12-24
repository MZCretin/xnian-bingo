(() => {
  // src/i18n/locales.ts
  var locales = {
    en: { label: "English", hreflang: "en" },
    "zh-hans": { label: "\u7B80\u4F53\u4E2D\u6587", hreflang: "zh-Hans" },
    hi: { label: "\u0939\u093F\u0928\u094D\u0926\u0940", hreflang: "hi" },
    es: { label: "Espa\xF1ol", hreflang: "es" },
    ar: {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0641\u0635\u062D\u0649",
      hreflang: "ar",
      rtl: true,
    },
    fr: { label: "Fran\xE7ais", hreflang: "fr" },
    bn: { label: "\u09AC\u09BE\u0982\u09B2\u09BE", hreflang: "bn" },
    pt: { label: "Portugu\xEAs", hreflang: "pt" },
    id: { label: "Bahasa Indonesia", hreflang: "id" },
    ur: { label: "\u0627\u0631\u062F\u0648", hreflang: "ur", rtl: true },
    ru: { label: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", hreflang: "ru" },
    de: { label: "Deutsch", hreflang: "de" },
    ja: { label: "\u65E5\u672C\u8A9E", hreflang: "ja" },
    pcm: { label: "Naij\xE1", hreflang: null },
    "ar-eg": {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629",
      hreflang: "ar-EG",
      rtl: true,
    },
  };
  var localeIds = Object.keys(locales);

  // src/i18n/client.ts
  var rules = /* @__PURE__ */ new Map();
  var ruleFor = (locale) => {
    let rule = rules.get(locale);
    if (!rule) rules.set(locale, (rule = new Intl.PluralRules(locale)));
    return rule;
  };
  function fill(message, values = {}) {
    return message.replace(/\{(\w+)\}/g, (hole, name) =>
      name in values ? String(values[name]) : hole,
    );
  }
  function plural(
    message,
    count,
    values = {},
    locale = document.documentElement.lang,
  ) {
    const category = ruleFor(locale).select(count);
    const text =
      message[category] ??
      message.other ??
      Object.values(message).find((form) => typeof form === "string") ??
      "";
    return fill(text, { n: count, ...values });
  }
  function readText(root) {
    return JSON.parse(root.getAttribute("data-ui") ?? "{}");
  }

  // src/lib/classroom.ts
  function parseNames(text) {
    const names = [];
    for (const name of text.split(/[\n;,]+/)) {
      const clean = name.trim();
      if (clean && !names.includes(clean)) names.push(clean);
    }
    return names;
  }
  var copyText = (text) =>
    navigator.clipboard.writeText(text).then(
      () => true,
      () => false,
    );

  // src/lib/dom.ts
  function scoped(selector) {
    const root = document.querySelector(selector);
    if (!root) return void 0;
    return {
      root,
      el: (inner) => {
        const node2 = root.querySelector(inner);
        if (!node2) throw new Error(`Missing ${inner} inside ${selector}`);
        return node2;
      },
    };
  }

  // src/lib/share.ts
  var readHash = () => new URLSearchParams(location.hash.slice(1));
  var writeHash = (params) => {
    history.replaceState(null, "", `#${new URLSearchParams(params)}`);
  };

  // src/lib/storage.ts
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  // src/lib/random.ts
  function randomInt(max) {
    if (max <= 0) return 0;
    const value = new Uint32Array(1);
    const limit = Math.floor(4294967296 / max) * max;
    do crypto.getRandomValues(value);
    while (value[0] >= limit);
    return value[0] % max;
  }
  function shuffle(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index--) {
      const swap = randomInt(index + 1);
      [result[index], result[swap]] = [result[swap], result[index]];
    }
    return result;
  }

  // src/tools/bingo/cards.ts
  var HEADERS = ["B", "I", "N", "G", "O"];
  function makeDeck(mode, words) {
    if (mode === "words") return shuffle(words);
    return shuffle(
      Array.from({ length: Number(mode) }, (_, index) => String(index + 1)),
    );
  }
  var callName = (mode, value) => {
    const number = Number(value);
    if (mode !== "75" || Number.isNaN(number)) return value;
    return `${HEADERS[Math.floor((number - 1) / 15)]} ${number}`;
  };
  var subsets = (rows, size) => {
    if (size === 0) return [[]];
    if (rows.length < size) return [];
    const [first, ...rest] = rows;
    return [
      ...subsets(rest, size - 1).map((part) => [first, ...part]),
      ...subsets(rest, size),
    ];
  };
  var ticket = () => {
    for (let round = 0; round < 50; round++) {
      const counts = Array(9).fill(1);
      for (let spare = 0; spare < 6; spare++) {
        let column = randomInt(9);
        while (counts[column] === 3) column = (column + 1) % 9;
        counts[column] += 1;
      }
      const filled = [0, 0, 0];
      const plan = Array.from({ length: 9 }, () => []);
      const arrange = (column) => {
        if (column === 9) return true;
        const columnsLeft = 8 - column;
        for (const choice of shuffle(
          subsets(
            [0, 1, 2].filter((row) => filled[row] < 5),
            counts[column],
          ),
        )) {
          choice.forEach((row) => {
            filled[row] += 1;
          });
          const reachable = filled.every((count) => 5 - count <= columnsLeft);
          if (reachable && arrange(column + 1)) {
            plan[column] = choice;
            return true;
          }
          choice.forEach((row) => {
            filled[row] -= 1;
          });
        }
        return false;
      };
      if (!arrange(0)) continue;
      const card = Array.from({ length: 3 }, () => Array(9).fill(""));
      counts.forEach((count, column) => {
        const low = column === 0 ? 1 : column * 10;
        const high = column === 8 ? 90 : column * 10 + 9;
        const numbers = shuffle(
          Array.from({ length: high - low + 1 }, (_, index) => low + index),
        )
          .slice(0, count)
          .sort((a, b) => a - b);
        [...plan[column]].sort().forEach((row, index) => {
          card[row][column] = String(numbers[index]);
        });
      });
      return card;
    }
    return Array.from({ length: 3 }, (_, row) =>
      Array.from({ length: 9 }, (_2, column) =>
        column < 5 ? String(row * 9 + column + 1) : "",
      ),
    );
  };
  function makeCard(mode, words, free, freeSpace) {
    if (mode === "90") return ticket();
    if (mode === "words") {
      const need = free ? 24 : 25;
      if (words.length < need) return void 0;
      const chosen = shuffle(words).slice(0, need);
      if (free) chosen.splice(12, 0, freeSpace);
      const card2 = Array.from({ length: 5 }, (_, row) =>
        chosen.slice(row * 5, row * 5 + 5),
      );
      return card2;
    }
    const card = Array.from({ length: 5 }, () => Array(5).fill(""));
    for (let column = 0; column < 5; column++) {
      const low = column * 15 + 1;
      const numbers = shuffle(
        Array.from({ length: 15 }, (_, index) => low + index),
      ).slice(0, 5);
      numbers.forEach((number, row) => {
        card[row][column] = String(number);
      });
    }
    if (free) card[2][2] = freeSpace;
    return card;
  }
  function makeCards(mode, words, free, count, freeSpace) {
    const cards = [];
    const seen = /* @__PURE__ */ new Set();
    const first = makeCard(mode, words, free, freeSpace);
    if (!first) return void 0;
    for (
      let attempt = 0;
      cards.length < count && attempt < count * 200;
      attempt++
    ) {
      const card =
        attempt === 0 ? first : makeCard(mode, words, free, freeSpace);
      const signature = JSON.stringify(card);
      if (!seen.has(signature)) {
        seen.add(signature);
        cards.push(card);
      }
    }
    return cards;
  }

  // src/tools/bingo/tools/bingo/Tool.astro
  var KEY = "kitwombat.bingo";
  var node = (tag, className, content) => {
    const element = document.createElement(tag);
    element.className = className;
    if (content !== void 0) element.textContent = content;
    return element;
  };
  var scope = scoped("[data-bingo]");
  var caller = scoped("[data-caller]");
  if (scope && caller) {
    const text = readText(scope.root);
    const { el } = scope;
    const words = el("[data-words]");
    const wordsField = el("[data-words-field]");
    const count = el("[data-count]");
    const perPage = el("[data-per-page]");
    const free = el("[data-free]");
    const large = el("[data-large]");
    const make = el("[data-make]");
    const print = el("[data-print]");
    const link = el("[data-link]");
    const status = el("[data-status]");
    const sheet = document.querySelector("[data-sheet]");
    const { el: pick } = caller;
    const call = pick("[data-call]");
    const callHint = pick("[data-call-hint]");
    const callStatus = pick("[data-call-status]");
    const next = pick("[data-next]");
    const fresh = pick("[data-new]");
    const voice = pick("[data-voice]");
    const board = pick("[data-board]");
    const recent = pick("[data-recent]");
    const mode = () =>
      scope.root.querySelector('input[name="bingo-mode"]:checked')?.value ??
      "75";
    const say = (message, tone) => {
      status.textContent = message;
      if (tone) status.dataset.tone = tone;
      else delete status.dataset.tone;
    };
    const store = () =>
      save(KEY, {
        mode: mode(),
        count: count.valueAsNumber,
        perPage: perPage.value,
        free: free.checked,
        large: large.checked,
        words: words.value,
      });
    const syncMode = () => {
      const chosen = mode();
      wordsField.hidden = chosen !== "words";
      free.disabled = chosen === "90";
      free.closest("label").classList.toggle("is-off", chosen === "90");
    };
    const cardNode = (card, index) => {
      const box = node("div", "bg-card");
      const table = document.createElement("table");
      table.className = `bg-grid${mode() === "90" ? " is-ticket" : ""}${large.checked ? " is-large" : ""}`;
      box.style.setProperty(
        "--cell",
        `${mode() === "90" ? (perPage.value === "1" ? 44 : 26) : perPage.value === "1" ? 34 : 17}mm`,
      );
      if (mode() !== "90") {
        const head = document.createElement("thead");
        const line = document.createElement("tr");
        HEADERS.forEach((letter) => line.append(node("th", "", letter)));
        head.append(line);
        table.append(head);
      }
      const body = document.createElement("tbody");
      for (const row of card) {
        const line = document.createElement("tr");
        for (const value of row)
          line.append(node("td", value ? "" : "is-blank", value));
        body.append(line);
      }
      table.append(body);
      box.append(
        table,
        node("p", "bg-caption", fill(text.cardCaption, { n: index + 1 })),
      );
      return box;
    };
    const build = () => {
      const chosen = mode();
      const list = chosen === "words" ? parseNames(words.value) : [];
      const wanted = Math.max(
        1,
        Math.min(60, Math.round(count.valueAsNumber) || 1),
      );
      count.value = String(wanted);
      const cards = makeCards(
        chosen,
        list,
        chosen === "90" ? false : free.checked,
        wanted,
        text.freeSpace,
      );
      if (!cards) {
        say(fill(text.needWords, { n: free.checked ? 24 : 25 }), "error");
        sheet.removeAttribute("data-ready");
        print.disabled = true;
        link.disabled = true;
        return;
      }
      const pages = [];
      const size = Number(perPage.value);
      for (let index = 0; index < cards.length; index += size) {
        const page = node("div", "paper");
        cards
          .slice(index, index + size)
          .forEach((card, offset) =>
            page.append(cardNode(card, index + offset)),
          );
        pages.push(page);
      }
      sheet.replaceChildren(...pages);
      sheet.dataset.ready = "";
      print.disabled = false;
      link.disabled = false;
      const made =
        chosen === "words"
          ? text.madeWordCards
          : chosen === "90"
            ? text.made90Cards
            : text.made75Cards;
      say(plural(made, cards.length), "ok");
      newGame();
    };
    let deck = [];
    let called = [];
    const paintCaller = () => {
      const chosen = mode();
      const values =
        chosen === "words"
          ? parseNames(words.value)
          : Array.from({ length: Number(chosen) }, (_, index) =>
              String(index + 1),
            );
      board.classList.toggle("is-words", chosen === "words");
      board.replaceChildren(
        ...values.map((value) => {
          const item = node(
            "li",
            called.includes(value) ? "is-called" : "",
            chosen === "words" ? value : value.padStart(2, "0"),
          );
          return item;
        }),
      );
      recent.replaceChildren(
        ...[...called]
          .reverse()
          .map((value) => node("li", "", callName(chosen, value))),
      );
    };
    const newGame = () => {
      const chosen = mode();
      const list = chosen === "words" ? parseNames(words.value) : [];
      deck = makeDeck(chosen, list);
      called = [];
      call.textContent = "\u2013";
      callHint.textContent =
        chosen === "words"
          ? plural(text.wordsInTheHat, deck.length)
          : fill(text.numbersInTheHat, { n: deck.length });
      next.disabled = deck.length === 0;
      fresh.disabled = false;
      callStatus.textContent = "";
      paintCaller();
    };
    next.addEventListener("click", () => {
      const value = deck.pop();
      if (value === void 0) return;
      called.push(value);
      const chosen = mode();
      const name = callName(chosen, value);
      call.textContent = value;
      callHint.textContent = chosen === "75" ? name : "";
      callStatus.textContent = deck.length
        ? plural(text.calledSoFar, called.length, {
            total: called.length + deck.length,
          })
        : plural(text.allCalled, called.length);
      next.disabled = deck.length === 0;
      paintCaller();
      if (
        voice.getAttribute("aria-pressed") === "true" &&
        "speechSynthesis" in window
      ) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(name));
      }
    });
    fresh.addEventListener("click", newGame);
    if ("speechSynthesis" in window) {
      voice.hidden = false;
      voice.addEventListener("click", () => {
        const on = voice.getAttribute("aria-pressed") !== "true";
        voice.setAttribute("aria-pressed", String(on));
        if (!on) window.speechSynthesis.cancel();
      });
    }
    scope.root.querySelectorAll('input[name="bingo-mode"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        syncMode();
        store();
      });
    });
    [count, perPage, free, large, words].forEach((field) =>
      field.addEventListener("input", store),
    );
    make.addEventListener("click", build);
    print.addEventListener("click", () => window.print());
    link.addEventListener("click", async () => {
      writeHash({
        m: mode(),
        n: count.value,
        p: perPage.value,
        f: free.checked ? "1" : "0",
        l: large.checked ? "1" : "0",
        w: mode() === "words" ? parseNames(words.value).join(",") : "",
      });
      const copied = await copyText(location.href);
      say(copied ? text.linkCopied : text.copyBlocked, copied ? "ok" : "error");
    });
    const saved = load(KEY, {
      mode: "75",
      count: 8,
      perPage: "2",
      free: true,
      large: false,
      words: "",
    });
    const shared = readHash();
    const chosenMode = shared.get("m") ?? saved.mode;
    scope.root.querySelector(
      `input[name="bingo-mode"][value="${chosenMode}"]`,
    ).checked = true;
    words.value = shared.get("w")?.split(",").join("\n") ?? saved.words;
    count.value = shared.get("n") ?? String(saved.count);
    perPage.value = shared.get("p") ?? saved.perPage;
    free.checked = (shared.get("f") ?? (saved.free ? "1" : "0")) === "1";
    large.checked = (shared.get("l") ?? (saved.large ? "1" : "0")) === "1";
    syncMode();
    make.disabled = false;
    newGame();
    if (shared.has("m")) build();
    else say(text.start);
  }
})();
