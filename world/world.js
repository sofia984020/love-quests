import { furnitureFootprints, planWalk, stepWalk } from "./movement.js";
import {
  rooms,
  furniture,
  wardrobeFor,
  outfitRow,
  catalogItem,
  worldStorage,
} from "./save.js?v=kitchen-1";

const assets = "world/assets/";
const width = 900;
const height = 540;
const seats = new Set([
  "Velvet sofa",
  "Cream ottoman",
  "Wicker lounge",
  "Velvet accent chair",
]);
const starterFurniture = [
  { name: "Velvet sofa", room: "Living room", x: 260, y: 405 },
  { name: "Burgundy bed", room: "Bedroom", x: 425, y: 419 },
  { name: "Wicker lounge", room: "Balcony", x: 245, y: 402 },
];
const poses = {
  "sofia-sit": [0, 1],
  "ismail-sit": [2, 3],
  "sofia-sleep": [4, 5],
  "ismail-sleep": [6, 7],
  hug: [8, 9],
  dance: [10, 11],
};
let engine;
function loadEngine() {
  if (window.Phaser) return Promise.resolve();
  engine ||= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js";
    script.integrity =
      "sha384-AvQiDMZAVLda3VtAoU5MCfBz8pzXhteb2CiUJeKBmPlWzpXj1uJ96Km11+YuFNu/";
    script.crossOrigin = "anonymous";
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      engine = undefined;
      reject(new Error("The game engine could not load. Try again."));
    };
    document.head.append(script);
  });
  return engine;
}

