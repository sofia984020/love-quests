export function mountCustomDesires({ db, user, partner, desires }) {
  const section = document.createElement("section");
  const heading = document.createElement("h3");
  heading.textContent = "Custom desires";
  const status = document.createElement("p");
  status.setAttribute("aria-live", "polite");
  const input = document.createElement("input");
  input.placeholder = "Goul lia chno f balek…";
  input.setAttribute("aria-label", "Your custom desire");
  input.maxLength = 300;
  const list = document.createElement("div");
  section.append(heading, input, status);
  desires.append(section);

  function button(parent, label, action) {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = label;
    control.onclick = async () => {
      control.disabled = true;
      try {
        await action();
      } catch (error) {
        status.textContent = error.message;
      } finally {
        control.disabled = false;
      }
    };
    parent.append(control);
  }

  async function cards() {
    const account = user();
    const recipient = partner();
    const { data, error } = await db.from("lq_custom_cards").select("*");
    if (error) throw error;
    const matches = await db.rpc("mutual_desires", { partner: recipient });
    if (matches.error) throw matches.error;
    if (user()?.id !== account.id || partner() !== recipient) return;
    list.replaceChildren();
    const visible = data.filter(
      (card) =>
        (card.creator === account.id && card.recipient === recipient) ||
        (card.creator !== account.id &&
          card.recipient === account.email.toLowerCase()),
    );
    for (const card of visible) {
      const description = document.createElement("p");
      description.textContent = card.body;
      list.append(description);
      for (const [label, answer] of [
        ["I need this", "yes"],
        ["I’m tempted", "maybe"],
        ["Not for me", "no"],
      ]) {
        button(list, label, async () => {
          if (user()?.id !== account.id || partner() !== recipient)
            throw new Error("Reload cards for this pairing.");
          const { error } = await db.from("secret_desires").upsert({
            player_id: account.id,
            partner_email: recipient,
            card_id: "custom-" + card.id,
            answer,
          });
          if (error) throw error;
          status.textContent = "Private answer saved";
        });
      }
    }
    const mutual = document.createElement("p");
    const ids = new Set(matches.data.map((match) => match.card_id));
    mutual.textContent =
      "Mutual custom matches: " +
      (visible
        .filter((card) => ids.has("custom-" + card.id))
        .map((card) => card.body)
        .join(" · ") || "None yet");
    list.append(mutual);
  }

  button(section, "Share a custom card", async () => {
    const body = input.value.trim();
    if (!body) return;
    const recipient = partner();
    const { error } = await db
      .from("lq_custom_cards")
      .insert({ creator: user().id, recipient, body });
    if (error) throw error;
    input.value = "";
    await cards();
  });
  button(section, "Load cards and matches", cards);
  section.append(list);
  return () => {
    input.value = "";
    status.textContent = "";
    list.replaceChildren();
  };
}
