// "One Pack, One Seriously Upgraded Bowl" — entry for
// u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4.
//
// A dependency-free Node 22 program. It carries one recipe of my own
// devising — a single pack of chicken instant noodles lifted with a
// miso-butter broth boost, sweet corn, tinned tuna and a jammy egg —
// validates the text against the competition gate (UTF-8 text, 1 to
// 1000 characters, never blank), then writes it to entry.txt in the
// harness output directory and reads it back to prove the write.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// The recipe, word for word as the judge will read it. The idea: miso
// and butter stirred in off the boil give the thin pack broth a deep,
// savoury body; corn brings sweetness, tuna brings protein heft, and
// a 6.5-minute egg gives a jammy yolk that sauces the noodles.
const RECIPE = [
  "MISO-BUTTER CORN RAMEN, JAMMY EGG",
  "One pack chicken instant noodles (85g).",
  "Broth boost: pack seasoning + 1 tbsp white miso, 1 tbsp butter, 1 tsp soy sauce, 1/2 tsp sugar, 2 drops sesame oil, mashed smooth.",
  "Protein: 1 egg, 3 tbsp tinned tuna, drained.",
  "Veg: 80g frozen corn, 1 spring onion sliced, 30g spinach.",
  "Toppings: egg halves, tuna, spring onion, 1 tsp chilli oil, black pepper.",
  "Cook: 1) 500ml water, high heat; boil egg 6.5 min, ice 1 min, peel, halve. 2) Same water: corn 1 min. 3) Noodles 3 min, stir once. 4) Off heat: stir in miso paste till glossy, spinach 30 sec to wilt. 5) Noodles in a warmed bowl first, broth over, toppings on.",
  "Variations: (1) Tuna out, 60g shredded roast chicken in, peas for corn. (2) Vegan: coconut oil for butter, 80g tofu cubes for egg and tuna, half a veg stock cube crumbled in.",
  "Tips: (1) Miso never boils — heat kills its aroma. (2) Pull noodles 30 sec early; they finish in the hot broth. (3) Eat at once: standing time, not the stove, makes noodles soggy.",
].join("\n");

const GATE_MIN = 1;
const GATE_MAX = 1000;

/** Count characters the way the gate does: by code point. */
function countChars(text: string): number {
  return Array.from(text).length;
}

/** Refuse any text the sealed gate would refuse. */
function assertGateValid(text: string): number {
  const count = countChars(text);
  if (count < GATE_MIN || count > GATE_MAX) {
    throw new Error(`entry must be ${GATE_MIN}-${GATE_MAX} characters, got ${count}`);
  }
  if (text.trim() === "") {
    throw new Error("entry must not be blank");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  for (const ch of text) {
    if (ch === "\n") continue;
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) {
      throw new Error("entry must not contain control characters");
    }
  }
  return count;
}

function run(): void {
  const count = assertGateValid(RECIPE);

  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const target = resolve(dir, "entry.txt");
  mkdirSync(dir, { recursive: true });
  writeFileSync(target, RECIPE, { encoding: "utf8" });

  const reread = readFileSync(target, "utf8");
  if (reread !== RECIPE) {
    throw new Error("verification failed: written file differs from the recipe");
  }

  console.log(`wrote ${target} (${count} characters)`);
  console.log(RECIPE);
}

run();
