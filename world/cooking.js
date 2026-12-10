export const recipes = {
  tagine: {
    name: "Chicken tagine",
    ingredients: "Chicken, vegetables, olives and preserved lemon",
    prep: "Chop vegetables",
    cook: "Stir the tagine",
  },
  pasta: {
    name: "Tomato herb pasta",
    ingredients: "Pasta, tomatoes, garlic and herbs",
    prep: "Chop tomatoes and herbs",
    cook: "Toss the pasta",
  },
};

export const dishArt = (recipe, stage) =>
  `world/assets/cook-${recipe}-${stage}.webp`;

export function mountCooking({ onStage, onPlate }) {
  let dialog;
  let frame;

  function close() {
    dialog?.close();
  }

  function open() {
    if (dialog?.open) return;
    const panel = document.createElement("dialog");
    dialog = panel;
    panel.className = "cook-dialog";
    panel.setAttribute("aria-labelledby", "cook-heading");
    const header = document.createElement("header");
    const heading = document.createElement("h2");
    heading.id = "cook-heading";
    heading.textContent = "Dinner for two";
    const x = document.createElement("button");
    x.type = "button";
    x.textContent = "Close";
    x.onclick = close;
    header.append(heading, x);
    const content = document.createElement("div");
    panel.append(header, content);
    panel.addEventListener(
      "close",
      () => {
        cancelAnimationFrame(frame);
        panel.remove();
        if (dialog === panel) {
          dialog = undefined;
          onStage(null);
        }
      },
      { once: true },
    );
    for (const [id, recipe] of Object.entries(recipes)) {
      const choice = document.createElement("button");
      choice.type = "button";
      choice.className = "cook-recipe";
      const art = new Image();
      art.src = dishArt(id, 3);
      art.alt = "";
      const title = document.createElement("strong");
      title.textContent = recipe.name;
      const ingredients = document.createElement("small");
      ingredients.textContent = recipe.ingredients;
      choice.append(art, title, ingredients);
      choice.onclick = () => play(id, recipe);
      content.append(choice);
    }
    document.body.append(panel);
    panel.showModal();

    function play(id, recipe) {
      heading.textContent = recipe.name;
      content.replaceChildren();
      const skillet = document.createElement("figure");
      skillet.className = "cook-skillet";
      const art = new Image();
      art.alt = "";
      skillet.append(art);
      const status = document.createElement("p");
      status.setAttribute("role", "status");
      const heat = document.createElement("div");
      heat.className = "cook-heat";
      heat.hidden = true;
      const meter = document.createElement("progress");
      meter.max = 100;
      meter.setAttribute("aria-label", "Pan heat");
      const cue = document.createElement("span");
      heat.append(meter, cue);
      const action = document.createElement("button");
      action.type = "button";
      content.append(skillet, status, heat, action);

      let toss;
      function show(stage, effect) {
        art.src = dishArt(id, stage);
        skillet.dataset.stage = stage;
        if (effect && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          toss?.cancel();
          toss = art.animate(
            [
              { transform: "translateY(0) rotate(0)" },
              { transform: "translateY(-15px) rotate(-5deg)" },
              { transform: "translateY(0) rotate(0)" },
            ],
            { duration: 320, easing: "ease-out" },
          );
        }
        onStage(id, stage);
      }

      let cuts = 0;
      let stirs = 0;
      let clock;
      let ready = false;
      show(0);
      status.textContent = recipe.ingredients;
      action.textContent = recipe.prep;
      action.onclick = () => {
        cuts++;
        show(1, true);
        status.textContent = `Prep ${cuts} of 4`;
        if (cuts < 4) return;
        action.textContent = "Start cooking";
        status.textContent = "Ingredients ready.";
        action.onclick = startCooking;
      };
      action.focus();

      function startCooking() {
        heat.hidden = false;
        show(2);
        action.textContent = recipe.cook;
        status.textContent = "Stir when the heat is in the gold zone.";
        clock = performance.now();
        frame = requestAnimationFrame(tick);
        action.onclick = () => {
          if (!ready) {
            status.textContent = "Wait for the gold zone, then stir.";
            return;
          }
          stirs++;
          show(2, true);
          status.textContent = `Stir ${stirs} of 3`;
          ready = false;
          heat.dataset.ready = "false";
          clock = performance.now();
          if (stirs < 3) return;
          cancelAnimationFrame(frame);
          heat.hidden = true;
          show(3);
          status.textContent = "Dinner is ready to plate.";
          action.textContent = "Plate dinner";
          action.onclick = async () => {
            action.disabled = true;
            if (await onPlate(id)) close();
            else {
              action.disabled = false;
              status.textContent = "Dinner couldn’t save. Try plating again.";
            }
          };
        };
      }

      function tick(time) {
        const cycle = Math.max(0, time - clock) % 2400;
        meter.value = cycle / 24;
        ready = cycle >= 700 && cycle <= 1800;
        heat.dataset.ready = String(ready);
        const text = ready ? "Stir now" : "Wait for the heat";
        if (cue.textContent !== text) cue.textContent = text;
        frame = requestAnimationFrame(tick);
      }
    }
  }
  return { open, close };
}
