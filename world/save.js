export const rooms = {
  "Living room": "living-room",
  Kitchen: "kitchen",
  Bedroom: "bedroom",
  Bathroom: "bathroom",
  Balcony: "hotel-balcony",
  Beach: "beach",
  Taghazout: "taghazout",
  "Gothic lounge": "bedroom",
  "Garden & pool": "hotel-balcony",
};

export const furniture = [
  { name: "Velvet sofa", price: 60, width: 230, room: "Living room" },
  { name: "Gold lamp", price: 30, width: 60, room: "Living room" },
  { name: "Marble table", price: 50, width: 145, room: "Living room" },
  { name: "Cream ottoman", price: 40, width: 100, room: "Bathroom" },
  { name: "Burgundy bed", price: 80, width: 220, room: "Bedroom" },
  { name: "Monstera", price: 35, width: 80, room: "Balcony" },
  { name: "Wicker lounge", price: 45, width: 130, room: "Balcony" },
  { name: "Beach parasol", price: 45, width: 155, room: "Beach" },
  { name: "PlayStation setup", price: 55, width: 210, room: "Living room" },
  { name: "Velvet accent chair", price: 35, width: 115, room: "Living room" },
  { name: "Record player", price: 40, width: 145, room: "Living room" },
  { name: "Marble dining table", price: 65, width: 190, room: "Kitchen" },
  { name: "Coffee machine", price: 30, width: 75, room: "Kitchen" },
  { name: "Luxury vanity", price: 50, width: 145, room: "Bedroom" },
  { name: "Bookshelf", price: 40, width: 120, room: "Living room" },
  { name: "Balcony swing", price: 55, width: 170, room: "Balcony" },
  { name: "Persian cat bed", price: 25, width: 95, room: "Living room" },
  { name: "Mint tea trolley", price: 30, width: 124, room: "Kitchen" },
  { name: "Flower arranging table", price: 35, width: 146, room: "Balcony" },
  { name: "Cast-iron fireplace", price: 55, width: 134, room: "Living room" },
  { name: "Vintage radio", price: 25, width: 110, room: "Living room" },
];

export const outfits = [
  { name: "Black", label: "Midnight streetwear", price: 0, row: 0 },
  { name: "Weekend", label: "Cream jacket and denim", price: 40, row: 1 },
  { name: "Pajamas", label: "Satin lounge set", price: 30, row: 2 },
  { name: "Formal wear", label: "Evening wear", price: 60, row: 3 },
  {
    name: "Mini dress",
    label: "Black mini dress",
    price: 0,
    row: 4,
    players: ["Sofia"],
  },
  {
    name: "Swimwear",
    label: "Beach swimwear",
    price: 0,
    row: 5,
    players: ["Sofia", "Ismail"],
  },
];

export function wardrobeFor(name) {
  return outfits
    .filter((item) => !item.players || item.players.includes(name))
    .map((item) =>
      name === "Sofia" && item.row === 0
        ? { ...item, label: "Signature skirt and heels" }
        : item,
    );
}

export function outfitRow(name, outfit, room) {
  if (room === "Beach") return 5;
  return wardrobeFor(name).find((item) => item.name === outfit)?.row ?? 0;
}

export function catalogItem(name) {
  return [...furniture, ...outfits].find((item) => item.name === name);
}

const defaultRoom = "Living room";
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const validRoom = (room) => Object.hasOwn(rooms, room);
const validAmount = (number, fallback) =>
  Number.isSafeInteger(number) && number >= 0 ? number : fallback;

function normalize(raw, legacy) {
  const equipped =
    raw.outfits && typeof raw.outfits === "object"
      ? raw.outfits
      : {
          Sofia: raw.outfit ?? legacy?.outfit,
          Ismail: raw.outfit ?? legacy?.outfit,
        };
  return {
    ...raw,
    version: 2,
    coins: validAmount(raw.coins, 250),
    items: Array.isArray(raw.items) ? [...raw.items] : [],
    room: validRoom(raw.room) ? raw.room : defaultRoom,
    outfit: "Black",
    outfits: Object.fromEntries(
      ["Sofia", "Ismail"].map((name) => [
        name,
        wardrobeFor(name).some((item) => item.name === equipped[name])
          ? equipped[name]
          : "Black",
      ]),
    ),
    furniture: (Array.isArray(raw.furniture) ? raw.furniture : [])
      .filter(
        (entry) => entry && furniture.some((item) => item.name === entry.name),
      )
      .map((entry) => ({
        ...entry,
        room: validRoom(entry.room) ? entry.room : defaultRoom,
        x: clamp(
          Number.isFinite(entry.x)
            ? entry.x * (raw.version === 2 ? 1 : 1.4)
            : 450,
          90,
          810,
        ),
        y: clamp(
          Number.isFinite(entry.y)
            ? entry.y + (raw.version === 2 ? 0 : 150)
            : 430,
          340,
          510,
        ),
      })),
    pet: typeof raw.pet === "string" ? raw.pet : "",
    fed: validAmount(raw.fed, 0),
    played: validAmount(raw.played, 0),
  };
}

export function worldStorage(context) {
  let queue = Promise.resolve();
  async function load(account, partner) {
    const { db } = context;
    const scope = () => db.from("lq_inventory");
    const own = (query) =>
      query.eq("player_id", account.id).eq("partner_email", partner);
    const { data, error } = await own(
      scope().select("state,revision"),
    ).maybeSingle();
    if (error) throw error;
    let legacy;
    if (!data || (!data.state.outfit && !data.state.outfits)) {
      const result = await db
        .from("lq_sim_state")
        .select("state")
        .eq("player_id", account.id)
        .maybeSingle();
      if (result.error) throw result.error;
      legacy = result.data?.state;
    }
    return { scope, own, data, state: normalize(data?.state ?? {}, legacy) };
  }

  function run(change) {
    const account = context.user();
    if (!account)
      return Promise.reject(new Error("Sign in to open your world."));
    let partner;
    try {
      partner = context.partner();
    } catch {
      return Promise.reject(
        new Error(
          "Add your partner’s email in pairing settings to save your world.",
        ),
      );
    }
    const assertSession = () => {
      if (context.user()?.id !== account.id || context.partner() !== partner) {
        throw new Error(
          "Your account or partner changed. Reopen Our Little World.",
        );
      }
    };
    const result = queue.then(async () => {
      for (let attempt = 0; attempt < 4; attempt++) {
        assertSession();
        const { scope, own, data, state } = await load(account, partner);
        assertSession();
        if (!change) return state;
        change(state);
        // Compare a server-managed revision; JSON filter parsing is unnecessary.
        const write = data
          ? own(scope().update({ state })).eq("revision", data.revision)
          : scope().insert({
              player_id: account.id,
              partner_email: partner,
              state,
            });
        const response = await write.select("state").maybeSingle();
        if (response.error && response.error.code !== "23505")
          throw response.error;
        assertSession();
        if (response.data) return response.data.state;
      }
      throw new Error("Your world changed elsewhere. Try again.");
    });
    queue = result.catch(() => {});
    return result;
  }
  return run;
}
