const packCells = {
  faces: [
    ...["sofia", "ismail"].flatMap((name) => [
      name + ".webp",
      ...Array.from(
        { length: 6 },
        (_, i) => "mood-" + name + "-" + i + ".webp",
      ),
    ]),
  ],
  sofia: [0, 1, 2, 3, 4, 5, "fight"].flatMap((row) =>
    Array.from({ length: 4 }, (_, frame) => `sofia-${row}-${frame}.webp`),
  ),
  ismail: [0, 1, 2, 3, 5].flatMap((row) =>
    Array.from({ length: 4 }, (_, frame) => `ismail-${row}-${frame}.webp`),
  ),
  poses: Array.from({ length: 12 }, (_, i) => `pose-${i}.webp`),
};
const outfitCells = {
  signature: Array.from({ length: 4 }, (_, i) => `sofia-0-${i}.webp`),
  "sofia-pair": [0, 1, 2, 3, 4, 5].flatMap((row) =>
    [0, 1, 2].map((frame) => `sofia-pair-${row}-${frame}.webp`),
  ),
  "ismail-pair": [0, 1, 2, 3, 5].flatMap((row) =>
    [0, 1, 2].map((frame) => `ismail-pair-${row}-${frame}.webp`),
  ),
};
for (const [name, rows] of [
  ["sofia", [0, 1, 2, 3, 4, 5]],
  ["ismail", [0, 1, 2, 3, 5]],
]) {
  outfitCells[name + "-motion"] = rows.flatMap((row) =>
    Array.from(
      { length: 4 },
      (_, frame) => `${name}-motion-${row}-${frame}.webp`,
    ),
  );
}
const columns = {
  faces: 7,
  sofia: 4,
  ismail: 4,
  poses: 4,
  signature: 4,
  "sofia-motion": 4,
  "ismail-motion": 4,
  "sofia-pair": 3,
  "ismail-pair": 3,
};

export function characterArt() {
  let urls = new Map();
  let generation = 0;
  let portraitSheet;

  function clear() {
    generation++;
    if (portraitSheet) URL.revokeObjectURL(portraitSheet);
    portraitSheet = undefined;
    for (const url of urls.values()) URL.revokeObjectURL(url);
    urls = new Map();
  }

  async function load(db) {
    clear();
    const current = generation;
    const { data: faces, error: faceError } = await db
      .from("lq_character_art")
      .select("pack,webp")
      .eq("pack", "faces")
      .single();
    if (faceError) throw faceError;
    if (current !== generation) return;
    const faceBytes = Uint8Array.from(atob(faces.webp), (ch) =>
      ch.charCodeAt(0),
    );
    portraitSheet = URL.createObjectURL(
      new Blob([faceBytes], { type: "image/webp" }),
    );
    const optional = Promise.allSettled(
      Object.keys(outfitCells).map((pack) =>
        db
          .from("lq_outfit_art")
          .select("pack,webp")
          .eq("pack", pack)
          .maybeSingle(),
      ),
    );
    const { data, error } = await db
      .from("lq_character_art")
      .select("pack,webp")
      .neq("pack", "faces");
    if (error) throw error;
    if (data.length !== Object.keys(packCells).length - 1)
      throw new Error("Character art is incomplete.");
    const additional = (await optional).flatMap((result) =>
      result.status === "fulfilled" && result.value?.data?.webp
        ? [result.value.data]
        : [],
    );
    const packs = [faces, ...data, ...additional];
    const next = new Map();
    try {
      for (const { pack, webp } of packs) {
        if (current !== generation) break;
        const keys = packCells[pack] ?? outfitCells[pack];
        const bytes = Uint8Array.from(atob(webp), (ch) => ch.charCodeAt(0));
        const image = new Image();
        const atlasURL = URL.createObjectURL(
          new Blob([bytes], { type: "image/webp" }),
        );
        image.src = atlasURL;
        try {
          await image.decode();
          const canvas = document.createElement("canvas");
          const cols = columns[pack];
          const width = image.naturalWidth / cols;
          const height = image.naturalHeight / (keys.length / cols);
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          for (let i = 0; i < keys.length; i++) {
            if (current !== generation) break;
            ctx.clearRect(0, 0, width, height);
            ctx.drawImage(
              image,
              (i % cols) * width,
              Math.floor(i / cols) * height,
              width,
              height,
              0,
              0,
              width,
              height,
            );
            const frame = await new Promise((resolve) =>
              canvas.toBlob(resolve, "image/webp", 0.92),
            );
            if (!frame) throw new Error("Could not decode a character frame.");
            if (next.has(keys[i])) URL.revokeObjectURL(next.get(keys[i]));
            next.set(keys[i], URL.createObjectURL(frame));
          }
        } catch (error) {
          if (!outfitCells[pack]) throw error;
        } finally {
          URL.revokeObjectURL(atlasURL);
        }
      }
      if (current === generation) {
        urls = next;
        return;
      }
    } finally {
      if (urls !== next)
        for (const url of next.values()) URL.revokeObjectURL(url);
    }
  }

  return {
    load,
    clear,
    url: (key, fallback) => urls.get(key) ?? fallback,
    portrait: (name, mood) =>
      portraitSheet && {
        url: portraitSheet,
        x: ((mood + 1) * 100) / 6,
        y: name === "Sofia" ? 0 : 100,
      },
  };
}
