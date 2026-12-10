const games = [
  [
    "Kiss Attack",
    "Reflex",
    "Catch the moving target in 20 seconds.",
    "kiss-attack.webp",
  ],
  [
    "Tic-Tac-Love",
    "Two players",
    "Take turns on the same phone.",
    "tic-tac-love.webp",
  ],
  [
    "Know Your Partner",
    "Two players",
    "Guess what your partner would choose.",
    "couple.webp",
  ],
  [
    "Mind Reader",
    "Two players",
    "Make the same choice without speaking.",
    "mind-reader.webp",
  ],
  [
    "Love Rush",
    "Runner",
    "Switch lanes, jump and collect hearts.",
    "love-rush.webp",
  ],
  [
    "Who’s More Likely To?",
    "Two players",
    "Find out how often you agree.",
    "wedding.webp",
  ],
  [
    "Penalty Showdown",
    "Sports",
    "Beat the keeper in five shots.",
    "penalty-showdown.webp",
  ],
  [
    "The Doll vs The Don",
    "Fighting",
    "Win a sparring match against the computer.",
    "fight-concept.webp",
  ],
];

const prompts = {
  "Know Your Partner": [
    ["Their ideal date?", "Beach", "Cinema", "Dinner at home"],
    ["Their favorite treat?", "Chocolate", "Chips", "Pastry"],
    ["Their perfect Saturday?", "Sleep in", "Go exploring", "Stay up late"],
    ["Their road-trip soundtrack?", "Old favorites", "New music", "A podcast"],
    ["Their dream gift?", "A letter", "A surprise weekend", "A handmade gift"],
  ],
  "Mind Reader": [
    ["Pick a time of day.", "Sunrise", "Sunset", "Midnight"],
    ["Pick a drink.", "Coffee", "Tea", "Fresh juice"],
    ["Pick a weekend escape.", "City", "Beach", "Mountains"],
    ["Pick a movie night.", "Horror", "Comedy", "Romance"],
    ["Pick a memory to keep.", "A photo", "A voice note", "A letter"],
  ],
  "Who’s More Likely To?": [
    ["Who steals fries from the other plate?", "Sofia", "Ismail"],
    ["Who apologizes first?", "Sofia", "Ismail"],
    ["Who packs at the last minute?", "Sofia", "Ismail"],
    ["Who turns a short drive into a road trip?", "Sofia", "Ismail"],
    ["Who plans the best surprises?", "Sofia", "Ismail"],
  ],
};

function element(tag, text, parent) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  parent?.append(node);
  return node;
}
function button(root, label, onClick) {
  const control = element("button", label, root);
  control.type = "button";
  control.onclick = onClick;
  return control;
}