export function mountWorld(root, context) {
  const shell = document.createElement("section");
  shell.className = "little-world";
  shell.innerHTML = `
    <header class="world-header"><h2>Our Little World</h2><output class="wallet"></output></header>
    <nav class="room-nav" aria-label="Locations"></nav>
    <div class="world-stage" aria-label="Walkable room"><p class="world-location-sign" hidden>TAGHAZOUT</p></div>
    <p class="world-hint" aria-live="polite"></p>
    <div class="world-interactions" aria-label="Character interactions"></div>
    <div class="world-tools" aria-label="World tools"></div>
    <section class="world-drawer"></section>`;
  root.prepend(shell);
  const query = (selector) => shell.querySelector(selector);
  const stage = query(".world-stage");
  const nav = query(".room-nav");
  const sign = query(".world-location-sign");
  const interactions = query(".world-interactions");
  const tools = query(".world-tools");
  const drawer = query(".world-drawer");
  const hint = query(".world-hint");
  const wallet = query(".wallet");
  const transact = worldStorage(context);
  let state,
    scene,
    game,
    accountKey,
    selected,
    playingUntil = 0,
    busy = false;
  let tab = "Wardrobe";
  let lastIdentity = "";
  let visible = false;

  function button(parent, label, action, pressed) {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = label;
    if (pressed !== undefined)
      element.setAttribute("aria-pressed", String(pressed));
    element.onclick = action;
    parent.append(element);
    return element;
  }

  function status(message) {
    hint.textContent = message;
  }

  async function change(edit, message) {
    if (!state || busy) return;
    busy = true;
    shell.setAttribute("aria-busy", "true");
    try {
      state = await transact(edit);
      const announcement = typeof message === "function" ? message() : message;
      render();
      status(announcement);
    } catch (error) {
      status(error.message);
    } finally {
      busy = false;
      shell.removeAttribute("aria-busy");
    }
  }

  function renderInteractions() {
    interactions.replaceChildren();
    if (!scene || !state) return;
    if (selected) {
      button(interactions, "Place here", () =>
        floor(previewPosition().x, previewPosition().y),
      );
      button(interactions, "Cancel placement", () => {
        selected = undefined;
        render();
        status("Placement canceled.");
      });
      return;
    }
    if (scene.activity) {
      const labels = {
        sit: "Stand up",
        sleep: "Wake up",
        hug: "Stop hug",
        dance: "Stop dancing",
      };
      button(interactions, labels[scene.activity.name], () =>
        scene.stopActivity(),
      );
      return;
    }
    if (state.room === "Kitchen") {
      button(interactions, "Cook dinner for my " + (context.name() === "Sofia" ? "husband" : "wife"), cookDinner);
    }
    const seat = scene.props.find(({ item }) => seats.has(item.name));
    const bed = scene.props.find(({ item }) => item.name === "Burgundy bed");
    if (seat) button(interactions, "Sit", () => scene.interact("sit", seat));
    if (bed) button(interactions, "Sleep", () => scene.interact("sleep", bed));
    button(interactions, "Hug", () => scene.interact("hug"));
    button(interactions, "Dance", () => scene.interact("dance"));
    if (
      state.room === "Beach" ||
      scene.props.some(({ item }) => item.name === "PlayStation setup")
    )
      button(interactions, "Penalty Showdown", context.openPenalties);
  }

  function render() {
    if (!state) return;
    wallet.textContent = state.coins + " Love Coins";
    nav.replaceChildren();
    sign.hidden = state.room !== "Taghazout";
    for (const room of Object.keys(rooms))
      button(
        nav,
        room === "Beach" ? "Agadir Beach" : room,
        () => {
          selected = undefined;
          change((save) => {
            save.room = room;
          }, room);
        },
        state.room === room,
      );
    tools.replaceChildren();
    for (const name of ["Wardrobe", "Furniture", "Cat"])
      button(
        tools,
        name,
        () => {
          selected = undefined;
          tab = name;
          render();
          status("Tap the floor to walk.");
        },
        name === tab,
      );
    button(tools, "Daily coins", () => {
      const today = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Africa/Casablanca",
      }).format(new Date());
      change((save) => {
        if (save.daily === today)
          throw new Error("Today’s 10 Love Coins have already been claimed.");
        save.daily = today;
        save.coins += 10;
      }, "10 Love Coins added.");
    });
    drawer.replaceChildren();
    if (tab === "Cat") {
      const petInfo = document.createElement("p");
      petInfo.textContent = state.pet
        ? `${state.pet} · Meals ${state.fed} · Play sessions ${state.played}`
        : "Adopt a chocolate Persian to keep you company at home.";
      const portrait = document.createElement("img");
      portrait.src = assets + "persian-3.webp";
      portrait.alt = "Dark brown Persian cat with amber eyes";
      portrait.className = "persian-portrait";
      drawer.append(portrait, petInfo);
      if (state.pet) {
        button(drawer, "Feed", () =>
          change((save) => {
            save.fed++;
          }, "Dinner is served."),
        );
        button(drawer, "Play", () =>
          change(
            (save) => {
              save.played++;
            },
            () => {
              playingUntil = performance.now() + 5000;
              return "Your cat is following you.";
            },
          ),
        );
      } else {
        const name = document.createElement("input");
        name.maxLength = 40;
        name.placeholder = "Cat’s name";
        name.setAttribute("aria-label", "Cat’s name");
        drawer.append(name);
        button(drawer, "Adopt", () => {
          const value = name.value.trim();
          if (!value) return status("Give your cat a name.");
          change(
            (save) => {
              save.pet ||= value;
            },
            "Welcome home, " + value + ".",
          );
        });
      }
    } else {
      const clothes = tab === "Wardrobe";
      drawer.className = "world-drawer world-catalog";
      const items = clothes
        ? wardrobeFor(context.name()).filter(
            (item) => (item.name === "Swimwear") === (state.room === "Beach"),
          )
        : furniture;
      if (!clothes)
        button(
          drawer,
          "Walk",
          () => {
            selected = undefined;
            render();
            status("Tap the floor to walk.");
          },
          !selected,
        );
      items.forEach((item, index) => {
        const owned = state.items.includes(item.name) || item.price === 0;
        const active = clothes
          ? item.row ===
            outfitRow(context.name(), state.outfits[context.name()], state.room)
          : selected === item.name;
        const action = button(
          drawer,
          active
            ? clothes
              ? "Wearing"
              : "Placing"
            : owned
              ? clothes
                ? "Wear"
                : "Place"
              : item.price + " coins",
          () => {
            if (clothes && item.name === "Swimwear") return;
            if (clothes)
              change((save) => {
                purchase(save, item);
                save.outfits[context.name()] = item.name;
              }, item.label + " equipped.");
            else {
              scene?.stopActivity(false);
              selected = item.name;
              render();
              stage.scrollIntoView({ block: "center", behavior: "instant" });
              status(
                "Tap the floor or choose Place here. Coins are spent only when the item is saved.",
              );
            }
          },
          active,
        );
        const img = document.createElement("img");
        img.alt = "";
        const file =
          (clothes
            ? context.name().toLowerCase() + "-" + item.row + "-0"
            : "furniture-" + index) + ".webp";
        img.src = clothes ? context.artURL(file, assets + file) : assets + file;
        const label = document.createElement("strong");
        label.textContent = item.label || item.name;
        action.prepend(img, label);
      });
      if (
        !clothes &&
        selected &&
        state.furniture.some(
          (item) => item.name === selected && item.room === state.room,
        )
      ) {
        const itemName = selected;
        button(drawer, "Put away " + itemName.toLowerCase(), () =>
          change((save) => {
            save.furniture = save.furniture.filter(
              (item) => item.name !== itemName || item.room !== save.room,
            );
            selected = undefined;
          }, "Furniture returned to storage."),
        );
      }
    }
    if (tab === "Cat") drawer.className = "world-drawer cat-drawer";
    scene?.refresh();
    renderInteractions();
  }

  function purchase(save, item) {
    if (!item.price || save.items.includes(item.name)) return;
    if (save.coins < item.price)
      throw new Error(
        "You need " + (item.price - save.coins) + " more Love Coins.",
      );
    save.coins -= item.price;
    save.items.push(item.name);
  }

  function previewPosition() {
    return { x: 620, y: 445 };
  }

  function cookDinner() {
    if (!scene || state?.room !== "Kitchen") return;
    scene.walk(715, 425);
    status("Heading to the stove to cook dinner…");
    const currentScene = scene;
    scene.time.delayedCall(1800, () => {
      if (scene !== currentScene || state?.room !== "Kitchen") return;
      status("Cooking dinner for " + (context.name() === "Sofia" ? "Ismail" : "Sofia") + " ♥");
      const steam = scene.add.text(715, 245, "♨", { fontSize: "42px", color: "#ffffff" }).setOrigin(0.5).setDepth(600);
      scene.tweens.add({ targets: steam, y: 205, alpha: 0, duration: 1400, repeat: 2, onComplete: () => {
        steam.destroy();
        if (state?.room === "Kitchen") status("Dinner is ready! ♥");
      } });
    });
  }

  function floor(x, y) {
    if (!state) return;
    if (!selected) {
      if (state.room === "Kitchen" && x >= 650 && x <= 785 && y >= 235 && y <= 380) {
        interactions.replaceChildren();
        button(interactions, "Cook dinner for my " + (context.name() === "Sofia" ? "husband" : "wife"), cookDinner);
        button(interactions, "Cancel", renderInteractions);
        status("Stove · Choose an activity.");
        return;
      }
      const prop = scene.props.findLast(
        ({ image, item }) =>
          (seats.has(item.name) || item.name === "Burgundy bed" || item.name === "PlayStation setup") &&
          window.Phaser.Geom.Rectangle.Contains(image.getBounds(), x, y),
      );
      if (prop?.item.name === "PlayStation setup") {
        interactions.replaceChildren();
        button(interactions, "Watch TV together", () => {
          scene.walk(prop.item.x, prop.item.y + 30);
          status("TV time together!");
        });
        button(interactions, "Play PS5 together", () => {
          scene.walk(prop.item.x, prop.item.y + 30);
          status("PS5 game night!");
        });
        button(interactions, "Penalty Showdown", context.openPenalties);
        button(interactions, "Cancel", renderInteractions);
        return;
      }
      if (prop)
        return scene.interact(
          prop.item.name === "Burgundy bed" ? "sleep" : "sit",
          prop,
        );
      if (y >= 336) scene.walk(x, y);
      return;
    }
    if (y < 336) return status("Tap the floor below the furniture preview.");
    const name = selected;
    change(
      (save) => {
        purchase(save, catalogItem(name));
        save.furniture = save.furniture.filter((item) => item.name !== name);
        save.furniture.push({
          name,
          room: save.room,
          x: Math.max(90, Math.min(810, x)),
          y: Math.min(510, y),
        });
      },
      () => {
        selected = undefined;
        return name + " placed.";
      },
    );
  }

  function launch() {
    const Phaser = window.Phaser;
    if (!Phaser)
      throw new Error(
        "The game engine could not load. Reload the page to try again.",
      );
    class Apartment extends Phaser.Scene {
      preload() {
        for (const file of Object.values(rooms)) {
          if (file === "kitchen") this.load.image(file, "room-kitchen.webp?v=2");
          else this.load.image(file, assets + "room-" + file + ".webp");
        }
        for (const identity of ["Sofia", "Ismail"])
          for (const { row } of wardrobeFor(identity)) {
            const name = identity.toLowerCase();
            for (let col = 0; col < 4; col++) {
              const key = `${name}-${row}-${col}`;
              this.load.image(
                key,
                context.artURL(key + ".webp", assets + key + ".webp"),
              );
            }
          }
        furniture.forEach((_, index) =>
          this.load.image("f" + index, assets + "furniture-" + index + ".webp"),
        );
        for (let i = 0; i < 12; i++)
          this.load.image(
            "pose" + i,
            context.artURL(
              "pose-" + i + ".webp",
              assets + "pose-" + i + ".webp",
            ),
          );
        for (let i = 0; i < 4; i++)
          this.load.image("cat" + i, assets + "persian-" + i + ".webp");
      }
      create() {
        this.back = this.add
          .image(width / 2, height / 2, "living-room")
          .setDisplaySize(width, height);
        this.props = [];
        this.preview = this.add
          .image(620, 445, "f0")
          .setOrigin(0.5, 1)
          .setAlpha(0.54)
          .setVisible(false)
          .setDepth(550);
        this.shadow = this.add.ellipse(0, 0, 65, 17, 0x1e1429, 0.4);
        this.sprite = this.add.sprite(450, 470, "sofia-0-0").setOrigin(0.5, 1);
        this.pose = this.add
          .sprite(0, 0, "pose0")
          .setOrigin(0.5, 1)
          .setVisible(false);
        this.companion = this.add
          .sprite(0, 0, "ismail-0-0")
          .setOrigin(0.5, 1)
          .setVisible(false);
        this.pet = this.add.sprite(290, 490, "cat0").setOrigin(0.5, 1);
        this.motion = { route: [], speed: 0 };
        this.partnerMotion = { route: [], speed: 0 };
        this.footprints = [];
        this.keys = this.input.keyboard.createCursorKeys();
        this.input.keyboard.disableGlobalCapture();
        this.input.on("pointerdown", (pointer) =>
          floor(pointer.worldX, pointer.worldY),
        );
        this.anims.create({
          key: "cat-walk",
          frames: [0, 1, 2, 1].map((i) => ({ key: "cat" + i })),
          frameRate: 7,
          repeat: -1,
        });
        for (const identity of ["Sofia", "Ismail"])
          for (const { row } of wardrobeFor(identity)) {
            const name = identity.toLowerCase();
            const key = name + "-" + row;
            this.anims.create({
              key,
              frames: [1, 2, 3, 2].map((i) => ({ key: key + "-" + i })),
              frameRate: 8,
              repeat: -1,
            });
          }
        for (const [key, frames] of Object.entries(poses)) {
          this.anims.create({
            key: "activity-" + key,
            frames: frames.map((i) => ({ key: "pose" + i })),
            frameRate: key.endsWith("sleep") ? 1 : key === "dance" ? 2 : 3,
            repeat: key.endsWith("sleep") || key === "dance" ? -1 : 0,
          });
        }
        scene = this;
        this.refresh();
        renderInteractions();
      }
      refresh() {
        if (!state) return;
        if (this.room !== state.room) {
          this.stopActivity(false);
          this.room = state.room;
          this.back.setTexture(rooms[this.room]);
          const scale = Math.max(
            width / this.back.width,
            height / this.back.height,
          );
          this.back.setScale(scale);
          this.sprite.setPosition(450, 470);
          this.pet.setPosition(290, 490);
          this.motion = { route: [], speed: 0 };
        }
        this.props.forEach(({ image }) => image.destroy());
        const placed = state.furniture.filter(
          (item) => item.room === this.room,
        );
        const starters = starterFurniture.filter(
          (item) =>
            item.room === this.room &&
            !placed.some((prop) => prop.name === item.name),
        );
        this.props = [
          ...starters.map((item) => ({ ...item, starter: true })),
          ...placed,
        ].map((item) => {
          const index = furniture.findIndex(
            (entry) => entry.name === item.name,
          );
          const image = this.add
            .image(item.x, item.y, "f" + index)
            .setOrigin(0.5, 1)
            .setDepth(item.y);
          image.setScale(furniture[index].width / image.width);
          if (item.starter) image.setTint(0xe4cfb9);
          return { item, image };
        });
        this.footprints = furnitureFootprints(this.props);
        const destination = this.motion.route.at(-1);
        if (destination)
          this.motion.route = planWalk(
            this.sprite,
            destination,
            this.footprints,
          );
        const choice = furniture.findIndex((item) => item.name === selected);
        this.preview.setVisible(choice >= 0);
        if (choice >= 0) {
          const anchor = previewPosition();
          this.preview.setTexture("f" + choice).setPosition(anchor.x, anchor.y);
          this.preview.setScale(furniture[choice].width / this.preview.width);
        }
        this.pet.setVisible(Boolean(state.pet));
      }
      stopActivity(announce = true, easeOut = announce) {
        this.exitTween?.remove();
        this.exitTween = undefined;
        const current = this.activity;
        this.activity = undefined;
        const rise =
          current &&
          easeOut &&
          this.pose.visible &&
          this.pose.alpha > 0.5 &&
          ["sit", "sleep", "dance"].includes(current.name);
        this.companion.stop().setVisible(false);
        this.sprite.setVisible(true).setAlpha(rise ? 0 : 1);
        this.pose.stop().setRotation(0).setVisible(Boolean(rise));
        if (!current) return;
        if (rise) {
          if (current.name === "sit")
            this.pose.setTexture(
              current.identity === "sofia" ? "pose0" : "pose2",
            );
          this.exitTween = this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: 230,
            ease: "Sine.inOut",
            onUpdate: (tween) => {
              this.sprite.setAlpha(tween.getValue());
              this.pose.setAlpha(1 - tween.getValue());
            },
            onComplete: () => {
              this.pose.setVisible(false);
              this.sprite.setAlpha(1);
              this.exitTween = undefined;
            },
          });
        }
        this.motion = { route: [], speed: 0 };
        if (announce) {
          renderInteractions();
          status("Tap the floor to walk.");
        }
      }
      interact(name, prop) {
        this.stopActivity(false);
        const actor = this.sprite;
        const identity = context.name().toLowerCase();
        const other = identity === "sofia" ? "ismail" : "sofia";
        if (prop) {
          const { x, y } = prop.item;
          this.walk(x, y + 24);
          const approach = this.motion.route.at(-1) ?? actor;
          if (
            Math.hypot(
              approach.x - x,
              approach.y - Phaser.Math.Clamp(y + 24, 340, 515),
            ) > 38
          ) {
            this.motion = { route: [], speed: 0 };
            renderInteractions();
            status("Move nearby furniture to clear a path.");
            return;
          }
          this.activity = {
            name,
            identity,
            item: prop.item,
            furnitureHeight: prop.image.displayHeight,
          };
          status(
            name === "sit" ? "Walking to the seat…" : "Walking to the bed…",
          );
        } else {
          const center = Phaser.Math.Clamp(actor.x, 220, 680);
          const y = actor.y;
          const side = identity === "sofia" ? -1 : 1;
          this.walk(center + side * 38, y);
          this.companion
            .setPosition(center - side * 158, y)
            .setAlpha(1)
            .setVisible(true)
            .setFlipX(side < 0);
          this.partnerMotion = {
            speed: 0,
            route: planWalk(
              this.companion,
              { x: center - side * 38, y },
              this.footprints,
            ),
          };
          const otherName = other === "sofia" ? "Sofia" : "Ismail";
          const partnerKey =
            other +
            "-" +
            outfitRow(otherName, state.outfits[otherName], state.room);
          this.activity = { name, identity, center, y, partnerKey };
          status(
            "Waiting for " + (other === "sofia" ? "Sofia" : "Ismail") + "…",
          );
        }
        renderInteractions();
      }
      animateActivity(time, dt, moving) {
        const action = this.activity;
        if (!action) return;
        const { name, identity, item, center, y, furnitureHeight } = action;
        if (action.started === undefined) {
          if (!item) {
            const companion = this.companion;
            const approaching = stepWalk(companion, this.partnerMotion, dt);
            this.animateWalker(
              companion,
              action.partnerKey,
              approaching,
              this.partnerMotion.speed,
            );
            if (approaching || moving) return;
          } else if (moving) return;
          action.started = time;
          if (!item) {
            this.sprite.setFlipX(identity === "ismail");
            this.companion.setFlipX(identity === "sofia");
          }
          this.pose.setVisible(true).setAlpha(0).setFlipX(false);
          if (name === "sit") {
            this.pose.setPosition(item.x, item.y - furnitureHeight * 0.24).setDepth(item.y + 12);
            this.pose.play("activity-" + identity + "-sit");
            this.pose.setScale(0.72);
            status("Sitting. Tap the floor to stand.");
          } else if (name === "sleep") {
            this.pose
              .setPosition(item.x, item.y - furnitureHeight * 0.14)
              .setDepth(item.y + 12);
            this.pose.play("activity-" + identity + "-sleep");
            this.pose.setScale(0.82);
            status("Sleeping. Tap the floor to wake up.");
          } else {
            this.pose.setPosition(center, y).setDepth(y + 3);
            this.pose.play("activity-" + name).setScale(0.9);
            status(
              name === "hug"
                ? "Sharing a hug."
                : "Slow dancing. Tap the floor to stop.",
            );
          }
        }
        const blend = Math.min(1, (time - action.started) / 125);
        const release =
          name === "hug"
            ? Math.max(0, Math.min(1, (time - action.started - 1900) / 300))
            : 0;
        this.pose.setAlpha(blend * (1 - release));
        this.sprite
          .setVisible(blend < 1 || release > 0)
          .setAlpha(Math.max(1 - blend, release));
        this.companion
          .setVisible(!item && (blend < 1 || release > 0))
          .setAlpha(Math.max(1 - blend, release));
        if (name === "hug" && time - action.started >= 2200)
          this.stopActivity();
        if (name === "dance") {
          const beat = (time - action.started) / 540;
          this.pose.x = center + Math.sin(beat) * 14;
          this.pose.y = y - Math.abs(Math.sin(beat)) * 4;
          this.pose.rotation = Math.sin(beat) * 0.035;
        }
      }
      walk(x, y) {
        if (this.activity) {
          this.stopActivity(false, true);
          renderInteractions();
          status("Tap the floor to walk.");
        }
        this.motion.route = planWalk(this.sprite, { x, y }, this.footprints);
      }
      animateWalker(actor, key, moving, speed) {
        if (moving) {
          actor.play(key, true);
          actor.anims.timeScale = Math.max(0.5, speed / 160);
        } else actor.stop().setTexture(key + "-0");
        const height = (155 + (actor.y - 350) * 0.39) * (["Living room", "Kitchen", "Bedroom", "Bathroom", "Balcony"].includes(state?.room) ? 1.25 : 1);
        actor.setScale(height / actor.height).setDepth(actor.y);
      }
      update(time, delta) {
        if (!state) return;
        const dt = Math.min(delta, 50) / 1000;
        const actor = this.sprite;
        const focused = document.activeElement === stage;
        if (
          focused &&
          time >= (this.nextKeyboardWalk ?? 0) &&
          (this.keys.left.isDown ||
            this.keys.right.isDown ||
            this.keys.up.isDown ||
            this.keys.down.isDown)
        ) {
          this.nextKeyboardWalk = time + 75;
          this.walk(
            actor.x + 32 * (this.keys.right.isDown - this.keys.left.isDown),
            actor.y + 32 * (this.keys.down.isDown - this.keys.up.isDown),
          );
        }
        const name = context.name();
        const key =
          name.toLowerCase() +
          "-" +
          outfitRow(name, state.outfits[name], state.room);
        const moving = stepWalk(actor, this.motion, dt);
        this.animateWalker(actor, key, moving, this.motion.speed);
        this.animateActivity(time, dt, moving);
        this.shadow
          .setPosition(actor.x, actor.y - 4)
          .setDepth(actor.y - 1)
          .setAlpha(actor.alpha)
          .setVisible(actor.visible);
        if (state.pet) {
          const cat = this.pet;
          const follow = performance.now() < playingUntil;
          const tx = follow ? actor.x - 52 : 282 + Math.sin(time / 1700) * 76;
          const ty = follow ? actor.y + 12 : 485;
          const dx = tx - cat.x,
            dy = ty - cat.y,
            distance = Math.hypot(dx, dy);
          if (distance > 8) {
            const step = Math.min(distance, dt * (follow ? 165 : 55));
            cat.setPosition(
              cat.x + (dx / distance) * step,
              cat.y + (dy / distance) * step,
            );
            cat.setFlipX(dx < 0).play("cat-walk", true);
          } else cat.stop().setTexture("cat3");
          cat.setScale(64 / cat.width).setDepth(cat.y);
        }
      }
    }
    stage.tabIndex = 0;
    stage.addEventListener("keydown", (event) => {
      if (event.key.startsWith("Arrow")) event.preventDefault();
    });
    game = new Phaser.Game({
      type: Phaser.AUTO,
      width,
      height,
      parent: stage,
      transparent: true,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: Apartment,
      input: { touch: { capture: true } },
    });
  }

  async function open() {
    visible = true;
    let key;
    try {
      key = context.user()?.id + ":" + context.partner();
    } catch {
      key = "";
    }
    if (key && key === accountKey && game) {
      game?.loop.wake();
      game?.scale.refresh();
      if (lastIdentity !== context.name()) render();
      lastIdentity = context.name();
      return;
    }
    const token = Symbol();
    open.token = token;
    state = undefined;
    accountKey = "";
    scene = undefined;
    if (game) {
      game.destroy(true);
      game = undefined;
    }
    nav.replaceChildren();
    tools.replaceChildren();
    interactions.replaceChildren();
    sign.hidden = true;
    drawer.replaceChildren();
    wallet.textContent = "";
    selected = undefined;
    status("Loading your world…");
    try {
      const [loaded] = await Promise.all([transact(), loadEngine()]);
      if (open.token !== token || !visible) return;
      state = loaded;
      accountKey = key;
      lastIdentity = context.name();
      render();
      launch();
      status(
        "Tap the floor to walk, or focus the room and use the arrow keys.",
      );
    } catch (error) {
      if (open.token !== token) return;
      status(error.message);
      button(tools, "Try again", open);
    }
  }
  return {
    open,
    close: () => {
      visible = false;
      open.token = undefined;
      game?.destroy(true);
      game = scene = state = accountKey = undefined;
      drawer.replaceChildren();
    },
    pause: () => {
      visible = false;
      game?.loop.sleep();
    },
  };
}