export function mountArcade(root, { name, saveScore, artURL }) {
  const hub = element("section", "", root);
  hub.className = "arcade-hub";
  element("h2", "The Doll & The Don Arcade", hub);
  element("p", "Finish a round to earn 10 Love Coins, up to 100 a day.", hub);
  const menu = element("div", "", hub);
  menu.className = "arcade-menu";
  const dialog = element("dialog", "", document.body);
  dialog.className = "arcade-dialog";
  dialog.setAttribute("aria-labelledby", "arcade-title");
  let stop = () => {};
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    stop();
    dialog.replaceChildren();
  });
  for (const [game, genre, description, art] of games) {
    const card = button(menu, "", () => open(game, genre, description, art));
    card.style.setProperty(
      "--arcade-art",
      `url("${new URL(art, document.baseURI).href}")`,
    );
    element("small", genre, card);
    element("strong", game, card);
  }
  return {
    openPenalties: () =>
      open(...games.find(([game]) => game === "Penalty Showdown")),
    close: () => {
      if (dialog.open) dialog.close();
    },
  };

  function open(game, genre, description, art) {
    stop();
    dialog.replaceChildren();
    dialog.style.setProperty(
      "--arcade-art",
      `url("${new URL(art, document.baseURI).href}")`,
    );
    const header = element("header", "", dialog);
    header.className = "arcade-header";
    button(header, "Back to arcade", () => dialog.close());
    const heading = element("h2", game, header);
    heading.id = "arcade-title";
    const arena = element("div", "", dialog);
    arena.className = "arcade-arena";
    if (!dialog.open) dialog.showModal();

    function intro() {
      arena.replaceChildren();
      const cover = element("div", "", arena);
      cover.className = "arcade-cover";
      element("small", genre, cover);
      element("p", description, cover);
      button(cover, "Start game", play).focus();
    }

    function play() {
      stop();
      stop = () => {};
      arena.replaceChildren();
      const info = element("p", "", arena);
      info.className = "arcade-score";
      info.setAttribute("aria-live", "polite");
      const grid = element("div", "", arena);
      grid.className = "arcade-board";
      let finished = false;
      const roundId = crypto.randomUUID();

      function finish(score, summary) {
        if (finished) return;
        finished = true;
        stop();
        grid.replaceChildren();
        grid.className = "arcade-result";
        info.textContent = summary;
        const reward = element("p", "Saving your round…", grid);
        reward.setAttribute("role", "status");
        async function collect() {
          retry.hidden = true;
          replay.disabled = true;
          try {
            const coins = await saveScore(game, score, roundId);
            reward.textContent = coins
              ? "+" + coins + " Love Coins"
              : "Score saved. Daily coin limit reached.";
          } catch (error) {
            reward.textContent = error.message || "Could not save your round.";
            retry.hidden = false;
          } finally {
            replay.disabled = false;
          }
        }
        const retry = button(grid, "Retry reward", collect);
        const replay = button(grid, "Play again", play);
        collect();
      }

      if (
        ["Love Rush", "Penalty Showdown", "The Doll vs The Don"].includes(game)
      ) {
        info.textContent = description;
        grid.className = "arcade-action";
        stop = window.actionGame(game, grid, { name, artURL }, (score) =>
          finish(
            score,
            game === "Penalty Showdown"
              ? `${score} of 5 goals`
              : game === "Love Rush"
                ? `${score} points`
                : score
                  ? "You won the match"
                  : "Your opponent won",
          ),
        );
      } else if (game === "Kiss Attack") {
        let target = -1;
        let score = 0;
        const end = performance.now() + 20000;
        const cells = Array.from({ length: 9 }, (_, index) =>
          button(grid, "", () => {
            if (index === target) {
              score += 10;
              move();
              showScore();
            }
          }),
        );
        function move() {
          target = (target + 1 + Math.floor(Math.random() * 8)) % 9;
          cells.forEach((cell, index) => {
            cell.dataset.target = String(index === target);
            cell.setAttribute(
              "aria-label",
              index === target ? "Heart target" : "Empty tile " + (index + 1),
            );
          });
        }
        function showScore() {
          const seconds = Math.max(
            0,
            Math.ceil((end - performance.now()) / 1000),
          );
          info.textContent = `${score} points · ${seconds}s`;
          if (!seconds) finish(score, `Final score · ${score}`);
        }
        move();
        showScore();
        const countdown = setInterval(showScore, 200);
        const shifts = setInterval(move, 900);
        stop = () => {
          clearInterval(countdown);
          clearInterval(shifts);
        };
      } else if (game === "Tic-Tac-Love") {
        const board = Array(9).fill("");
        const lines = [
          [0, 1, 2],
          [3, 4, 5],
          [6, 7, 8],
          [0, 3, 6],
          [1, 4, 7],
          [2, 5, 8],
          [0, 4, 8],
          [2, 4, 6],
        ];
        let turn = "X";
        info.textContent = "Sofia’s turn";
        const cells = board.map((_, index) => {
          const cell = button(grid, "", () => {
            if (board[index]) return;
            board[index] = turn;
            cell.textContent = turn;
            cell.dataset.mark = turn;
            cell.setAttribute(
              "aria-label",
              "Square " + (index + 1) + ", " + turn,
            );
            const winner = lines.find((line) =>
              line.every((place) => board[place] === turn),
            );
            if (winner || board.every(Boolean)) {
              const winnerName = turn === "X" ? "Sofia" : "Ismail";
              if (winner)
                winner.forEach((place) => {
                  cells[place].dataset.winner = "true";
                });
              cells.forEach((item) => {
                item.disabled = true;
              });
              info.textContent = winner ? winnerName + " wins" : "Draw";
              const actions = element("div", "", arena);
              actions.className = "arcade-result";
              button(actions, "Continue", () =>
                finish(
                  winner && winnerName === name() ? 10 : 0,
                  info.textContent,
                ),
              );
              return;
            }
            turn = turn === "X" ? "O" : "X";
            info.textContent = (turn === "X" ? "Sofia" : "Ismail") + "’s turn";
          });
          cell.setAttribute("aria-label", "Empty square " + (index + 1));
          return cell;
        });
      } else {
        grid.className = "arcade-quiz";
        let index = 0;
        let answer, guess;
        let points = 0;
        const questions = prompts[game];
        const guessing = game === "Know Your Partner";
        function question(player) {
          grid.replaceChildren();
          const [prompt, ...choices] = questions[index];
          info.textContent = `Round ${index + 1} of ${questions.length} · ${player}`;
          element("h3", prompt, grid);
          for (const choice of choices)
            button(grid, choice, () => {
              if (answer === undefined) {
                answer = choice;
                grid.replaceChildren();
                info.textContent =
                  "Pass the phone to " + (index % 2 === 0 ? "Ismail" : "Sofia");
                button(grid, "I’m ready", () =>
                  question(
                    (index % 2 === 0 ? "Ismail" : "Sofia") +
                      (guessing ? " guesses" : " chooses"),
                  ),
                ).focus();
              } else {
                guess = choice;
                if (answer === guess) points += 10;
                grid.replaceChildren();
                info.textContent =
                  answer === guess ? "Match · +10" : "Different choices";
                element("p", `${answer} / ${guess}`, grid);
                button(
                  grid,
                  index + 1 === questions.length ? "See results" : "Next round",
                  () => {
                    index++;
                    answer = undefined;
                    if (index === questions.length)
                      finish(
                        points,
                        `${points / 10} of ${questions.length} matches`,
                      );
                    else
                      question(
                        index % 2 === 0 ? "Sofia chooses" : "Ismail chooses",
                      );
                  },
                ).focus();
              }
            });
        }
        question("Sofia chooses");
      }
    }
    intro();
  }
}
