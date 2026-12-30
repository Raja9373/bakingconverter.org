import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const filePath = path.resolve(__dirname, '../src/data/ingredients.json');

const existing = JSON.parse(fs.readFileSync(filePath, 'utf8'));
const existingSlugs = new Set(existing.map((i) => i.slug));

// Ensure existing items carry id and displayName as well
for (const item of existing) {
  item.id = item.id || item.slug;
  item.displayName = item.displayName || item.name;
}

const make = (
  slug,
  name,
  category,
  gramsPerCup,
  standardMethod,
  modifiers,
  aliases,
  scoopVsSiftNote,
  densityNotes,
  substitutes,
  trending = false
) => ({
  id: slug,
  slug,
  name,
  displayName: name,
  category,
  gramsPerCup,
  standardMethod,
  modifiers: { standard: 1.0, ...modifiers },
  aliases,
  scoopVsSiftNote,
  densityNotes,
  substitutes,
  ...(trending ? { trending: true } : {}),
});

const additions = [
  // === FLOURS & STARCHES ===
  make(
    'tipo-00-flour',
    'Tipo 00 Flour',
    'flours',
    116,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.89, scooped: 1.22, packed: 1.28 },
    ['00 flour', 'italian 00 flour', 'farina tipo 00', 'pizza flour 00', 'pasta flour 00'],
    'Italian Tipo 00 flour is milled ultra-fine like talcum powder, weighing ~116 g/cup spooned and ~103 g/cup sifted. Scooping compresses it to ~142 g/cup.',
    'Low ash content with silky extensible gluten prized for Neapolitan pizza dough and fresh pasta.',
    [
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 by weight', note: 'Slightly chewier texture and deeper browning.' },
      { slug: 'bread-flour', name: 'Bread Flour', ratio: '1:1 by weight', note: 'Stronger chew for higher-hydration crusts.' },
    ]
  ),
  make(
    'type-405-flour',
    'Type 405 Flour (German Pastry)',
    'flours',
    115,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.88, scooped: 1.21 },
    ['type 405', 'weizenmehl type 405', 'german 405 flour', 't45 french flour', 'haushaltsmehl'],
    'Fine German household flour weighs about 115 g/cup spooned or 101 g/cup sifted.',
    'Equivalent to US pastry/all-purpose light flour; ideal for Kuchen, sponge cakes, and cookies.',
    [
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 by weight', note: 'Slightly higher protein for everyday baking.' },
      { slug: 'cake-flour', name: 'Cake Flour', ratio: '1:1 by weight', note: 'Matches its soft, delicate crumb.' },
    ]
  ),
  make(
    'type-550-flour',
    'Type 550 Flour (European Baker)',
    'flours',
    120,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.89, scooped: 1.23, packed: 1.3 },
    ['type 550', 'weizenmehl type 550', 't55', 'french t55 flour', 'european bread flour'],
    'Measures virtually identically to US all-purpose flour at 120 g/cup spooned and leveled.',
    'Standard German and French bread-roll flour with dependable gluten strength for croissants and Brötchen.',
    [
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 by weight', note: 'Closest North American equivalent.' },
      { slug: 'bread-flour', name: 'Bread Flour', ratio: '1:1 by weight', note: 'Adds extra elasticity for crusty loaves.' },
    ]
  ),
  make(
    'buckwheat-flour',
    'Buckwheat Flour',
    'flours',
    120,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.18 },
    ['farine de sarrasin', 'buchweizenmehl', 'kuttu atta', 'soba flour'],
    'Spooned buckwheat flour averages 120 g/cup; sifting loosens it to ~108 g/cup.',
    'Naturally gluten-free seed flour with earthy, nutty depth for galettes, soba, and banana bread.',
    [
      { slug: 'whole-wheat-flour', name: 'Whole Wheat Flour', ratio: '1:1 by weight', note: 'Adds gluten and milder nutty flavor.' },
      { slug: 'oat-flour', name: 'Oat Flour', ratio: '1:1 by weight', note: 'Gluten-free swap with sweeter finish.' },
    ]
  ),
  make(
    'spelt-flour',
    'Spelt Flour',
    'flours',
    112,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.2 },
    ['dinkelmehl', 'type 630', 'whole spelt flour', 'white spelt flour', 'farine d epeautre'],
    'Airy spelt flour weighs about 112 g/cup spooned, dropping to ~101 g when sifted.',
    'Ancient wheat with fragile, extensible gluten — avoid over-kneading spelt doughs.',
    [
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 by weight', note: 'Stronger gluten tolerance.' },
      { slug: 'whole-wheat-flour', name: 'Whole Wheat Flour', ratio: '1:1 by weight', note: 'Use slightly more liquid.' },
    ]
  ),
  make(
    'rice-flour',
    'White Rice Flour',
    'flours',
    158,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.92, scooped: 1.14, packed: 1.2 },
    ['chawal ka atta', 'reismehl', 'farine de riz', 'harina de arroz', 'fine rice flour'],
    'Granular white rice flour settles densely at 158 g/cup spooned and ~180 g/cup scooped.',
    'Gluten-free crisp flour essential for shortbread, tempura, dosas, and GF flour blends.',
    [
      { slug: 'oat-flour', name: 'Oat Flour', ratio: '1:1 by weight', note: 'Softer, less gritty crumb.' },
      { slug: 'cornstarch', name: 'Cornstarch', ratio: '1:1 for thickening', note: 'More translucent finish in sauces.' },
    ]
  ),
  make(
    'glutinous-rice-flour',
    'Glutinous Rice Flour',
    'flours',
    144,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.91, scooped: 1.15 },
    ['sweet rice flour', 'mochiko', 'shiratamako', 'sticky rice flour', 'tepung ketan'],
    'Soft, velvety sweet rice flour weighs ~144 g/cup spooned and leveled.',
    'Naturally gluten-free yet chewy and elastic — powers mochi, butter mochi, and tangyuan.',
    [
      { slug: 'tapioca-starch', name: 'Tapioca Starch', ratio: '1:1 by weight', note: 'Similar chewiness though less opaque.' },
      { slug: 'rice-flour', name: 'White Rice Flour', ratio: '1:1 by weight', note: 'Not chewy; works only in crisp bakes.' },
    ]
  ),
  make(
    'brown-rice-flour',
    'Brown Rice Flour',
    'flours',
    140,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.92, scooped: 1.16 },
    ['whole grain rice flour', 'vollkornreismehl', 'harina de arroz integral'],
    'Brown rice flour averages 140 g/cup spooned and ~162 g when scooped.',
    'Slightly nutty whole-grain GF base that pairs well with tapioca or potato starch.',
    [
      { slug: 'rice-flour', name: 'White Rice Flour', ratio: '1:1 by weight', note: 'Lighter color and neutral taste.' },
      { slug: 'oat-flour', name: 'Oat Flour', ratio: '1:1 by weight', note: 'Less grainy in tender cakes.' },
    ]
  ),
  make(
    'tapioca-starch',
    'Tapioca Starch',
    'flours',
    113,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.2 },
    ['tapioca flour', 'cassava starch', 'polvilho doce', 'sabudana flour', 'tepung tapioka'],
    'Silky cassava starch weighs ~113 g/cup spooned (~7 g/tbsp) and puffs when lightly stirred.',
    'Creates glossy fruit pie fillings and chewy pao de queijo.',
    [
      { slug: 'cornstarch', name: 'Cornstarch', ratio: '1:1 by weight', note: 'Less chewy in breads; thickens similarly.' },
      { slug: 'arrowroot-starch', name: 'Arrowroot Starch', ratio: '1:1 by weight', note: 'Clear, shiny sauce finish.' },
    ]
  ),
  make(
    'arrowroot-starch',
    'Arrowroot Starch',
    'flours',
    128,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.18 },
    ['arrowroot powder', 'arrowroot flour', 'ararot'],
    'Fine arrowroot weighs ~128 g/cup (8 g/tbsp), matching cornstarch closely.',
    'Neutral, freeze-thaw stable thickener that sets at lower temperatures than cornstarch.',
    [
      { slug: 'cornstarch', name: 'Cornstarch', ratio: '1:1 by weight', note: 'Slightly cloudier gel.' },
      { slug: 'tapioca-starch', name: 'Tapioca Starch', ratio: '1:1 by weight', note: 'More elastic texture.' },
    ]
  ),
  make(
    'potato-starch',
    'Potato Starch',
    'flours',
    144,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.91, scooped: 1.17 },
    ['kartoffelmehl', 'fecule de pomme de terre', 'katakuriko'],
    'Clean white potato starch weighs ~144 g/cup spooned (9 g/tbsp).',
    'Holds moisture superbly in gluten-free sponge cakes and kosher-for-Passover bakes.',
    [
      { slug: 'cornstarch', name: 'Cornstarch', ratio: '1:1 by weight', note: 'Slightly drier baked crumb.' },
      { slug: 'tapioca-starch', name: 'Tapioca Starch', ratio: '1:1 by weight', note: 'More chewiness in doughs.' },
    ]
  ),
  make(
    'cornmeal',
    'Cornmeal (Polenta)',
    'flours',
    152,
    'Level cup',
    { spooned: 1.0, scooped: 1.06, packed: 1.1 },
    ['yellow cornmeal', 'polenta', 'makki ka atta', 'maize flour', 'maisgries'],
    'Medium-grind yellow cornmeal settles cleanly at 152 g/cup.',
    'Essential for skillet cornbread, pizza peels, and rustic Italian citrus cakes.',
    [
      { slug: 'semolina', name: 'Semolina (Sooji)', ratio: '1:1 by weight', note: 'Similar sandy crunch without sweet corn note.' },
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 by weight', note: 'Loses signature golden grit.' },
    ]
  ),
  make(
    'sorghum-flour',
    'Sorghum Flour (Jowar)',
    'flours',
    121,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.2 },
    ['jowar flour', 'jowar atta', 'milo flour', 'sweet white sorghum'],
    'Mild whole-grain sorghum flour weighs 121 g/cup spooned.',
    'Popular gluten-free wheat substitute with soft, subtly sweet character.',
    [
      { slug: 'oat-flour', name: 'Oat Flour', ratio: '1:1 by weight', note: 'Lighter and softer crumb.' },
      { slug: 'whole-wheat-flour', name: 'Whole Wheat Flour', ratio: '1:1 by weight', note: 'Contains gluten; sturdier structure.' },
    ]
  ),
  make(
    'millet-flour',
    'Millet Flour (Bajra)',
    'flours',
    119,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.19 },
    ['bajra flour', 'bajra atta', 'ragi alternative', 'hirsemehl'],
    'Lightly milled millet flour averages 119 g/cup spooned.',
    'Adds tender golden crumb to GF muffins, flatbreads, and pancakes.',
    [
      { slug: 'sorghum-flour', name: 'Sorghum Flour', ratio: '1:1 by weight', note: 'Very similar mild GF behavior.' },
      { slug: 'cornmeal', name: 'Fine Cornmeal', ratio: '1:1 by weight', note: 'Coarser bite.' },
    ]
  ),
  make(
    'finger-millet-flour',
    'Ragi / Finger Millet Flour',
    'flours',
    118,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.89, scooped: 1.2 },
    ['ragi flour', 'ragi atta', 'nachni flour', 'finger millet'],
    'Ragi flour averages 118 g/cup spooned; sifting aerates it to ~105 g.',
    'Nutrient-dense Indian grain flour prized for chocolate-ragi cakes, cookies, and rotis.',
    [
      { slug: 'whole-wheat-flour', name: 'Whole Wheat Flour', ratio: '1:1 by weight', note: 'Lighter color and gluten elasticity.' },
      { slug: 'buckwheat-flour', name: 'Buckwheat Flour', ratio: '1:1 by weight', note: 'Comparable earthy richness.' },
    ]
  ),
  make(
    'cassava-flour',
    'Cassava Flour',
    'flours',
    118,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.89, scooped: 1.22 },
    ['yuca flour', 'manioc flour', 'whole cassava'],
    'Unlike tapioca starch, whole cassava flour is slightly fibrous at ~118 g/cup spooned.',
    'Grain-free 1:1 flour base for tortillas, cookies, and brownies.',
    [
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 by weight', note: 'Contains gluten for better rise.' },
      { slug: 'tapioca-starch', name: 'Tapioca Starch', ratio: 'Use 75% by weight', note: 'Chewier and less absorbent.' },
    ]
  ),
  make(
    'teff-flour',
    'Teff Flour',
    'flours',
    126,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.91, scooped: 1.18 },
    ['brown teff flour', 'ivory teff flour', 'ethiopian teff'],
    'Fine teff flour weighs ~126 g/cup spooned.',
    'Rich, cocoa-malty ancient grain ideal for injera, brownies, and spiced loaves.',
    [
      { slug: 'buckwheat-flour', name: 'Buckwheat Flour', ratio: '1:1 by weight', note: 'Similar earthy profile.' },
      { slug: 'whole-wheat-flour', name: 'Whole Wheat Flour', ratio: '1:1 by weight', note: 'Milder flavor.' },
    ]
  ),
  make(
    'hazelnut-flour',
    'Hazelnut Flour / Meal',
    'flours',
    98,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.91, scooped: 1.15, packed: 1.22 },
    ['ground hazelnuts', 'filbert flour', 'haselnussmehl', 'poudre de noisette'],
    'Fluffy ground hazelnuts weigh ~98 g/cup spooned and up to 120 g when packed.',
    'Toasted aromatic nut flour used in macarons, linzer tortes, and dacquoise.',
    [
      { slug: 'almond-flour', name: 'Almond Flour', ratio: '1:1 by weight', note: 'Neutral flavor and fine grain.' },
      { slug: 'walnuts', name: 'Ground Walnuts', ratio: '1:1 by weight', note: 'Slightly more bitter richness.' },
    ]
  ),
  make(
    'masa-harina',
    'Masa Harina',
    'flours',
    114,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.18 },
    ['corn tortilla flour', 'maseca', 'nixtamalized corn flour'],
    'Soft nixtamalized masa harina weighs ~114 g/cup spooned.',
    'Essential for corn tortillas, tamales, pupusas, and savory baking.',
    [
      { slug: 'cornmeal', name: 'Fine Cornmeal', ratio: '1:1 by weight', note: 'Less pliable for tortillas.' },
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 by weight', note: 'Wheat-based flatbread swap.' },
    ]
  ),
  make(
    'einkorn-flour',
    'Einkorn Flour',
    'flours',
    120,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.2 },
    ['all-purpose einkorn', 'whole einkorn flour', 'farro piccolo'],
    'Averages 120 g/cup spooned, similar to standard wheat flour.',
    'Absorbs liquid more slowly than modern wheat — reduce water slightly in doughs.',
    [
      { slug: 'spelt-flour', name: 'Spelt Flour', ratio: '1:1 by weight', note: 'Closest ancient wheat handling.' },
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 by weight', note: 'Higher water absorption.' },
    ]
  ),
  make(
    'kamut-flour',
    'Kamut (Khorasan) Flour',
    'flours',
    120,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.2 },
    ['khorasan wheat flour', 'kamut'],
    'Weighs ~120 g/cup spooned and leveled.',
    'Golden buttery ancient grain great in hearth loaves and scones.',
    [
      { slug: 'spelt-flour', name: 'Spelt Flour', ratio: '1:1 by weight', note: 'Mild sweet ancient wheat swap.' },
      { slug: 'whole-wheat-flour', name: 'Whole Wheat Flour', ratio: '1:1 by weight', note: 'Slightly earthier.' },
    ]
  ),
  make(
    'soy-flour',
    'Soy Flour',
    'flours',
    85,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.89, scooped: 1.18 },
    ['soya flour', 'sojamehl', 'defatted soy flour'],
    'Light, airy soy flour weighs ~85 g/cup spooned.',
    'High-protein additive that encourages browning and moisture in donuts and breads.',
    [
      { slug: 'chickpea-flour', name: 'Chickpea Flour (Besan)', ratio: '1:1 by weight', note: 'Comparable legume behavior.' },
      { slug: 'oat-flour', name: 'Oat Flour', ratio: '1:1 by weight', note: 'Milder neutral taste.' },
    ]
  ),
  make(
    'vital-wheat-gluten',
    'Vital Wheat Gluten',
    'flours',
    144,
    'Spoon and level',
    { spooned: 1.0, scooped: 1.12 },
    ['wheat gluten flour', 'seitan flour', 'gluten powder'],
    'Weighs 144 g/cup (~9 g per tablespoon).',
    'Add 1 tbsp per cup of low-protein flour to turn AP flour into bread flour or make seitan.',
    [
      { slug: 'bread-flour', name: 'Bread Flour', ratio: 'Replace whole blend', note: 'Naturally elevated protein.' },
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 (less chew)', note: 'Lower elasticity in loaves.' },
    ]
  ),
  make(
    'durum-flour',
    'Durum Flour',
    'flours',
    136,
    'Spoon and level',
    { spooned: 1.0, scooped: 1.08, sifted: 0.94 },
    ['rimacinata', 'fine semolina flour', 'pasta flour'],
    'Finely re-milled durum wheat averages 136 g/cup spooned.',
    'Yellow high-protein flour used in Sicilian bread and extruded pasta.',
    [
      { slug: 'semolina', name: 'Semolina (Sooji)', ratio: '1:1 by weight', note: 'Slightly coarser texture.' },
      { slug: 'bread-flour', name: 'Bread Flour', ratio: '1:1 by weight', note: 'White color, strong chew.' },
    ]
  ),
  make(
    'barley-flour',
    'Barley Flour',
    'flours',
    148,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.92, scooped: 1.14 },
    ['gerstenmehl', 'jau ka atta', 'farine d orge'],
    'Dense whole barley flour weighs ~148 g/cup spooned.',
    'Sweet, slightly malty flour excellent for tender cookies and quick breads.',
    [
      { slug: 'whole-wheat-flour', name: 'Whole Wheat Flour', ratio: '1:1 by weight', note: 'Stronger gluten rise.' },
      { slug: 'oat-flour', name: 'Oat Flour', ratio: '1:1 by weight', note: 'Similar soft sweetness.' },
    ]
  ),

  // === SUGARS & SWEETENERS ===
  make(
    'demerara-sugar',
    'Demerara Sugar',
    'sugars',
    220,
    'Level cup',
    { scooped: 1.02, packed: 1.05 },
    ['coarse brown sugar', 'demerara', 'sucre demerara'],
    'Large amber crunchy crystals weigh ~220 g/cup level.',
    'Popular British baking sugar for crunchy toppings, shortbread, and coffee.',
    [
      { slug: 'turbinado-sugar', name: 'Turbinado Sugar', ratio: '1:1 by weight', note: 'Virtually identical crystal size.' },
      { slug: 'brown-sugar', name: 'Brown Sugar', ratio: '1:1 by weight', note: 'Moister inside batters.' },
    ]
  ),
  make(
    'muscovado-sugar',
    'Muscovado Sugar',
    'sugars',
    213,
    'Packed',
    { packed: 1.0, 'firmly packed': 1.08, unpacked: 0.78 },
    ['dark muscovado', 'light muscovado', 'barbados sugar', 'unrefined cane sugar'],
    'Moist unrefined muscovado weighs 213 g/cup packed (~230 g firmly packed).',
    'Deep toffee and licorice flavor perfect for gingerbread, treacle tart, and stout cake.',
    [
      { slug: 'brown-sugar', name: 'Dark Brown Sugar', ratio: '1:1 by weight', note: 'Less intense molasses bite.' },
      { slug: 'jaggery-powder', name: 'Jaggery Powder (Gur)', ratio: '1:1 by weight', note: 'Rich unrefined warmth.' },
    ]
  ),
  make(
    'jaggery-powder',
    'Jaggery Powder (Gur)',
    'sugars',
    190,
    'Packed',
    { packed: 1.0, 'firmly packed': 1.08, spooned: 0.86, chopped: 0.94 },
    ['gur', 'gur powder', 'shakkar', 'jaggery', 'panela', 'piloncillo'],
    'Powdered jaggery averages 190 g/cup packed, or ~163 g loosely spooned.',
    'Unrefined cane or palm sugar beloved in Indian mithai, cakes, and spiced tea breads.',
    [
      { slug: 'brown-sugar', name: 'Dark Brown Sugar', ratio: '1:1 by weight', note: 'Slightly lighter caramel note.' },
      { slug: 'coconut-sugar', name: 'Coconut Sugar', ratio: '1:1 by weight', note: 'Closest dry granular match.' },
    ],
    true
  ),
  make(
    'golden-syrup',
    'Golden Syrup',
    'syrups',
    340,
    'Liquid measure',
    { warm: 1.0 },
    ['light treacle', 'lyle golden syrup', 'invert sugar syrup'],
    'Thick amber golden syrup weighs 340 g/cup (21 g/tbsp), matching honey.',
    'Signature British buttery caramel syrup for flapjacks, ANZAC biscuits, and treacle tart.',
    [
      { slug: 'honey', name: 'Honey', ratio: '1:1 by weight', note: 'Slightly more floral sweetness.' },
      { slug: 'corn-syrup', name: 'Light Corn Syrup', ratio: '1:1 by weight', note: 'Neutral sweetness without caramel.' },
    ]
  ),
  make(
    'agave-nectar',
    'Agave Nectar / Syrup',
    'syrups',
    336,
    'Liquid measure',
    { warm: 1.0 },
    ['agave syrup', 'blue agave', 'sirop d agave', 'agavendicksaft'],
    'Weighs ~336 g/cup (21 g/tbsp), slightly thinner than honey.',
    'Plant-based liquid sweetener roughly 1.25× sweeter than granulated sugar.',
    [
      { slug: 'maple-syrup', name: 'Maple Syrup', ratio: '1:1 by weight', note: 'Adds woody maple notes.' },
      { slug: 'honey', name: 'Honey', ratio: '1:1 by weight', note: 'Thicker, classic floral taste.' },
    ]
  ),
  make(
    'erythritol',
    'Erythritol',
    'sugars',
    192,
    'Level cup',
    { spooned: 1.0, packed: 1.05, sifted: 0.9 },
    ['swerve', 'sugar alcohol', 'keto sweetener', 'granulated erythritol'],
    'Granular erythritol weighs ~192 g/cup, very close to regular sugar.',
    'Zero-calorie sugar substitute (~70% as sweet as sucrose) that cools the palate slightly.',
    [
      { slug: 'granulated-sugar', name: 'Granulated Sugar', ratio: '1:1 by weight', note: 'Better caramelization and browning.' },
      { slug: 'stevia-baking-blend', name: 'Stevia Baking Blend', ratio: 'Check label (1:1 or 1:2)', note: 'Sweeter without cooling aftertaste.' },
    ]
  ),
  make(
    'stevia-baking-blend',
    'Stevia Baking Blend',
    'sugars',
    100,
    'Spoon and level',
    { spooned: 1.0, packed: 1.1 },
    ['stevia blend', 'truvia baking blend', 'sugar free baking blend'],
    'Blended baking stevia weighs ~100 g/cup because it is bulked for 1:1 or 1:2 volume swaps.',
    'Always verify brand sweetness ratio (many baking blends use half the volume of sugar).',
    [
      { slug: 'erythritol', name: 'Erythritol', ratio: 'Use 1.3× weight', note: 'Better bulk for cookies and cakes.' },
      { slug: 'granulated-sugar', name: 'Granulated Sugar', ratio: '2:1 for concentrated blends', note: 'Standard full-calorie browning.' },
    ]
  ),
  make(
    'date-sugar',
    'Date Sugar',
    'sugars',
    160,
    'Level cup',
    { packed: 1.12, spooned: 0.96 },
    ['dehydrated date powder', 'dattelzucker'],
    'Finely ground dried dates weigh ~160 g/cup level.',
    'Does not fully dissolve in liquids, so it works best in muffins, streusel, and cookies.',
    [
      { slug: 'coconut-sugar', name: 'Coconut Sugar', ratio: '1:1 by weight', note: 'Dissolves smoothly in frostings.' },
      { slug: 'brown-sugar', name: 'Brown Sugar', ratio: '1:1 by weight', note: 'Adds moisture and chew.' },
    ]
  ),
  make(
    'pearl-sugar',
    'Pearl / Nib Sugar',
    'sugars',
    176,
    'Level cup',
    { scooped: 1.03 },
    ['belgian pearl sugar', 'swedish pearl sugar', 'hagelzucker', 'sucre perle'],
    'Hard compressed sugar nibs average 176 g/cup.',
    'Resists melting in the oven — signature crunch on Liège waffles and choux.',
    [
      { slug: 'turbinado-sugar', name: 'Coarse Turbinado', ratio: '1:1 as topping', note: 'Smaller sparkle crystals.' },
      { slug: 'granulated-sugar', name: 'Granulated Sugar', ratio: '1:1 by weight', note: 'Melts completely in dough.' },
    ]
  ),
  make(
    'monk-fruit-sweetener',
    'Monk Fruit 1:1 Sweetener',
    'sugars',
    192,
    'Level cup',
    { packed: 1.04 },
    ['lakanto', 'monk fruit erythritol blend', 'luo han guo'],
    'Granular 1:1 monk fruit blends match sugar volume closely at ~192 g/cup.',
    'Zero-glycemic baking sweetener without bitter finish.',
    [
      { slug: 'erythritol', name: 'Erythritol', ratio: '1:1 by weight', note: 'Less sweet by roughly 25%.' },
      { slug: 'granulated-sugar', name: 'Granulated Sugar', ratio: '1:1 by weight', note: 'Improves crisp cookie spread.' },
    ]
  ),
  make(
    'allulose',
    'Allulose',
    'sugars',
    192,
    'Level cup',
    { spooned: 1.0, packed: 1.04 },
    ['d-psicose', 'rare sugar'],
    'Fine crystalline allulose weighs ~192 g/cup.',
    'Unlike erythritol, allulose caramelizes and browns like sucrose — watch oven temp closely.',
    [
      { slug: 'granulated-sugar', name: 'Granulated Sugar', ratio: 'Use 75% weight', note: 'Sweeter than allulose.' },
      { slug: 'erythritol', name: 'Erythritol', ratio: '1:1 by weight', note: 'Less browning, firmer set.' },
    ]
  ),
  make(
    'xylitol',
    'Xylitol',
    'sugars',
    190,
    'Level cup',
    { spooned: 1.0 },
    ['birch sugar', 'birkenzucker'],
    'Matches granulated sugar closely at ~190 g/cup.',
    'Note: keep strictly away from dogs. Does not feed baker’s yeast.',
    [
      { slug: 'erythritol', name: 'Erythritol', ratio: '1:1 by weight', note: 'Pet-safer alternative.' },
      { slug: 'granulated-sugar', name: 'Granulated Sugar', ratio: '1:1 by weight', note: 'Required for yeasted dough rise.' },
    ]
  ),
  make(
    'brown-rice-syrup',
    'Brown Rice Syrup',
    'syrups',
    320,
    'Liquid measure',
    { warm: 1.0 },
    ['rice malt syrup', 'maltose syrup'],
    'Viscous mild syrup weighing ~320 g/cup (20 g/tbsp).',
    'Fructose-free binder ideal for granola bars and nutty brittle.',
    [
      { slug: 'corn-syrup', name: 'Light Corn Syrup', ratio: '1:1 by weight', note: 'Comparable binding viscosity.' },
      { slug: 'honey', name: 'Honey', ratio: '1:1 by weight', note: 'Sweeter floral finish.' },
    ]
  ),
  make(
    'date-syrup',
    'Date Syrup (Silan)',
    'syrups',
    330,
    'Liquid measure',
    { warm: 1.0 },
    ['silan', 'dibs', 'date molasses', 'date honey'],
    'Rich dark date syrup averages 330 g/cup.',
    'Complex caramel sweetness for tahini cookies, cakes, and glazes.',
    [
      { slug: 'molasses', name: 'Molasses', ratio: '1:1 by weight', note: 'Slightly sharper bitter note.' },
      { slug: 'honey', name: 'Honey', ratio: '1:1 by weight', note: 'Lighter color and taste.' },
    ]
  ),
  make(
    'black-treacle',
    'Black Treacle',
    'syrups',
    340,
    'Liquid measure',
    { warm: 1.0 },
    ['dark treacle', 'english treacle', 'zwartstroop'],
    'Heavy British black treacle weighs 340 g/cup (21 g/tbsp).',
    'Slightly milder than blackstrap molasses; classic in parkin and Christmas pudding.',
    [
      { slug: 'molasses', name: 'Dark Molasses', ratio: '1:1 by weight', note: 'Closest North American swap.' },
      { slug: 'golden-syrup', name: 'Golden Syrup', ratio: '1:1 by weight', note: 'Sweeter and far lighter.' },
    ]
  ),
  make(
    'malt-extract',
    'Barley Malt Syrup / Extract',
    'syrups',
    340,
    'Liquid measure',
    { warm: 1.0 },
    ['barley malt syrup', 'liquid malt', 'diastatic malt syrup'],
    'Ultra-thick malt syrup weighs ~340 g/cup (21 g/tbsp).',
    'Signature crust booster and sweet aroma for New York bagels and artisan loaves.',
    [
      { slug: 'honey', name: 'Honey', ratio: '1:1 by weight', note: 'Good glaze swap for bagels.' },
      { slug: 'molasses', name: 'Light Molasses', ratio: '1:1 by weight', note: 'Darker malt-like color.' },
    ]
  ),
  make(
    'icing-sugar-fondant',
    'Glucose Syrup',
    'syrups',
    340,
    'Liquid measure',
    { warm: 1.0 },
    ['liquid glucose', 'confectioners glucose', 'glukosesirup'],
    'Clear heavy glucose syrup weighs 340 g/cup (21 g/tbsp).',
    'Prevents sugar crystallization in mirror glazes, sorbets, ganache, and spun sugar.',
    [
      { slug: 'corn-syrup', name: 'Light Corn Syrup', ratio: '1:1 by weight', note: 'Nearly identical candy performance.' },
      { slug: 'honey', name: 'Honey', ratio: '1:1 by weight', note: 'Adds flavor and slight amber tint.' },
    ]
  ),

  // === FATS, OILS & DAIRY ===
  make(
    'lard',
    'Lard',
    'fats',
    205,
    'Packed cup',
    { packed: 1.0, melted: 0.96, cold: 1.0 },
    ['rendered pork fat', 'schmalz', 'manteca de cerdo', 'saindoux'],
    'Solid lard weighs 205 g/cup packed (~12.8 g/tbsp), lighter than butter.',
    'Large fat crystals yield exceptionally flaky savory pie crusts and biscuits.',
    [
      { slug: 'shortening', name: 'Vegetable Shortening', ratio: '1:1 by volume', note: 'Plant-based flaky crust swap.' },
      { slug: 'butter', name: 'Cold Unsalted Butter', ratio: '1.1× by weight', note: 'Richer flavor, slightly denser layers.' },
    ]
  ),
  make(
    'margarine',
    'Baking Margarine',
    'fats',
    227,
    'Solid cup / stick',
    { softened: 1.0, melted: 0.96, packed: 1.0 },
    ['vegan butter', 'plant butter', 'baking block', 'stork'],
    'Standard stick margarine weighs 227 g/cup (14 g/tbsp).',
    'Use 78–80% fat block margarine for cookies and cakes rather than soft spreadable tubs.',
    [
      { slug: 'butter', name: 'Unsalted Butter', ratio: '1:1 by weight', note: 'Superior dairy flavor.' },
      { slug: 'vegetable-oil', name: 'Neutral Oil', ratio: 'Use 80% by weight', note: 'Moister sponge texture.' },
    ]
  ),
  make(
    'cocoa-butter',
    'Cocoa Butter',
    'fats',
    218,
    'Melted',
    { melted: 1.0, chopped: 0.85, solid: 1.03 },
    ['theobroma oil', 'cacao butter', 'kakaobutter'],
    'Melted cocoa butter weighs ~218 g/cup; chopped wafers weigh ~185 g/cup.',
    'Sharp melting curve at body temperature for chocolate tempering and velvet sprays.',
    [
      { slug: 'coconut-oil', name: 'Refined Coconut Oil', ratio: '1:1 by weight', note: 'Melts softer at room temperature.' },
      { slug: 'butter', name: 'Unsalted Butter', ratio: '1:1.15 by weight', note: 'Not suitable for tempering chocolate.' },
    ]
  ),
  make(
    'avocado-oil',
    'Avocado Oil',
    'fats',
    218,
    'Liquid measure',
    { melted: 1.0 },
    ['refined avocado oil', 'avocado baking oil'],
    'Weighs ~218 g/cup (13.6 g/tbsp), matching neutral baking oils.',
    'Ultra-high smoke point (270°C) and clean neutral flavor.',
    [
      { slug: 'vegetable-oil', name: 'Vegetable / Canola Oil', ratio: '1:1 by weight', note: 'Identical baking moisture.' },
      { slug: 'olive-oil', name: 'Light Olive Oil', ratio: '1:1 by weight', note: 'Slightly fruitier note.' },
    ]
  ),
  make(
    'sesame-oil',
    'Sesame Oil',
    'fats',
    218,
    'Liquid measure',
    { melted: 1.0 },
    ['toasted sesame oil', 'til ka tel', 'sesamol'],
    'Liquid density matches seed oils at 218 g/cup (13.6 g/tbsp).',
    'Use light sesame oil for baking; reserve dark toasted oil for bold cookies and glazes.',
    [
      { slug: 'vegetable-oil', name: 'Neutral Oil', ratio: '1:1 by weight', note: 'Neutral flavor profile.' },
      { slug: 'olive-oil', name: 'Olive Oil', ratio: '1:1 by weight', note: 'Aromatic savory swap.' },
    ]
  ),
  make(
    'mascarpone',
    'Mascarpone Cheese',
    'dairy',
    227,
    'Spooned into cup',
    { packed: 1.03, whipped: 0.72 },
    ['italian mascarpone', 'triple cream cheese'],
    'Rich triple-cream Italian cheese averages 227 g/cup (8 oz).',
    'Signature filling for tiramisu, frostings, and silky cheesecakes — avoid over-whipping.',
    [
      { slug: 'cream-cheese', name: 'Cream Cheese', ratio: '1:1 by weight', note: 'Tangier and slightly firmer.' },
      { slug: 'heavy-cream', name: 'Heavy Cream + Cream Cheese', ratio: '180g cream cheese + 50g cream', note: 'Softer Italian mouthfeel.' },
    ]
  ),
  make(
    'ricotta',
    'Ricotta Cheese',
    'dairy',
    246,
    'Spooned into cup',
    { packed: 1.03 },
    ['whole milk ricotta', 'part skim ricotta', 'requeson'],
    'Moist whole-milk ricotta weighs 246 g/cup spooned.',
    'Drain overnight in cheesecloth before filling cannoli or baked cheesecakes.',
    [
      { slug: 'cottage-cheese', name: 'Cottage Cheese (Blended)', ratio: '1:1 by weight', note: 'Blend smooth for similar lightness.' },
      { slug: 'mascarpone', name: 'Mascarpone', ratio: '1:1 by weight', note: 'Richer and creamier.' },
    ]
  ),
  make(
    'evaporated-milk',
    'Evaporated Milk',
    'dairy',
    252,
    'Liquid measure',
    { warm: 1.0 },
    ['unsweetened condensed milk', 'pet milk', 'lait concentre non sucre'],
    'Unsweetened concentrated milk weighs 252 g/cup — much lighter than sweetened condensed milk (306 g).',
    'Essential for silky pumpkin pie, fudge, and tres leches cake.',
    [
      { slug: 'heavy-cream', name: 'Heavy Cream + Milk', ratio: '50/50 blend by weight', note: 'Matches richness and creaminess.' },
      { slug: 'milk', name: 'Whole Milk', ratio: 'Simmer 2¼ cups down to 1 cup', note: 'True homemade evaporated milk.' },
    ]
  ),
  make(
    'paneer',
    'Paneer / Crumbled Cottage Cheese',
    'dairy',
    185,
    'Crumbled cup',
    { packed: 1.15, cubed: 0.9, chopped: 0.95 },
    ['paneer', 'chenna', 'indian cottage cheese', 'crumbled paneer', 'cottage cheese crumbled'],
    'Loosely crumbled fresh paneer averages 185 g/cup; firmly pressed reaches ~213 g/cup.',
    'Non-melting fresh acid-set cheese used in savory bakes, flatbread stuffings, and sandesh.',
    [
      { slug: 'ricotta', name: 'Pressed Dry Ricotta', ratio: '1:1 by weight', note: 'Very close mild milky taste.' },
      { slug: 'cream-cheese', name: 'Firm Queso Fresco', ratio: '1:1 by weight', note: 'Slightly saltier, crumbles cleanly.' },
    ]
  ),
  make(
    'cottage-cheese',
    'Cottage Cheese',
    'dairy',
    225,
    'Spooned into cup',
    { packed: 1.04, whipped: 1.0 },
    ['small curd cottage cheese', 'huttenkase'],
    'Weighs ~225 g/cup spooned without draining.',
    'High-protein swap in pancakes, muffins, and cheesecakes when pulsed smooth.',
    [
      { slug: 'ricotta', name: 'Ricotta Cheese', ratio: '1:1 by weight', note: 'Smoother curd structure.' },
      { slug: 'greek-yogurt', name: 'Greek Yogurt', ratio: '1:1 by weight', note: 'Tangier, thicker texture.' },
    ]
  ),
  make(
    'milk-powder',
    'Nonfat Dry Milk Powder',
    'dairy',
    120,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.88, scooped: 1.18 },
    ['milk powder', 'powdered milk', 'skim milk powder', 'milchpulver', 'nido'],
    'Fine milk powder averages 120 g/cup spooned (~7.5 g/tbsp).',
    'Boosts Maillard crust browning, crumb tenderness, and cookie chew.',
    [
      { slug: 'whole-milk-powder', name: 'Whole Milk Powder', ratio: '1:1 by weight', note: 'Richer dairy fat flavor.' },
      { slug: 'milk', name: 'Liquid Milk', ratio: 'Rehydrate 3 tbsp + 1 cup water', note: 'Adjust other recipe liquids.' },
    ]
  ),
  make(
    'whole-milk-powder',
    'Whole Milk Powder',
    'dairy',
    128,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.89, scooped: 1.16 },
    ['full cream milk powder', 'mawa powder', 'khoya powder', 'vollmilchpulver'],
    'Richer fat content brings whole milk powder to ~128 g/cup spooned.',
    'Key ingredient in milk bread, gulab jamun, chocolate truffles, and ice cream bases.',
    [
      { slug: 'milk-powder', name: 'Nonfat Dry Milk Powder', ratio: '1:1 + 1 tbsp butter', note: 'Replaces missing milkfat.' },
      { slug: 'condensed-milk', name: 'Sweetened Condensed Milk', ratio: 'Reduce recipe sugar', note: 'Adds moisture as well.' },
    ]
  ),
  make(
    'creme-fraiche',
    'Crème Fraîche',
    'dairy',
    236,
    'Spooned into cup',
    { packed: 1.02, whipped: 0.7 },
    ['creme fraiche', 'french cream', 'soured cream rich'],
    'Cultured rich cream weighs ~236 g/cup.',
    'Higher fat (30–40%) than sour cream, so it resists curdling in warm tarts and sauces.',
    [
      { slug: 'sour-cream', name: 'Sour Cream', ratio: '1:1 by weight', note: 'Tangier, slightly lower fat.' },
      { slug: 'mascarpone', name: 'Mascarpone + Yogurt', ratio: '50/50 by weight', note: 'Matches silky tang.' },
    ]
  ),
  make(
    'coconut-milk',
    'Coconut Milk (Canned)',
    'dairy',
    240,
    'Liquid measure',
    { warm: 1.0 },
    ['full fat coconut milk', 'kokosmilch', 'lait de coco', 'santan'],
    'Well-shaken canned full-fat coconut milk averages 240 g/cup.',
    'Rich dairy-free liquid for vegan curries, cakes, and whipped coconut frostings.',
    [
      { slug: 'heavy-cream', name: 'Heavy Cream', ratio: '1:1 by weight', note: 'Dairy equivalent for richness.' },
      { slug: 'milk', name: 'Whole Milk', ratio: '1:1 by weight', note: 'Lighter fat content.' },
    ]
  ),
  make(
    'almond-milk',
    'Almond Milk',
    'dairy',
    240,
    'Liquid measure',
    { cold: 1.0, warm: 1.0 },
    ['unsweetened almond milk', 'mandelmilch', 'lait d amande'],
    'Weighs 240 g/cup, very close to water.',
    'Neutral plant milk for quick breads, pancakes, and vegan cakes.',
    [
      { slug: 'oat-milk', name: 'Oat Milk', ratio: '1:1 by weight', note: 'Slightly creamier mouthfeel.' },
      { slug: 'milk', name: 'Whole Milk', ratio: '1:1 by weight', note: 'Adds lactose for deeper browning.' },
    ]
  ),
  make(
    'oat-milk',
    'Oat Milk',
    'dairy',
    242,
    'Liquid measure',
    { cold: 1.0, warm: 1.0 },
    ['barista oat milk', 'hafermilch', 'lait d avoine'],
    'Averages 242 g/cup liquid measure.',
    'Naturally creamy vegan milk that browns baked goods nicely.',
    [
      { slug: 'soy-milk', name: 'Soy Milk', ratio: '1:1 by weight', note: 'Higher protein for better curdling.' },
      { slug: 'almond-milk', name: 'Almond Milk', ratio: '1:1 by weight', note: 'Thinner and lighter.' },
    ]
  ),
  make(
    'soy-milk',
    'Soy Milk',
    'dairy',
    243,
    'Liquid measure',
    { cold: 1.0, warm: 1.0 },
    ['soya milk', 'sojamilch', 'lait de soja'],
    'Matches dairy milk density closely at ~243 g/cup.',
    'Best plant milk for making vegan buttermilk (add 1 tbsp vinegar per cup).',
    [
      { slug: 'milk', name: 'Whole Milk', ratio: '1:1 by weight', note: 'Direct dairy swap.' },
      { slug: 'oat-milk', name: 'Oat Milk', ratio: '1:1 by weight', note: 'Creamy nut-free alternative.' },
    ]
  ),
  make(
    'half-and-half',
    'Half-and-Half',
    'dairy',
    242,
    'Liquid measure',
    { cold: 1.0, warm: 1.0 },
    ['single cream', 'light cream', 'coffee cream'],
    'Equal parts milk and light cream weigh 242 g/cup.',
    'Balanced ~12% milkfat ideal for scones, custards, and quiche.',
    [
      { slug: 'milk', name: 'Milk + Heavy Cream', ratio: '50/50 by weight', note: 'Exact homemade equivalent.' },
      { slug: 'evaporated-milk', name: 'Evaporated Milk', ratio: '1:1 by weight', note: 'Great shelf-stable swap.' },
    ]
  ),
  make(
    'egg-whites',
    'Egg Whites (Liquid)',
    'dairy',
    243,
    'Liquid measure',
    { whipped: 0.25 },
    ['liquid egg whites', 'albumen', 'blanc d oeuf', 'eiweiss'],
    '1 large egg white weighs ~30–33 g; 1 US cup equals ~8 large whites (243 g).',
    'Weigh egg whites strictly for Swiss/Italian meringue and French macarons.',
    [
      { slug: 'whole-eggs', name: 'Whole Eggs', ratio: 'Adjust fat content', note: 'Adds richness from yolk.' },
      { slug: 'aquafaba', name: 'Aquafaba (Chickpea Brine)', ratio: '1:1 by weight', note: 'Vegan whipping substitute.' },
    ]
  ),
  make(
    'egg-yolks',
    'Egg Yolks (Liquid)',
    'dairy',
    243,
    'Liquid measure',
    { packed: 1.0 },
    ['liquid egg yolks', 'jaune d oeuf', 'eigelb'],
    '1 large egg yolk weighs ~17–18 g; 1 US cup holds ~14 large yolks (243 g).',
    'Provides emulsifying lecithin and luxurious texture to pastry cream and brioche.',
    [
      { slug: 'whole-eggs', name: 'Whole Eggs', ratio: '1 egg per 2 yolks (adjust liquid)', note: 'Lighter custard set.' },
      { slug: 'cornstarch', name: 'Cornstarch (for thickening)', ratio: '1 tbsp per yolk', note: 'Egg-free pudding binder.' },
    ]
  ),
  make(
    'whole-eggs',
    'Whole Eggs (Beaten)',
    'dairy',
    243,
    'Liquid measure',
    { cold: 1.0 },
    ['beaten eggs', 'liquid whole egg', 'large eggs'],
    '1 shelled large US egg weighs ~50 g (1 cup = ~5 beaten large eggs / 243 g).',
    'Weighing cracked, whisked eggs makes scaling half-batches effortless.',
    [
      { slug: 'flaxseeds-ground', name: 'Flax Egg', ratio: '1 tbsp ground flax + 3 tbsp water per egg', note: 'Best vegan egg binder.' },
      { slug: 'applesauce', name: 'Applesauce', ratio: '60g per egg', note: 'Moist egg-free cake swap.' },
    ]
  ),
  make(
    'aquafaba',
    'Aquafaba',
    'dairy',
    240,
    'Liquid measure',
    { whipped: 0.2 },
    ['chickpea water', 'chickpea brine', 'bean water'],
    'Unreduced canned chickpea liquid weighs ~240 g/cup (15 g/tbsp).',
    '3 tbsp (45 g) mimics 1 whole egg; 2 tbsp (30 g) replaces 1 egg white in meringues.',
    [
      { slug: 'egg-whites', name: 'Egg Whites', ratio: '1:1 by weight', note: 'Sets firmer in macarons.' },
      { slug: 'water', name: 'Water (non-whipped)', ratio: '1:1 only for hydration', note: 'Will not whip into peaks.' },
    ]
  ),
  make(
    'kefir',
    'Kefir',
    'dairy',
    243,
    'Liquid measure',
    { cold: 1.0 },
    ['milk kefir', 'cultured kefir'],
    'Pourable fermented milk weighs 243 g/cup.',
    'Tangy probiotic swap for buttermilk in pancakes, muffins, and soda bread.',
    [
      { slug: 'buttermilk', name: 'Buttermilk', ratio: '1:1 by weight', note: 'Nearly identical baking acidity.' },
      { slug: 'greek-yogurt', name: 'Thinned Greek Yogurt', ratio: '3:1 yogurt to water', note: 'Easy homemade match.' },
    ]
  ),
  make(
    'quark',
    'Quark',
    'dairy',
    235,
    'Spooned into cup',
    { packed: 1.03 },
    ['speisequark', 'topfen', 'magerquark', 'fromage blanc'],
    'Smooth European fresh cheese weighs ~235 g/cup spooned.',
    'Classic German Käsekuchen base — firmer and less tart than yogurt.',
    [
      { slug: 'greek-yogurt', name: 'Strained Greek Yogurt', ratio: '1:1 by weight', note: 'Slightly tangier.' },
      { slug: 'cream-cheese', name: 'Cream Cheese + Sour Cream', ratio: '50/50 by weight', note: 'Richer cheesecake result.' },
    ]
  ),
  make(
    'dulce-de-leche',
    'Dulce de Leche',
    'dairy',
    304,
    'Liquid measure',
    { warm: 0.98 },
    ['caramelized milk', 'arequipe', 'manjar', 'doce de leite'],
    'Thick caramelized milk weighs ~304 g/cup (~19 g/tbsp).',
    'Rich filling for alfajores, banoffee pie, and swirled brownies.',
    [
      { slug: 'condensed-milk', name: 'Simmered Condensed Milk', ratio: '1:1 by weight', note: 'True stovetop method.' },
      { slug: 'maple-syrup', name: 'Salted Caramel Sauce', ratio: '1:1 by weight', note: 'Lighter buttery pour.' },
    ]
  ),
  make(
    'clarified-ghee-solid',
    'White Butter (Makkhan)',
    'fats',
    220,
    'Packed cup',
    { softened: 1.0, whipped: 0.72 },
    ['unsalted white butter', 'cultured makkhan', 'fresh churned butter'],
    'Freshly churned white butter weighs ~220 g/cup.',
    'Higher moisture than commercial salted sticks; popular in North Indian baking and breads.',
    [
      { slug: 'butter', name: 'Unsalted Butter', ratio: '1:1 by weight', note: 'Closest commercial substitute.' },
      { slug: 'ghee', name: 'Desi Ghee', ratio: 'Use 85% by weight', note: 'Zero moisture, deeper nutty note.' },
    ]
  ),

  // === NUTS, SEEDS & MIX-INS ===
  make(
    'pecans',
    'Pecans (Chopped)',
    'nuts',
    109,
    'Level cup, chopped',
    { chopped: 1.0, whole: 0.9, packed: 1.12, ground: 0.85 },
    ['pecan halves', 'chopped pecans', 'pecan pieces', 'pekannusse'],
    'Chopped pecans average 109 g/cup; whole halves leave air gaps at ~99 g/cup.',
    'Sweet buttery nut indispensable in pecan pie, sticky buns, and cookies.',
    [
      { slug: 'walnuts', name: 'Walnuts', ratio: '1:1 by weight', note: 'Slightly more tannic crunch.' },
      { slug: 'almonds', name: 'Toasted Almonds', ratio: '1:1 by weight', note: 'Firmer crunch.' },
    ]
  ),
  make(
    'cashews',
    'Cashews (Whole / Raw)',
    'nuts',
    137,
    'Level cup',
    { chopped: 0.95, ground: 0.88, packed: 1.06 },
    ['raw cashews', 'roasted cashews', 'kaju', 'cajou'],
    'Whole raw cashews weigh ~137 g/cup; chopped pieces average ~130 g/cup.',
    'Soak raw cashews in hot water to blend silky vegan cheesecakes and kaju katli.',
    [
      { slug: 'almonds', name: 'Blanched Almonds', ratio: '1:1 by weight', note: 'Mild creamy flavor.' },
      { slug: 'macadamia-nuts', name: 'Macadamia Nuts', ratio: '1:1 by weight', note: 'Richer, softer bite.' },
    ]
  ),
  make(
    'pistachios',
    'Pistachios (Shelled)',
    'nuts',
    123,
    'Level cup',
    { chopped: 1.06, ground: 0.84, packed: 1.1 },
    ['shelled pistachios', 'pista', 'pistazien', 'pistaches'],
    'Shelled green pistachios weigh 123 g/cup whole, or ~130 g/cup chopped.',
    'Vibrant color and sweet aroma for baklava, kulfi, financiers, and biscotti.',
    [
      { slug: 'almonds', name: 'Almonds', ratio: '1:1 by weight', note: 'Classic neutral nut swap.' },
      { slug: 'cashews', name: 'Cashews', ratio: '1:1 by weight', note: 'Mild creamy texture.' },
    ]
  ),
  make(
    'hazelnuts',
    'Hazelnuts (Whole)',
    'nuts',
    135,
    'Level cup',
    { chopped: 0.92, ground: 0.74, packed: 1.08 },
    ['filberts', 'roasted hazelnuts', 'noisettes', 'haselnusse'],
    'Whole shelled hazelnuts weigh ~135 g/cup; chopped pieces sit near 124 g/cup.',
    'Toast at 175°C for 10 min and rub skins off for praline and gianduja.',
    [
      { slug: 'almonds', name: 'Almonds', ratio: '1:1 by weight', note: 'Very reliable pastry swap.' },
      { slug: 'walnuts', name: 'Walnuts', ratio: '1:1 by weight', note: 'Earthier flavor.' },
    ]
  ),
  make(
    'peanuts',
    'Peanuts (Roasted)',
    'nuts',
    146,
    'Level cup',
    { chopped: 0.96, ground: 0.82, packed: 1.08 },
    ['shelled peanuts', 'moongfali', 'erdnusse', 'cacahuetes'],
    'Whole roasted peanuts weigh 146 g/cup; coarsely chopped drop to ~140 g/cup.',
    'Classic crunch in peanut brittle, chikki, brownies, and savory toppings.',
    [
      { slug: 'cashews', name: 'Cashews', ratio: '1:1 by weight', note: 'Sweeter, milder taste.' },
      { slug: 'almonds', name: 'Almonds', ratio: '1:1 by weight', note: 'Crisper bite.' },
    ]
  ),
  make(
    'macadamia-nuts',
    'Macadamia Nuts',
    'nuts',
    134,
    'Level cup',
    { chopped: 0.95, packed: 1.06 },
    ['macadamia', 'macadamias'],
    'Buttery whole macadamia nuts average 134 g/cup.',
    'Classic partner to white chocolate chips in cookies and tropical tarts.',
    [
      { slug: 'cashews', name: 'Cashews', ratio: '1:1 by weight', note: 'Comparable creamy sweetness.' },
      { slug: 'pecans', name: 'Pecans', ratio: '1:1 by weight', note: 'Richer toasted profile.' },
    ]
  ),
  make(
    'pine-nuts',
    'Pine Nuts',
    'nuts',
    135,
    'Level cup',
    { packed: 1.05 },
    ['pignoli', 'pinoli', 'pinienkerne', 'chilgoza'],
    'Compact pine nuts weigh ~135 g/cup (8.4 g/tbsp).',
    'Toast briefly in a dry skillet — burns in seconds! Ideal for pignoli cookies.',
    [
      { slug: 'almonds', name: 'Slivered Almonds', ratio: '1:1 by weight', note: 'Budget-friendly swap.' },
      { slug: 'cashews', name: 'Chopped Cashews', ratio: '1:1 by weight', note: 'Similar soft creamy crunch.' },
    ]
  ),
  make(
    'pumpkin-seeds',
    'Pumpkin Seeds (Pepitas)',
    'nuts',
    129,
    'Level cup',
    { chopped: 0.96, packed: 1.08 },
    ['pepitas', 'kurbiskerne', 'graines de courge'],
    'Hulled green pepitas weigh ~129 g/cup.',
    'Adds crunch and bright green color to seeded sourdough, granola, and muffins.',
    [
      { slug: 'sunflower-seeds', name: 'Sunflower Seeds', ratio: '1:1 by weight', note: 'Lighter, milder nuttiness.' },
      { slug: 'walnuts', name: 'Chopped Walnuts', ratio: '1:1 by weight', note: 'For non-nut-free bakes.' },
    ]
  ),
  make(
    'sunflower-seeds',
    'Sunflower Seeds',
    'nuts',
    140,
    'Level cup',
    { packed: 1.06 },
    ['shelled sunflower seeds', 'sonnenblumenkerne', 'surajmukhi'],
    'Small hulled seeds pack cleanly at ~140 g/cup.',
    'Great nut-free crunch in artisan bread crusts, trail mix bars, and biscuits.',
    [
      { slug: 'pumpkin-seeds', name: 'Pepitas', ratio: '1:1 by weight', note: 'Larger green bite.' },
      { slug: 'sesame-seeds', name: 'Sesame Seeds', ratio: '1:1 by weight', note: 'More intense toasted note.' },
    ]
  ),
  make(
    'chia-seeds',
    'Chia Seeds',
    'nuts',
    160,
    'Level cup',
    { packed: 1.04 },
    ['black chia', 'white chia', 'chiasamen', 'salba'],
    'Tiny dense chia seeds weigh ~160 g/cup (10 g/tbsp).',
    'Absorbs 10× its weight in water; 1 tbsp + 3 tbsp water works as a vegan egg.',
    [
      { slug: 'flaxseeds-ground', name: 'Ground Flaxseeds', ratio: '1:1 by weight', note: 'Best baking binder swap.' },
      { slug: 'poppy-seeds', name: 'Poppy Seeds', ratio: '1:1 for crunch only', note: 'Does not gel in liquid.' },
    ]
  ),
  make(
    'flaxseeds-whole',
    'Flaxseeds (Whole)',
    'nuts',
    168,
    'Level cup',
    { packed: 1.03 },
    ['linseeds', 'alsi', 'leinsamen', 'whole flax'],
    'Smooth glossy flaxseeds weigh ~168 g/cup (10.5 g/tbsp).',
    'Ideal on seeded bread crusts; grind fresh before adding to batters for nutrition.',
    [
      { slug: 'sesame-seeds', name: 'Sesame Seeds', ratio: '1:1 by weight', note: 'Nutty crust topping.' },
      { slug: 'chia-seeds', name: 'Chia Seeds', ratio: '1:1 by weight', note: 'Stronger gel absorption.' },
    ]
  ),
  make(
    'flaxseeds-ground',
    'Flaxseeds (Ground / Meal)',
    'nuts',
    112,
    'Spoon and level',
    { spooned: 1.0, packed: 1.15, scooped: 1.1 },
    ['flaxseed meal', 'ground flax', 'linseed meal', 'geschrotete leinsamen'],
    'Ground flax meal is much fluffier than whole seeds: ~112 g/cup (7 g/tbsp).',
    'Mix 1 tbsp (7 g) with 3 tbsp warm water and rest 5 minutes for a flax egg.',
    [
      { slug: 'chia-seeds', name: 'Chia Seeds', ratio: '1:1 by weight', note: 'Forms thicker gel quickly.' },
      { slug: 'oat-flour', name: 'Oat Flour', ratio: '1:1 as dry filler', note: 'No egg-binding gel.' },
    ]
  ),
  make(
    'sesame-seeds',
    'Sesame Seeds',
    'nuts',
    144,
    'Level cup',
    { packed: 1.05 },
    ['white sesame', 'black sesame', 'til', 'sesam', 'graines de sesame'],
    'Weighs ~144 g/cup (9 g/tbsp).',
    'Essential for burger buns, bagels, tahini cookies, and crispy snaps.',
    [
      { slug: 'poppy-seeds', name: 'Poppy Seeds', ratio: '1:1 by weight', note: 'Crunchy seed crust alternative.' },
      { slug: 'flaxseeds-whole', name: 'Whole Flaxseeds', ratio: '1:1 by weight', note: 'Nutty crust coating.' },
    ]
  ),
  make(
    'poppy-seeds',
    'Poppy Seeds',
    'nuts',
    144,
    'Level cup',
    { packed: 1.05 },
    ['blue poppy seeds', 'khus khus', 'mohn', 'graines de pavot'],
    'Averages 144 g/cup (9 g/tbsp).',
    'Classic in lemon poppy seed loaves, bagels, and Central European pastries.',
    [
      { slug: 'chia-seeds', name: 'Chia Seeds', ratio: '1:1 visually', note: 'Swells slightly in moist batter.' },
      { slug: 'sesame-seeds', name: 'Black Sesame Seeds', ratio: '1:1 visually', note: 'Nutty flavor.' },
    ]
  ),
  make(
    'shredded-coconut',
    'Shredded Coconut (Unsweetened)',
    'nuts',
    85,
    'Spoon and level',
    { spooned: 1.0, packed: 1.18, scooped: 1.1 },
    ['desiccated coconut', 'coconut flakes', 'nariyal burada', 'kokosraspel'],
    'Fluffy unsweetened shredded coconut weighs 85 g/cup; packed reaches ~100 g.',
    'Sweetened flaked coconut is heavier (~95 g/cup) due to syrup moisture.',
    [
      { slug: 'almond-flour', name: 'Almond Flour', ratio: '1:1 by weight', note: 'Removes coconut flavor.' },
      { slug: 'rolled-oats', name: 'Rolled Oats', ratio: '1:1 by weight', note: 'Chewy texture in bars and cookies.' },
    ]
  ),
  make(
    'sweetened-coconut',
    'Sweetened Flaked Coconut',
    'nuts',
    95,
    'Loosely packed',
    { packed: 1.15, spooned: 0.92 },
    ['bakers coconut', 'moist coconut flakes'],
    'Moistened with sugar syrup, sweetened coconut weighs ~95 g/cup loosely filled.',
    'Key to classic chewy coconut macaroons and German chocolate frosting.',
    [
      { slug: 'shredded-coconut', name: 'Unsweetened Shredded Coconut', ratio: '85g + 10g sugar', note: 'Add splash of milk for moisture.' },
      { slug: 'almonds', name: 'Sliced Almonds', ratio: '1:1 by weight', note: 'Crunchy topping swap.' },
    ]
  ),
  make(
    'dark-chocolate-chips',
    'Dark Chocolate Chips',
    'chocolate',
    170,
    'Level cup',
    { chopped: 0.94, melted: 1.35, packed: 1.08 },
    ['bittersweet chocolate chips', '60% chocolate chips', '70% dark chips'],
    'Teardrop dark chips match standard semi-sweet chips at 170 g/cup (6 oz).',
    'Lower sugar content means sharper cocoa contrast in rich cookies and ganache.',
    [
      { slug: 'chocolate-chips', name: 'Semi-Sweet Chocolate Chips', ratio: '1:1 by weight', note: 'Slightly sweeter.' },
      { slug: 'milk-chocolate-chips', name: 'Milk Chocolate Chips', ratio: '1:1 by weight', note: 'Noticeably creamier and sweeter.' },
    ]
  ),
  make(
    'milk-chocolate-chips',
    'Milk Chocolate Chips',
    'chocolate',
    170,
    'Level cup',
    { chopped: 0.94, melted: 1.36, packed: 1.07 },
    ['milk chocolate morsels', 'milk choco chips'],
    'Standard cup weighs ~170 g (6 oz); melted weighs ~231 g/cup.',
    'Contains milk solids that scorch faster — melt gently over low heat.',
    [
      { slug: 'chocolate-chips', name: 'Semi-Sweet Chocolate Chips', ratio: '1:1 by weight', note: 'Balances sweet doughs better.' },
      { slug: 'white-chocolate-chips', name: 'White Chocolate Chips', ratio: '1:1 by weight', note: 'Sweet vanilla-dairy profile.' },
    ]
  ),
  make(
    'white-chocolate-chips',
    'White Chocolate Chips',
    'chocolate',
    170,
    'Level cup',
    { chopped: 0.94, melted: 1.36, packed: 1.07 },
    ['white morsels', 'white choco chips', 'chocolat blanc'],
    'Weighs ~170 g/cup (6 oz) dry, ~231 g/cup melted.',
    'Made from cocoa butter, milk solids, and sugar (no cocoa liquor).',
    [
      { slug: 'milk-chocolate-chips', name: 'Milk Chocolate Chips', ratio: '1:1 by weight', note: 'Light cocoa flavor.' },
      { slug: 'butterscotch-chips', name: 'Butterscotch Chips', ratio: '1:1 by weight', note: 'Caramel-sweet alternative.' },
    ]
  ),
  make(
    'butterscotch-chips',
    'Butterscotch Chips',
    'chocolate',
    170,
    'Level cup',
    { melted: 1.32, packed: 1.06 },
    ['caramel chips', 'butterscotch morsels'],
    'Matches standard baking chips at 170 g/cup.',
    'Adds caramelized brown-sugar flavor to blondies, magic bars, and oatmeal cookies.',
    [
      { slug: 'white-chocolate-chips', name: 'White Chocolate Chips', ratio: '1:1 by weight', note: 'Creamier, milder sweetness.' },
      { slug: 'milk-chocolate-chips', name: 'Milk Chocolate Chips', ratio: '1:1 by weight', note: 'Classic chocolate richness.' },
    ]
  ),
  make(
    'dutch-cocoa-powder',
    'Dutch-Process Cocoa Powder',
    'chocolate',
    85,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.88, scooped: 1.2, packed: 1.28 },
    ['dutch cocoa', 'alkalized cocoa', 'european cocoa', 'valrhona cocoa'],
    'Weighs 85 g/cup spooned and ~75 g/cup sifted.',
    'Alkalized (neutral pH) for darker color and smooth fudgy taste — pair with baking powder.',
    [
      { slug: 'cocoa-powder', name: 'Natural Unsweetened Cocoa', ratio: '1:1 by weight', note: 'More acidic; check leavener balance.' },
      { slug: 'dark-chocolate-chips', name: 'Unsweetened Baking Chocolate', ratio: '30g choc per 18g cocoa', note: 'Reduce butter by 14 g.' },
    ]
  ),
  make(
    'cacao-nibs',
    'Cacao Nibs',
    'chocolate',
    130,
    'Level cup',
    { packed: 1.08, chopped: 1.02 },
    ['roasted cacao nibs', 'raw cacao nibs', 'cocoa nibs'],
    'Crushed roasted cacao beans weigh ~130 g/cup.',
    'Unsweetened crunchy contrast for shortbread, sourdough, and banana bread.',
    [
      { slug: 'dark-chocolate-chips', name: 'Dark Chocolate Chips', ratio: '1:1 by weight', note: 'Sweeter, melts softly.' },
      { slug: 'walnuts', name: 'Toasted Chopped Nuts', ratio: '1:1 by weight', note: 'Similar crisp crunch.' },
    ]
  ),
  make(
    'unsweetened-chocolate',
    'Unsweetened Baking Chocolate',
    'chocolate',
    170,
    'Chopped cup',
    { chopped: 1.0, melted: 1.38 },
    ['bakers chocolate', '100% cacao bar', 'bitter chocolate'],
    'Chopped baking chocolate averages 170 g/cup; melted reaches ~235 g/cup.',
    'Pure chocolate liquor (zero sugar) for deep brownies and fudge frostings.',
    [
      { slug: 'cocoa-powder', name: 'Cocoa + Butter', ratio: '18g cocoa + 14g butter per 30g', note: 'Classic pantry substitute.' },
      { slug: 'dark-chocolate-chips', name: 'Dark Chocolate (70%)', ratio: '1:1 + reduce recipe sugar', note: 'Slightly sweeter.' },
    ]
  ),
  make(
    'dried-cranberries',
    'Dried Cranberries',
    'nuts',
    120,
    'Loosely packed',
    { packed: 1.15, chopped: 1.08 },
    ['craisins', 'sweetened cranberries', 'getrocknete cranberries'],
    'Loosely measured dried cranberries weigh ~120 g/cup; firmly packed reach ~138 g.',
    'Bright sweet-tart pop for white chocolate scones, biscotti, and oat cookies.',
    [
      { slug: 'raisins', name: 'Raisins / Sultanas', ratio: '1:1 by weight', note: 'Sweeter, less tangy.' },
      { slug: 'dried-cherries', name: 'Dried Cherries', ratio: '1:1 by weight', note: 'Closer tart berry bite.' },
    ]
  ),
  make(
    'dried-cherries',
    'Dried Cherries',
    'nuts',
    140,
    'Loosely packed',
    { packed: 1.12, chopped: 1.05 },
    ['tart dried cherries', 'montmorency cherries'],
    'Plumper than cranberries, weighing ~140 g/cup loosely packed.',
    'Pairs wonderfully with dark chocolate, almonds, and warm spices.',
    [
      { slug: 'dried-cranberries', name: 'Dried Cranberries', ratio: '1:1 by weight', note: 'Slightly firmer chew.' },
      { slug: 'raisins', name: 'Raisins', ratio: '1:1 by weight', note: 'Sweeter flavor.' },
    ]
  ),
  make(
    'dates-chopped',
    'Dates (Chopped / Pitted)',
    'nuts',
    147,
    'Loosely packed',
    { chopped: 1.0, packed: 1.18, whole: 0.92 },
    ['medjool dates', 'khajoor', 'deglet noor dates', 'pitted dates'],
    'Chopped pitted dates average 147 g/cup; pressed tightly reaches ~173 g/cup.',
    'Soak with baking soda and hot water for classic sticky toffee pudding.',
    [
      { slug: 'raisins', name: 'Raisins', ratio: '1:1 by weight', note: 'Milder caramel taste.' },
      { slug: 'dried-figs', name: 'Dried Figs (Chopped)', ratio: '1:1 by weight', note: 'Subtle seedy crunch.' },
    ]
  ),
  make(
    'dried-figs',
    'Dried Figs (Chopped)',
    'nuts',
    149,
    'Loosely packed',
    { chopped: 1.0, packed: 1.14 },
    ['anjeer', 'mission figs', 'getrocknete feigen'],
    'Chopped figs weigh ~149 g/cup loosely filled.',
    'Earthy, honeyed fruit ideal for artisan nut loaves and spiced tarts.',
    [
      { slug: 'dates-chopped', name: 'Chopped Dates', ratio: '1:1 by weight', note: 'Sweeter caramel notes.' },
      { slug: 'raisins', name: 'Raisins', ratio: '1:1 by weight', note: 'Classic moist fruit swap.' },
    ]
  ),
  make(
    'dried-apricots',
    'Dried Apricots (Chopped)',
    'nuts',
    130,
    'Loosely packed',
    { chopped: 1.0, packed: 1.16 },
    ['khumani', 'aprikosen', 'abricots secs'],
    'Chopped dried apricots average 130 g/cup.',
    'Tangy golden fruit for fruitcakes, scones, and tagine-inspired breads.',
    [
      { slug: 'dried-cranberries', name: 'Dried Cranberries', ratio: '1:1 by weight', note: 'Similar bright tang.' },
      { slug: 'raisins', name: 'Golden Raisins', ratio: '1:1 by weight', note: 'Sweeter, softer.' },
    ]
  ),
  make(
    'candied-orange-peel',
    'Candied Citrus Peel',
    'nuts',
    160,
    'Level cup',
    { chopped: 1.0, packed: 1.1 },
    ['mixed peel', 'succade', 'orangeat', 'candied lemon peel'],
    'Sugar-coated diced peel packs densely at ~160 g/cup.',
    'Signature holiday aroma in panettone, stollen, and hot cross buns.',
    [
      { slug: 'raisins', name: 'Golden Raisins + Zest', ratio: '150g raisins + 1 tbsp zest', note: 'Fresh citrus perfume.' },
      { slug: 'dried-apricots', name: 'Chopped Apricots', ratio: '1:1 by weight', note: 'Softer chewy swap.' },
    ]
  ),
  make(
    'crystallized-ginger',
    'Crystallized Ginger',
    'nuts',
    150,
    'Chopped cup',
    { chopped: 1.0, packed: 1.12 },
    ['candied ginger', 'stem ginger', 'ingwer kandiert'],
    'Diced candied ginger weighs ~150 g/cup.',
    'Fiery sweet bite in ginger scones, pear crisps, and molasses cookies.',
    [
      { slug: 'ginger-powder', name: 'Ground Ginger', ratio: '1/2 tsp per 2 tbsp candied', note: 'Concentrated spice without chew.' },
      { slug: 'candied-orange-peel', name: 'Candied Orange Peel', ratio: '1:1 for citrus twist', note: 'Mild sweet aroma.' },
    ]
  ),

  // === SPICES, LEAVENERS, BUTTERS, PUREES & ESSENTIALS ===
  make(
    'active-dry-yeast',
    'Active Dry Yeast',
    'leaveners',
    144,
    'Level teaspoon (3g)',
    { heaped: 1.25 },
    ['dry yeast', 'packet yeast', 'levure boulangere seche', 'trockenhefe'],
    '1 standard US packet (2¼ tsp) weighs 7 g; 1 tsp = 3 g (144 g/cup equivalent).',
    'Proof in lukewarm water (38–43°C / 100–110°F) before mixing into dough.',
    [
      { slug: 'instant-yeast', name: 'Instant Yeast', ratio: 'Use 75% by weight', note: 'Stronger and needs no proofing.' },
      { slug: 'fresh-yeast', name: 'Fresh Cake Yeast', ratio: 'Use 2.5× to 3× weight', note: 'Classic bakery block yeast.' },
    ]
  ),
  make(
    'instant-yeast',
    'Instant Yeast',
    'leaveners',
    149,
    'Level teaspoon (3.1g)',
    { heaped: 1.25 },
    ['rapid rise yeast', 'bread machine yeast', 'saf instant', 'fast action yeast'],
    '1 level tsp weighs ~3.1 g (1 tbsp = 9.3 g, 149 g/cup equivalent).',
    'Whisk directly into dry flour — rises roughly 25% faster than active dry yeast.',
    [
      { slug: 'active-dry-yeast', name: 'Active Dry Yeast', ratio: 'Use 1.25× weight', note: 'Dissolve in warm liquid first.' },
      { slug: 'fresh-yeast', name: 'Fresh Cake Yeast', ratio: 'Use 3× weight', note: 'Perishable; store chilled.' },
    ]
  ),
  make(
    'fresh-yeast',
    'Fresh Cake Yeast',
    'leaveners',
    210,
    'Crumbled',
    { packed: 1.05 },
    ['compressed yeast', 'frische hefe', 'levure fraiche', 'cake yeast'],
    '1 standard European cube weighs 42 g; crumble directly into warm milk or water.',
    'Use 3 g fresh yeast for every 1 g instant yeast in enriched brioche or panettone.',
    [
      { slug: 'instant-yeast', name: 'Instant Yeast', ratio: 'Use 1/3 weight', note: 'Longest shelf life.' },
      { slug: 'active-dry-yeast', name: 'Active Dry Yeast', ratio: 'Use 40% weight', note: 'Proof briefly in warm liquid.' },
    ]
  ),
  make(
    'cream-of-tartar',
    'Cream of Tartar',
    'leaveners',
    144,
    'Level teaspoon (3g)',
    { heaped: 1.3 },
    ['potassium bitartrate', 'weinstein', 'creme de tartre'],
    '1 level tsp weighs ~3 g (1 tbsp = 9 g, 144 g/cup equivalent).',
    'Stabilizes whipped egg whites and combines with baking soda for snickerdoodles.',
    [
      { slug: 'baking-powder', name: 'Lemon Juice / Vinegar', ratio: '2× volume for meringues', note: 'Only for egg-white stabilization.' },
      { slug: 'baking-soda', name: 'Baking Powder Swap', ratio: 'Replace soda + tartar with powder', note: 'For quick breads.' },
    ]
  ),
  make(
    'fine-sea-salt',
    'Fine Sea Salt',
    'leaveners',
    288,
    'Level teaspoon (6g)',
    { coarse: 0.58, flaky: 0.42 },
    ['fine salt', 'meersalz fein', 'sel fin'],
    'Identical weight to table salt: 1 level tsp = 6 g, 1 tbsp = 18 g.',
    'Dissolves evenly in doughs and pastry creams without metallic iodine notes.',
    [
      { slug: 'salt', name: 'Table Salt', ratio: '1:1 by weight', note: 'Virtually identical salinity.' },
      { slug: 'kosher-salt', name: 'Kosher Salt', ratio: '1:1 by weight (adjust volume)', note: 'Larger crystals measure lighter by tsp.' },
    ]
  ),
  make(
    'kosher-salt',
    'Kosher Salt (Diamond Crystal)',
    'leaveners',
    144,
    'Level teaspoon (3g)',
    { coarse: 0.9, packed: 1.15 },
    ['diamond crystal salt', 'flaky kosher salt', 'coarse kosher'],
    'Diamond Crystal kosher weighs 3 g/tsp (half of fine salt!). Morton kosher weighs ~4.8 g/tsp.',
    'Always specify weight in grams for bread dough so salinity stays at ~2% of flour.',
    [
      { slug: 'salt', name: 'Fine Table Salt', ratio: 'Use 1/2 volume (1:1 weight)', note: 'Prevents oversalting doughs.' },
      { slug: 'fine-sea-salt', name: 'Fine Sea Salt', ratio: 'Use 1/2 volume (1:1 weight)', note: 'Dissolves cleanly.' },
    ]
  ),
  make(
    'cinnamon',
    'Ground Cinnamon',
    'leaveners',
    125,
    'Level teaspoon (2.6g)',
    { packed: 1.1, heaped: 1.3 },
    ['cinnamon powder', 'dalchini', 'zimt', 'canela', 'cannelle'],
    '1 level tsp weighs ~2.6 g (1 tbsp = 7.8 g, 125 g/cup equivalent).',
    'Ceylon cinnamon is delicate and floral; cassia cinnamon is bold and sweet-spicy.',
    [
      { slug: 'nutmeg', name: 'Nutmeg / Allspice', ratio: 'Use 1/2 amount', note: 'Warmer, sharper bakery spice.' },
      { slug: 'cardamom-powder', name: 'Cardamom Powder', ratio: 'Use 1/2 amount', note: 'Floral Scandinavian swap.' },
    ]
  ),
  make(
    'nutmeg',
    'Ground Nutmeg',
    'leaveners',
    112,
    'Level teaspoon (2.3g)',
    { packed: 1.1 },
    ['nutmeg powder', 'jaiphal', 'muskatnuss', 'noix de muscade'],
    '1 level tsp weighs ~2.3 g (1 tbsp = 7 g).',
    'Freshly grated whole nutmeg adds unmatched warmth to eggnog, pumpkin pie, and donuts.',
    [
      { slug: 'cinnamon', name: 'Ground Cinnamon', ratio: '1:1 mild swap', note: 'Less sharp, sweeter.' },
      { slug: 'ginger-powder', name: 'Ground Allspice / Mace', ratio: '1:1 by weight', note: 'Mace is closest to nutmeg.' },
    ]
  ),
  make(
    'cardamom-powder',
    'Cardamom Powder',
    'leaveners',
    96,
    'Level teaspoon (2g)',
    { packed: 1.15 },
    ['elaichi powder', 'ground cardamom', 'kardamom', 'cardamome'],
    'Light aromatic powder: 1 level tsp = 2 g (1 tbsp = 6 g).',
    'Signature perfume in Swedish kardemummabullar, Indian mithai, and spiced shortbread.',
    [
      { slug: 'cinnamon', name: 'Cinnamon + Pinch Nutmeg', ratio: '1:1 by weight', note: 'Warm substitute without citrusy floral note.' },
      { slug: 'vanilla-extract', name: 'Vanilla Bean / Extract', ratio: '1:1 flavor lift', note: 'Sweet aromatic alternative.' },
    ]
  ),
  make(
    'ginger-powder',
    'Ground Ginger',
    'leaveners',
    86,
    'Level teaspoon (1.8g)',
    { packed: 1.12 },
    ['dry ginger powder', 'sonth', 'ginger spice', 'ingwerpulver'],
    'Very light powder: 1 level tsp = 1.8 g (1 tbsp = 5.4 g).',
    'Essential for gingerbread, gingersnaps, pumpkin pie, and spiced pear cakes.',
    [
      { slug: 'crystallized-ginger', name: 'Finely Minced Crystallized Ginger', ratio: '2 tbsp per 1/2 tsp dry', note: 'Adds sweet chew.' },
      { slug: 'cinnamon', name: 'Allspice / Cinnamon', ratio: '1:1 warm blend', note: 'Softer heat.' },
    ]
  ),
  make(
    'vanilla-extract',
    'Vanilla Extract',
    'leaveners',
    208,
    'Level teaspoon (4.3g)',
    { cold: 1.0 },
    ['pure vanilla', 'vanilla essence', 'vanilleextrakt', 'extrait de vanille'],
    'Alcohol-based extract weighs ~4.3 g/tsp (13 g/tbsp, 208 g/cup equivalent).',
    'Pure extract is richer and less sweet than imitation essence.',
    [
      { slug: 'maple-syrup', name: 'Maple Syrup', ratio: '1:1 for mild sweetness', note: 'Different woody note.' },
      { slug: 'cardamom-powder', name: 'Almond Extract', ratio: 'Use 1/2 amount', note: 'Strong aromatic bakery swap.' },
    ]
  ),
  make(
    'espresso-powder',
    'Espresso Powder',
    'leaveners',
    96,
    'Level teaspoon (2g)',
    { packed: 1.1 },
    ['instant espresso', 'instant coffee powder', 'espresso dust'],
    'Fine instant espresso weighs ~2 g/tsp (6 g/tbsp).',
    'Just 1 tsp intensifies dark chocolate flavor in brownies and cakes without tasting like coffee.',
    [
      { slug: 'cocoa-powder', name: 'Extra Cocoa Powder', ratio: 'Omit or add pinch cocoa', note: 'Keeps pure chocolate profile.' },
      { slug: 'water', name: 'Strong Brewed Coffee', ratio: 'Replace part of recipe water', note: 'Easy pantry substitute.' },
    ]
  ),
  make(
    'cloves-ground',
    'Ground Cloves',
    'leaveners',
    100,
    'Level teaspoon (2.1g)',
    { packed: 1.1 },
    ['clove powder', 'laung', 'nelkenpulver'],
    '1 level tsp weighs ~2.1 g.',
    'Intense warm spice — measure sparingly in spice cakes and pumpkin bread.',
    [
      { slug: 'nutmeg', name: 'Allspice or Nutmeg', ratio: '1:1 milder swap', note: 'Less sharp medicinal bite.' },
      { slug: 'cinnamon', name: 'Cinnamon', ratio: '1:1 warm base', note: 'Gentler sweetness.' },
    ]
  ),
  make(
    'allspice',
    'Ground Allspice',
    'leaveners',
    96,
    'Level teaspoon (2g)',
    { packed: 1.1 },
    ['pimento powder', 'jamaica pepper', 'pimentpulver'],
    '1 level tsp weighs ~2 g (1 tbsp = 6 g).',
    'Single berry tasting like cinnamon, nutmeg, and cloves combined.',
    [
      { slug: 'cinnamon', name: 'Cinnamon + Nutmeg + Cloves', ratio: '2:1:1 blend', note: 'Classic homemade mix.' },
      { slug: 'nutmeg', name: 'Nutmeg', ratio: '1:1 by weight', note: 'Slightly milder.' },
    ]
  ),
  make(
    'turmeric-powder',
    'Turmeric Powder',
    'leaveners',
    144,
    'Level teaspoon (3g)',
    { packed: 1.1 },
    ['haldi', 'kurkuma', 'ground turmeric'],
    '1 level tsp weighs ~3 g (1 tbsp = 9 g).',
    'Golden tint for turmeric sourdough, savory crackers, and spiced milk.',
    [
      { slug: 'ginger-powder', name: 'Saffron or Ginger', ratio: 'Pinch saffron for color', note: 'Warm earthy swap.' },
      { slug: 'cinnamon', name: 'Mild Curry Blend', ratio: 'Savory only', note: 'Not for sweet cakes.' },
    ]
  ),
  make(
    'tahini',
    'Tahini (Sesame Paste)',
    'nuts',
    240,
    'Stirred cup',
    { packed: 1.04, melted: 0.96 },
    ['sesame butter', 'sesame paste', 'tehinah', 'tahina'],
    'Well-stirred runny tahini weighs ~240 g/cup (15 g/tbsp).',
    'Adds nutty savory richness to tahini chocolate chip cookies, halva, and swirl brownies.',
    [
      { slug: 'peanut-butter', name: 'Natural Peanut Butter', ratio: '1:1 by weight', note: 'Slightly sweeter nuttiness.' },
      { slug: 'almond-butter', name: 'Almond Butter', ratio: '1:1 by weight', note: 'Closest mild richness.' },
    ]
  ),
  make(
    'almond-butter',
    'Almond Butter',
    'nuts',
    256,
    'Stirred cup',
    { packed: 1.02 },
    ['creamy almond butter', 'mandelmus', 'beurre d amande'],
    'Weighs ~256 g/cup (16 g/tbsp), nearly identical to peanut butter.',
    'Neutral creamy fat binder for paleo cookies, brownies, and energy bites.',
    [
      { slug: 'peanut-butter', name: 'Peanut Butter', ratio: '1:1 by weight', note: 'Stronger roasted aroma.' },
      { slug: 'tahini', name: 'Tahini', ratio: '1:1 by weight', note: 'Nut-free savory swap.' },
    ]
  ),
  make(
    'cashew-butter',
    'Cashew Butter',
    'nuts',
    256,
    'Stirred cup',
    { packed: 1.02 },
    ['creamy cashew butter', 'cashewmus'],
    'Weighs ~256 g/cup (16 g/tbsp).',
    'Ultra-mild sweet nut butter ideal for vegan frostings and blondies.',
    [
      { slug: 'almond-butter', name: 'Almond Butter', ratio: '1:1 by weight', note: 'Slightly grainier.' },
      { slug: 'peanut-butter', name: 'Peanut Butter', ratio: '1:1 by weight', note: 'Bolder peanut flavor.' },
    ]
  ),
  make(
    'pumpkin-puree',
    'Pumpkin Puree',
    'dairy',
    244,
    'Spooned into cup',
    { packed: 1.03 },
    ['canned pumpkin', 'pure pumpkin puree', 'kurbispuree'],
    'Unsweetened 100% pumpkin puree weighs 244 g/cup (not pumpkin pie filling!).',
    'Blot lightly on paper towels for chewier pumpkin chocolate chip cookies.',
    [
      { slug: 'applesauce', name: 'Applesauce', ratio: '1:1 by weight', note: 'Sweeter, lighter moisture.' },
      { slug: 'mashed-banana', name: 'Mashed Sweet Potato / Banana', ratio: '1:1 by weight', note: 'Sweet potato matches color best.' },
    ]
  ),
  make(
    'applesauce',
    'Unsweetened Applesauce',
    'dairy',
    244,
    'Liquid / pureed cup',
    { packed: 1.02 },
    ['apple puree', 'apfelmus', 'compote de pommes'],
    'Averages 244 g/cup (15 g/tbsp).',
    'Replaces up to half the oil or butter in muffins and cakes for lighter tender crumb.',
    [
      { slug: 'pumpkin-puree', name: 'Pumpkin Puree', ratio: '1:1 by weight', note: 'Earthier, thicker crumb.' },
      { slug: 'greek-yogurt', name: 'Greek Yogurt', ratio: '1:1 by weight', note: 'Adds protein and tang.' },
    ]
  ),
  make(
    'mashed-banana',
    'Mashed Ripe Banana',
    'dairy',
    225,
    'Level cup',
    { packed: 1.04 },
    ['banana puree', 'ripe bananas mashed', 'bananenmus'],
    'About 2 medium ripe bananas yield 1 cup mashed (~225 g).',
    'Weighing bananas guarantees banana bread is never gummy or dry.',
    [
      { slug: 'applesauce', name: 'Applesauce', ratio: '1:1 by weight', note: 'Lighter fruit moisture.' },
      { slug: 'pumpkin-puree', name: 'Pumpkin Puree', ratio: '1:1 by weight', note: 'Less sweet, sturdy structure.' },
    ]
  ),
  make(
    'quick-oats',
    'Quick Oats',
    'grains',
    95,
    'Spoon and level',
    { spooned: 1.0, packed: 1.12, scooped: 1.06 },
    ['instant oats', 'quick cooking oats', 'zarte haferflocken'],
    'Smaller cut quick oats nest tighter than rolled oats at ~95 g/cup.',
    'Softer bite in muffins, meatloaf binders, and speedy oatmeal cookies.',
    [
      { slug: 'rolled-oats', name: 'Rolled Oats', ratio: '1:1 (pulse briefly)', note: 'Heartier chew.' },
      { slug: 'oat-flour', name: 'Oat Flour', ratio: '1:1 by weight', note: 'Blends fully smooth.' },
    ]
  ),
  make(
    'steel-cut-oats',
    'Steel-Cut Oats',
    'grains',
    160,
    'Level cup',
    { scooped: 1.03 },
    ['irish oats', 'pinhead oats', 'scottish oats'],
    'Dense chopped oat groats weigh ~160 g/cup — almost double rolled oats!',
    'Soak overnight in boiling water before folding into multigrain sourdough.',
    [
      { slug: 'rolled-oats', name: 'Rolled Oats', ratio: '1:1 by weight', note: 'Cooks far faster.' },
      { slug: 'quick-oats', name: 'Quick Oats', ratio: '1:1 by weight', note: 'Porridge-soft texture.' },
    ]
  ),
  make(
    'breadcrumbs-regular',
    'Breadcrumbs (Dry Regular)',
    'grains',
    115,
    'Level cup',
    { packed: 1.15, spooned: 0.96 },
    ['dry breadcrumbs', 'paniermehl', 'chapelure', 'pan rallado'],
    'Fine dried breadcrumbs average 115 g/cup.',
    'Used for savory crusts, meatballs, and lining bundt/cheesecake pans.',
    [
      { slug: 'panko-breadcrumbs', name: 'Panko Breadcrumbs', ratio: '1:1 by weight', note: 'Airier, crispier crunch.' },
      { slug: 'rolled-oats', name: 'Ground Oats', ratio: '1:1 by weight', note: 'Gluten-free binder.' },
    ]
  ),
  make(
    'panko-breadcrumbs',
    'Panko Breadcrumbs',
    'grains',
    60,
    'Loosely filled cup',
    { packed: 1.25, crushed: 1.6 },
    ['japanese breadcrumbs', 'panko', 'panko crumbs'],
    'Feather-light jagged flakes weigh only ~60 g/cup — half the weight of fine crumbs!',
    'Stays exceptionally crisp on baked casseroles, gratins, and fried foods.',
    [
      { slug: 'breadcrumbs-regular', name: 'Regular Breadcrumbs', ratio: '1:1 by weight (less volume)', note: 'Denser coating.' },
      { slug: 'cornmeal', name: 'Crushed Cornflakes', ratio: '1:1 by weight', note: 'GF crisp topping.' },
    ]
  ),
  make(
    'corn-flakes-crushed',
    'Crushed Cornflakes',
    'grains',
    75,
    'Crushed cup',
    { packed: 1.2, whole: 0.37 },
    ['cornflake crumbs', 'corn flakes'],
    'Coarsely crushed cornflakes weigh ~75 g/cup (whole flakes are ~28 g/cup!).',
    'Adds nostalgic crunch to milk-bar cookies and baked chicken.',
    [
      { slug: 'panko-breadcrumbs', name: 'Panko Breadcrumbs', ratio: '1:1 by weight', note: 'Neutral savory crunch.' },
      { slug: 'breadcrumbs-regular', name: 'Regular Breadcrumbs', ratio: '1:1 by weight', note: 'Finer coverage.' },
    ]
  ),
  make(
    'graham-cracker-crumbs',
    'Graham Cracker / Digestive Crumbs',
    'grains',
    112,
    'Level cup',
    { packed: 1.18 },
    ['digestive biscuit crumbs', 'biscuit crumbs', 'maria biscuit crumbs'],
    'Finely blitzed crumbs weigh 112 g/cup level, or ~132 g pressed lightly.',
    'Classic cheesecake crust formula: 180 g crumbs + 65 g melted butter + 25 g sugar.',
    [
      { slug: 'breadcrumbs-regular', name: 'Vanilla Wafer / Shortbread Crumbs', ratio: '1:1 by weight', note: 'Sweeter butter crust.' },
      { slug: 'rolled-oats', name: 'Toasted Oat Crumbs', ratio: '1:1 by weight', note: 'Wholesome rustic crust.' },
    ]
  ),
  make(
    'sourdough-starter',
    'Active Sourdough Starter (100%)',
    'leaveners',
    240,
    'Stirred liquid cup',
    { whipped: 0.65 },
    ['levain', 'sourdough levain', 'mother starter', 'anstellgut', 'lievito madre'],
    'Bubbly peak starter can be half air by volume — weigh strictly (~240 g stirred, ~150 g bubbly).',
    '100% hydration starter contains equal weights flour and water.',
    [
      { slug: 'active-dry-yeast', name: 'Poolish (yeasted)', ratio: '120g flour + 120g water + pinch yeast', note: 'Overnight flavor substitute.' },
      { slug: 'instant-yeast', name: 'Instant Yeast', ratio: '2–3 g per 100 g starter', note: 'Adjust flour/water upward by 50 g each.' },
    ]
  ),
  make(
    'gelatin-powder',
    'Unflavored Gelatin Powder',
    'leaveners',
    144,
    'Level teaspoon (3g)',
    { packed: 1.05 },
    ['gelatine', 'knox gelatin', 'bloomed gelatin'],
    '1 standard US packet (2¼ tsp) weighs 7 g; 1 tsp = 3 g.',
    'Bloom in 5× its weight of cold water before melting gently into mousse or panna cotta.',
    [
      { slug: 'cornstarch', name: 'Agar-Agar Powder', ratio: 'Use 1/3 weight of gelatin', note: 'Vegan gelling agent; boil briefly.' },
      { slug: 'arrowroot-starch', name: 'Arrowroot / Cornstarch', ratio: 'Creamy pudding only', note: 'Cannot replicate bouncy jelly.' },
    ]
  ),
  make(
    'lemon-juice',
    'Fresh Lemon Juice',
    'dairy',
    244,
    'Liquid measure',
    { cold: 1.0 },
    ['lime juice', 'citrus juice', 'nimbu ras', 'zitronensaft', 'jus de citron'],
    'Fresh citrus juice weighs ~244 g/cup (15 g/tbsp).',
    'Acidity activates baking soda and brightens glazes, curd, and cheesecakes.',
    [
      { slug: 'buttermilk', name: 'White Vinegar (acid activation)', ratio: '1:1 in buttermilk swaps', note: 'No citrus flavor.' },
      { slug: 'cream-of-tartar', name: 'Cream of Tartar (meringues)', ratio: '1/2 amount by volume', note: 'Stabilizes foam cleanly.' },
    ]
  ),
  make(
    'espresso-brewed',
    'Brewed Coffee / Espresso',
    'dairy',
    237,
    'Liquid measure',
    { warm: 1.0, cold: 1.0 },
    ['strong coffee', 'hot coffee', 'cold brew'],
    'Virtually identical density to water at 237 g/cup.',
    'Hot coffee blooms cocoa powder and enriches chocolate cakes dramatically.',
    [
      { slug: 'water', name: 'Hot Water', ratio: '1:1 by weight', note: 'Use when avoiding caffeine.' },
      { slug: 'milk', name: 'Milk', ratio: '1:1 by weight', note: 'Softer richer chocolate crumb.' },
    ]
  ),
  make(
    'orange-juice',
    'Orange Juice',
    'dairy',
    248,
    'Liquid measure',
    { cold: 1.0 },
    ['fresh orange juice', 'oj', 'orangensaft', 'jus d orange'],
    'Natural fruit sugars make orange juice ~248 g/cup.',
    'Adds bright sweetness to cranberry loaves, glazes, and olive oil cakes.',
    [
      { slug: 'milk', name: 'Milk + Orange Zest', ratio: '1:1 + 1 tsp zest', note: 'Creamier crumb.' },
      { slug: 'lemon-juice', name: 'Diluted Lemon Juice', ratio: '1/4 lemon + 3/4 water', note: 'More tart.' },
    ]
  ),
  make(
    'apple-cider-vinegar',
    'Apple Cider Vinegar',
    'dairy',
    239,
    'Liquid measure',
    { cold: 1.0 },
    ['acv', 'white vinegar', 'apfelessig'],
    'Matches water density closely at ~239 g/cup (15 g/tbsp).',
    'Combine 1 tbsp with 1 cup milk to make instant baking buttermilk.',
    [
      { slug: 'lemon-juice', name: 'Fresh Lemon Juice', ratio: '1:1 by weight', note: 'Slightly brighter fruit note.' },
      { slug: 'cream-of-tartar', name: 'Cream of Tartar', ratio: '1/2 tsp per 1 tsp vinegar', note: 'Dry acid alternative.' },
    ]
  ),
  make(
    'rose-water',
    'Rose Water / Orange Blossom Water',
    'dairy',
    237,
    'Liquid measure',
    { cold: 1.0 },
    ['orange blossom water', 'gulab jal', 'eau de fleur d oranger'],
    'Weighs ~237 g/cup (5 g per teaspoon).',
    'Intense floral essence — measure by teaspoon for baklava, madeleines, and gulab jamun.',
    [
      { slug: 'vanilla-extract', name: 'Vanilla Extract', ratio: '1:1 warm swap', note: 'Neutral classic aroma.' },
      { slug: 'cardamom-powder', name: 'Ground Cardamom', ratio: 'Pinch per tsp', note: 'Traditional fragrant pairing.' },
    ]
  ),
  make(
    'xanthan-gum',
    'Xanthan Gum',
    'leaveners',
    144,
    'Level teaspoon (3g)',
    { packed: 1.05 },
    ['guar gum', 'gf binder'],
    '1 level tsp weighs ~3 g.',
    'Restores elastic gluten-like structure to gluten-free cakes (¼ tsp/cup) and breads (¾ tsp/cup).',
    [
      { slug: 'psyllium-husk', name: 'Psyllium Husk Powder', ratio: 'Use 2–3× weight', note: 'Superior artisan GF bread spring.' },
      { slug: 'flaxseeds-ground', name: 'Ground Flax Meal', ratio: '1 tbsp per tsp xanthan', note: 'Gentle binder for muffins.' },
    ]
  ),
  make(
    'psyllium-husk',
    'Psyllium Husk Powder',
    'leaveners',
    120,
    'Level tablespoon (7.5g)',
    { packed: 1.08 },
    ['isabgol', 'psyllium powder', 'flohsamenschalen'],
    'Finely powdered psyllium weighs ~120 g/cup (~7.5 g/tbsp).',
    'Game-changing gel binder for chewy, bendable gluten-free sourdough loaves.',
    [
      { slug: 'xanthan-gum', name: 'Xanthan Gum', ratio: 'Use 1/3 weight', note: 'More common in cake recipes.' },
      { slug: 'chia-seeds', name: 'Ground Chia Seeds', ratio: '1:1 by weight', note: 'Slightly speckled crumb.' },
    ]
  ),
  make(
    'matcha-powder',
    'Matcha Green Tea Powder',
    'leaveners',
    96,
    'Level teaspoon (2g)',
    { sifted: 0.88, packed: 1.15 },
    ['matcha', 'ceremonial matcha', 'culinary matcha'],
    'Ultra-fine matcha weighs ~2 g/tsp (~6 g/tbsp). Always sift before whisking.',
    'Vibrant earthy sweetness for Japanese chiffon, cookies, tiramisu, and lattes.',
    [
      { slug: 'cocoa-powder', name: 'Cocoa Powder', ratio: '1:1 for flavor pivot', note: 'Turns matcha cake into chocolate.' },
      { slug: 'cardamom-powder', name: 'Finely Ground Pistachio', ratio: '3× amount for color', note: 'Nutty green alternative.' },
    ]
  ),
  make(
    'black-sesame-paste',
    'Black Sesame Paste',
    'nuts',
    245,
    'Stirred cup',
    { packed: 1.05 },
    ['kurogoma', 'chinese black sesame paste'],
    'Rich roasted paste weighs ~245 g/cup (15 g/tbsp).',
    'Savory-sweet coal-gray swirl for Japanese milk bread, mochi, and macarons.',
    [
      { slug: 'tahini', name: 'Tahini (White Sesame)', ratio: '1:1 by weight', note: 'Golden color, milder roast.' },
      { slug: 'peanut-butter', name: 'Peanut Butter', ratio: '1:1 by weight', note: 'Sweeter roasted nut flavor.' },
    ]
  ),
  make(
    'sweet-potato-puree',
    'Sweet Potato Puree',
    'dairy',
    255,
    'Spooned into cup',
    { packed: 1.04 },
    ['mashed sweet potato', 'yam puree', 'suskartoffelpuree'],
    'Cooked, mashed sweet potato weighs ~255 g/cup.',
    'Creamy natural sweetness in pies, biscuits, dinner rolls, and brownies.',
    [
      { slug: 'pumpkin-puree', name: 'Pumpkin Puree', ratio: '1:1 by weight', note: 'Nearly identical baking moisture.' },
      { slug: 'mashed-banana', name: 'Mashed Banana', ratio: '1:1 by weight', note: 'Distinct banana aroma.' },
    ]
  ),
  make(
    'marzipan',
    'Marzipan / Almond Paste',
    'nuts',
    260,
    'Packed cup',
    { packed: 1.0, chopped: 0.88 },
    ['almond paste', 'pate d amande', 'marzipanrohmasse'],
    'Dense pliable paste weighs ~260 g/cup packed.',
    'Almond paste has higher almond ratio than sweeter modeling marzipan.',
    [
      { slug: 'almond-flour', name: 'DIY Almond Paste', ratio: '150g almond flour + 100g icing sugar + 1 egg white', note: 'Fresh homemade version.' },
      { slug: 'powdered-sugar', name: 'Hazelnut Paste', ratio: '1:1 by weight', note: 'Nutty swap for pastries.' },
    ]
  ),
  make(
    'lotus-biscoff-spread',
    'Speculoos / Cookie Butter',
    'nuts',
    250,
    'Stirred cup',
    { packed: 1.02, melted: 0.96 },
    ['biscoff spread', 'cookie butter', 'speculoos paste'],
    'Smooth spiced cookie butter weighs ~250 g/cup (~15.6 g/tbsp).',
    'Cinnamon-caramel spread for swirled brownies, cheesecakes, and frosting.',
    [
      { slug: 'peanut-butter', name: 'Peanut Butter + Cinnamon', ratio: '1:1 + 1/2 tsp cinnamon', note: 'Less sweet, nuttier.' },
      { slug: 'almond-butter', name: 'Almond Butter', ratio: '1:1 by weight', note: 'Mild creamy texture.' },
    ]
  ),
  make(
    'nutella',
    'Chocolate Hazelnut Spread',
    'chocolate',
    296,
    'Spooned into cup',
    { packed: 1.0, melted: 0.96 },
    ['nutella', 'hazelnut chocolate spread', 'gianduja spread'],
    'Rich sugary spread weighs ~296 g/cup (18.5 g/tbsp).',
    'Use cold scoops for molten cookie centers or warm gently to swirl into brioche.',
    [
      { slug: 'peanut-butter', name: 'Peanut Butter + Cocoa', ratio: '240g PB + 20g cocoa + 30g sugar', note: 'Homemade cup-style swap.' },
      { slug: 'dark-chocolate-chips', name: 'Melted Chocolate Ganache', ratio: '1:1 by weight', note: 'Less sweet, firmer set.' },
    ]
  ),
  make(
    'condensed-coconut-milk',
    'Sweetened Condensed Coconut Milk',
    'dairy',
    300,
    'Liquid measure',
    { warm: 1.0 },
    ['vegan condensed milk', 'coconut condensed milk'],
    'Matches dairy condensed milk closely at ~300 g/cup.',
    'Vegan swap for fudge, key lime pie, and no-churn ice cream.',
    [
      { slug: 'condensed-milk', name: 'Sweetened Condensed Milk', ratio: '1:1 by weight', note: 'Standard dairy version.' },
      { slug: 'maple-syrup', name: 'Simmered Coconut Milk + Sugar', ratio: 'Reduce 1 can + 1/2 cup sugar', note: 'Homemade option.' },
    ]
  ),
  make(
    'cornmeal-fine',
    'Polenta (Coarse Cornmeal)',
    'flours',
    160,
    'Level cup',
    { scooped: 1.04 },
    ['coarse polenta', 'italian polenta', 'bramata'],
    'Coarser grinds weigh ~160 g/cup.',
    'Gives dramatic rustic crunch to skillet cakes and hearth loaves.',
    [
      { slug: 'cornmeal', name: 'Medium Cornmeal', ratio: '1:1 by weight', note: 'Slightly finer crumb.' },
      { slug: 'semolina', name: 'Semolina (Sooji)', ratio: '1:1 by weight', note: 'Wheat-based crunch.' },
    ]
  ),
  make(
    'oat-bran',
    'Oat Bran',
    'grains',
    94,
    'Spoon and level',
    { spooned: 1.0, packed: 1.14 },
    ['haferkleie', 'son d avoine'],
    'Soft fiber-rich bran weighs ~94 g/cup spooned.',
    'Adds moist nutty heft to hearty muffins and breakfast loaves.',
    [
      { slug: 'wheat-bran', name: 'Wheat Bran', ratio: 'Use 60% weight + extra milk', note: 'More absorbent than oat bran.' },
      { slug: 'oat-flour', name: 'Oat Flour', ratio: '1:1 by weight', note: 'Smoother cake crumb.' },
    ]
  ),
  make(
    'wheat-bran',
    'Wheat Bran',
    'grains',
    58,
    'Spoon and level',
    { spooned: 1.0, packed: 1.25 },
    ['raw wheat bran', 'weizenkleie', 'chokar', 'son de ble'],
    'Feather-light flaky wheat bran weighs just 58 g/cup loosely spooned!',
    'Soak in buttermilk before baking classic bran muffins.',
    [
      { slug: 'oat-bran', name: 'Oat Bran', ratio: '1:1 by weight', note: 'Far denser by volume.' },
      { slug: 'rolled-oats', name: 'Quick Oats', ratio: '1:1 by weight', note: 'Less earthy flavor.' },
    ]
  ),
  make(
    'wheat-germ',
    'Wheat Germ',
    'grains',
    115,
    'Level cup',
    { packed: 1.1 },
    ['toasted wheat germ', 'weizenkeime', 'germe de ble'],
    'Averages 115 g/cup level (~7 g/tbsp).',
    'Toasty nutty boost for crisp toppings, cookies, and whole-grain breads.',
    [
      { slug: 'oat-bran', name: 'Oat Bran', ratio: '1:1 by weight', note: 'Milder nutty crunch.' },
      { slug: 'flaxseeds-ground', name: 'Ground Flax Meal', ratio: '1:1 by weight', note: 'Gluten-free nutritional swap.' },
    ]
  ),
  make(
    'rice-krispies',
    'Crisped Rice Cereal',
    'grains',
    28,
    'Loosely filled cup',
    { packed: 1.2 },
    ['rice crispies', 'puffed rice cereal', 'murmura'],
    'Ultra-airy puffed rice weighs only ~28 g/cup!',
    'Always measure treats by weight or avoid compressing puffed cereal in the cup.',
    [
      { slug: 'corn-flakes-crushed', name: 'Whole Cornflakes', ratio: '1:1 by volume', note: 'Bolder crunch.' },
      { slug: 'rolled-oats', name: 'Puffed Quinoa / Amaranth', ratio: '1:1 by volume', note: 'Nutty tiny crunch.' },
    ]
  ),
  make(
    'marshmallows-mini',
    'Mini Marshmallows',
    'sugars',
    50,
    'Loosely filled cup',
    { packed: 1.3 },
    ['miniature marshmallows', 'marshmallows'],
    '1 cup loosely filled mini marshmallows weighs ~50 g (standard 10 oz bag = ~283 g / 5.5 cups).',
    'Weighing ensures Rice Krispie treats stay gooey rather than rock hard.',
    [
      { slug: 'golden-syrup', name: 'Marshmallow Fluff', ratio: '1:1 by weight', note: 'Ready-melted swirl.' },
      { slug: 'white-chocolate-chips', name: 'Large Marshmallows', ratio: '1:1 by weight', note: 'Cut into quarters for faster melt.' },
    ]
  ),
  make(
    'marshmallow-fluff',
    'Marshmallow Creme / Fluff',
    'sugars',
    106,
    'Spooned into cup',
    { packed: 1.15 },
    ['marshmallow creme', 'fluff'],
    'Whipped fluffy marshmallow creme weighs ~106 g/cup.',
    'Makes glossy Swiss-style frostings and silky fudge without cooking sugar syrup.',
    [
      { slug: 'marshmallows-mini', name: 'Melted Mini Marshmallows', ratio: '1:1 by weight', note: 'Melt with 1 tsp butter.' },
      { slug: 'powdered-sugar', name: 'Swiss Meringue', ratio: '1:1 by volume', note: 'Fresh whipped swap.' },
    ]
  ),
  make(
    'cream-of-coconut',
    'Cream of Coconut (Sweetened)',
    'syrups',
    306,
    'Stirred liquid cup',
    { warm: 1.0 },
    ['coco lopez', 'sweetened coconut cream'],
    'Sweetened cocktail/baking coconut cream weighs ~306 g/cup (not unsweetened coconut milk!).',
    'Adds lush tropical sweetness to coconut layer cakes and tres leches.',
    [
      { slug: 'condensed-coconut-milk', name: 'Condensed Coconut Milk', ratio: '1:1 by weight', note: 'Nearly identical sweetness.' },
      { slug: 'coconut-milk', name: 'Coconut Milk + Sugar', ratio: '200g milk + 100g sugar', note: 'Simmer slightly.' },
    ]
  ),
  make(
    'caramel-sauce',
    'Caramel Sauce',
    'syrups',
    320,
    'Liquid measure',
    { warm: 0.98 },
    ['salted caramel', 'butterscotch sauce'],
    'Rich pourable caramel weighs ~320 g/cup (~20 g/tbsp).',
    'Warm briefly before drizzling over cheesecakes, apple pies, or tarts.',
    [
      { slug: 'dulce-de-leche', name: 'Dulce de Leche', ratio: '1:1 by weight', note: 'Thicker milk-caramel flavor.' },
      { slug: 'golden-syrup', name: 'Golden Syrup + Butter', ratio: '1:1 by weight', note: 'Instant light caramel.' },
    ]
  ),
  make(
    'fruit-jam',
    'Fruit Jam / Preserves',
    'syrups',
    320,
    'Spooned into cup',
    { warm: 0.98 },
    ['apricot jam', 'raspberry jam', 'strawberry preserves', 'marmalade', 'confiture'],
    'Dense fruit jam averages 320 g/cup (20 g/tbsp).',
    'Warm apricot jam with 1 tbsp water to brush a bakery-glossy glaze over fruit tarts.',
    [
      { slug: 'honey', name: 'Honey (for glazing)', ratio: '1:1 by weight', note: 'Neutral glossy shine.' },
      { slug: 'maple-syrup', name: 'Pureed Fruit + Sugar', ratio: 'Simmer until thick', note: 'Homemade filling.' },
    ]
  ),
  make(
    'sprinkles',
    'Rainbow Sprinkles (Jimmies)',
    'sugars',
    160,
    'Level cup',
    { packed: 1.08 },
    ['jimmies', 'hundreds and thousands', 'funfetti sprinkles', 'sugar strands'],
    'Classic rod-shaped jimmies weigh ~160 g/cup (10 g/tbsp).',
    'Choose wax-free jimmies for funfetti cake so colors stay crisp instead of bleeding.',
    [
      { slug: 'pearl-sugar', name: 'Pearl / Nonpareil Sugar', ratio: '1:1 as topping', note: 'Crunchy white sparkle.' },
      { slug: 'white-chocolate-chips', name: 'Colored Sugar', ratio: '1:1 as rim', note: 'Finer sparkle.' },
    ]
  ),
  make(
    'toffee-bits',
    'Toffee Bits',
    'chocolate',
    160,
    'Level cup',
    { packed: 1.08 },
    ['heath bits', 'english toffee chips', 'caramel crunch'],
    'Weighs ~160 g/cup level.',
    'Crisp buttery caramel crunch inside cookies, bars, and coffee cakes.',
    [
      { slug: 'butterscotch-chips', name: 'Butterscotch Chips', ratio: '1:1 by weight', note: 'Softer melty bite.' },
      { slug: 'pecans', name: 'Candied Pecans', ratio: '1:1 by weight', note: 'Nutty crunch.' },
    ]
  ),
  make(
    'mini-chocolate-chips',
    'Mini Chocolate Chips',
    'chocolate',
    185,
    'Level cup',
    { packed: 1.06, melted: 1.25 },
    ['mini semi-sweet chips', 'micro chocolate chips'],
    'Smaller chips leave fewer air pockets — ~185 g/cup vs 170 g for regular chips.',
    'Distributes evenly inside muffins, scones, and cannoli filling without sinking.',
    [
      { slug: 'chocolate-chips', name: 'Regular Chocolate Chips (Chopped)', ratio: '1:1 by weight', note: 'Quick knife chop.' },
      { slug: 'dark-chocolate-chips', name: 'Dark Chocolate Shavings', ratio: '1:1 by weight', note: 'Elegant flake melt.' },
    ]
  ),
  make(
    'peanut-flour',
    'Peanut Flour (Defatted)',
    'flours',
    96,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.9, scooped: 1.18 },
    ['pb2', 'powdered peanut butter', 'erdnussmehl'],
    'Lightly defatted peanut powder averages 96 g/cup spooned.',
    'Big roasted peanut aroma with far less oil in smoothies, frostings, and protein cakes.',
    [
      { slug: 'almond-flour', name: 'Almond Flour', ratio: '1:1 by weight', note: 'Higher healthy fat content.' },
      { slug: 'peanut-butter', name: 'Peanut Butter', ratio: 'Reduce recipe fat slightly', note: 'Rich creamier swap.' },
    ]
  ),
  make(
    'black-cocoa-powder',
    'Black Cocoa Powder',
    'chocolate',
    85,
    'Spoon and level',
    { spooned: 1.0, sifted: 0.88, scooped: 1.2 },
    ['ultra dutch cocoa', 'oreo cocoa', 'heavy alkalized cocoa'],
    'Weighs 85 g/cup spooned and ~75 g sifted.',
    'Deep jet-black alkalized cocoa for Oreo-style cookies; blend 50/50 with Dutch cocoa for fudgy flavor.',
    [
      { slug: 'dutch-cocoa-powder', name: 'Dutch-Process Cocoa', ratio: '1:1 by weight', note: 'Richer fat & cocoa note.' },
      { slug: 'cocoa-powder', name: 'Natural Cocoa', ratio: '1:1 by weight', note: 'Brighter red-brown hue.' },
    ]
  ),
  make(
    'potato-flour',
    'Potato Flour',
    'flours',
    160,
    'Spoon and level',
    { spooned: 1.0, scooped: 1.12 },
    ['whole potato flour', 'dehydrated potato'],
    'Much heavier and more absorbent than potato starch (~160 g/cup vs 144 g)!',
    'Use just 1–3 tbsp per loaf to lock plush softness into homemade sandwich bread.',
    [
      { slug: 'potato-starch', name: 'Potato Starch', ratio: 'Not 1:1 in bread', note: 'Less water absorption.' },
      { slug: 'all-purpose-flour', name: 'All-Purpose Flour', ratio: '1:1 (slightly drier crumb)', note: 'Standard wheat swap.' },
    ]
  ),
  make(
    'pistachio-flour',
    'Pistachio Flour / Meal',
    'flours',
    102,
    'Spoon and level',
    { spooned: 1.0, packed: 1.18, sifted: 0.9 },
    ['ground pistachios', 'pistachio meal', 'pistazienmehl'],
    'Finely ground shelled pistachios weigh ~102 g/cup spooned.',
    'Pulse briefly with sugar to prevent turning into pistachio butter.',
    [
      { slug: 'almond-flour', name: 'Almond Flour', ratio: '1:1 by weight', note: 'Neutral pale color.' },
      { slug: 'hazelnut-flour', name: 'Hazelnut Flour', ratio: '1:1 by weight', note: 'Toasted nutty profile.' },
    ]
  ),
  make(
    'blueberries-fresh',
    'Fresh Blueberries',
    'nuts',
    148,
    'Level cup',
    { packed: 1.1 },
    ['blueberries', 'heidelbeeren', 'myrtilles'],
    'Average 148 g per US cup (frozen berries weigh nearly the same, ~155 g/cup).',
    'Toss gently in 1 tsp flour before folding into muffin batter to reduce sinking.',
    [
      { slug: 'dried-cranberries', name: 'Dried Blueberries / Cranberries', ratio: 'Use 75% weight', note: 'Sweeter concentrated burst.' },
      { slug: 'raspberries-fresh', name: 'Fresh Raspberries', ratio: '1:1 by weight', note: 'More tart and fragile.' },
    ]
  ),
  make(
    'raspberries-fresh',
    'Fresh Raspberries',
    'nuts',
    123,
    'Loosely filled cup',
    { packed: 1.2 },
    ['raspberries', 'himbeeren', 'framboises'],
    'Delicate hollow berries weigh ~123 g/cup loosely measured.',
    'Pairs effortlessly with dark chocolate, lemon curd, and almond frangipane.',
    [
      { slug: 'blueberries-fresh', name: 'Fresh Blueberries', ratio: '1:1 by weight', note: 'Holds shape firmer.' },
      { slug: 'strawberries-sliced', name: 'Chopped Strawberries', ratio: '1:1 by weight', note: 'Slightly juicier.' },
    ]
  ),
  make(
    'strawberries-sliced',
    'Strawberries (Sliced)',
    'nuts',
    166,
    'Level cup',
    { chopped: 1.0, whole: 0.87, packed: 1.1 },
    ['fresh strawberries', 'erdbeeren', 'fraises'],
    'Sliced strawberries pack closer (~166 g/cup) than whole berries (~144 g/cup).',
    'Pat dry or macerate lightly before baking into shortcake or tarts.',
    [
      { slug: 'raspberries-fresh', name: 'Raspberries', ratio: '1:1 by weight', note: 'Brighter tart finish.' },
      { slug: 'blueberries-fresh', name: 'Blueberries', ratio: '1:1 by weight', note: 'Less watery in muffins.' },
    ]
  ),
  make(
    'apples-diced',
    'Apples (Peeled & Diced)',
    'nuts',
    125,
    'Level cup',
    { sliced: 0.88, chopped: 1.0, packed: 1.15 },
    ['diced apples', 'baking apples', 'granny smith apples'],
    'Diced baking apples average 125 g/cup; thin slices leave more air at ~110 g/cup.',
    'Firm tart apples like Granny Smith or Honeycrisp keep pie slices intact.',
    [
      { slug: 'applesauce', name: 'Pear (Diced)', ratio: '1:1 by weight', note: 'Softer, floral bake.' },
      { slug: 'dried-apricots', name: 'Dried Apples (Chopped)', ratio: 'Soak before using', note: 'Concentrated apple chew.' },
    ]
  ),
  make(
    'carrots-shredded',
    'Shredded Carrots',
    'nuts',
    110,
    'Loosely packed cup',
    { packed: 1.18, chopped: 1.1 },
    ['grated carrots', 'carrot shreds', 'gajar'],
    'Loosely packed fine shreds weigh ~110 g/cup; firmly packed reach ~130 g/cup.',
    'Always grate fresh rather than using dry pre-shredded bags for moist carrot cake.',
    [
      { slug: 'zucchini-shredded', name: 'Shredded Zucchini', ratio: '1:1 (squeeze dry)', note: 'Neutral earthy moisture.' },
      { slug: 'sweet-potato-puree', name: 'Shredded Sweet Potato', ratio: '1:1 by weight', note: 'Slightly sweeter crumb.' },
    ]
  ),
  make(
    'zucchini-shredded',
    'Shredded Zucchini',
    'nuts',
    124,
    'Loosely packed cup',
    { packed: 1.15 },
    ['grated courgette', 'courgette', 'zucchini'],
    'Un-squeezed shredded zucchini weighs ~124 g/cup.',
    'Lightly blot excess surface moisture in a clean towel for tender loaves.',
    [
      { slug: 'carrots-shredded', name: 'Shredded Carrots', ratio: '1:1 by weight', note: 'Sweeter golden hue.' },
      { slug: 'applesauce', name: 'Applesauce', ratio: 'Use 80% weight', note: 'Moisture swap without green flecks.' },
    ]
  ),
  make(
    'powdered-espresso-sugar',
    'Sanded Sugar / Sparkling Sugar',
    'sugars',
    210,
    'Level cup',
    { scooped: 1.03 },
    ['sparkling sugar', 'decorating sugar', 'crystal sugar'],
    'Coarse clear crystal decorating sugar weighs ~210 g/cup.',
    'Does not melt in high heat — creates bakery-style shiny muffin domes.',
    [
      { slug: 'turbinado-sugar', name: 'Turbinado Sugar', ratio: '1:1 by weight', note: 'Amber golden sparkle.' },
      { slug: 'pearl-sugar', name: 'Pearl Sugar', ratio: '1:1 for larger crunch', note: 'Opaque snowy nibs.' },
    ]
  ),
  make(
    'maple-sugar',
    'Maple Sugar',
    'sugars',
    180,
    'Level cup',
    { packed: 1.08, sifted: 0.92 },
    ['granulated maple sugar', 'ahornzucker'],
    'Dry pure maple sugar averages 180 g/cup.',
    'Intense woody maple sweetness for shortbread, buttercream, and scones.',
    [
      { slug: 'brown-sugar', name: 'Brown Sugar', ratio: '1:1 by weight', note: 'Adds molasses moisture.' },
      { slug: 'coconut-sugar', name: 'Coconut Sugar', ratio: '1:1 by weight', note: 'Warm caramelized note.' },
    ]
  ),
  make(
    'ricotta-salata-parmesan',
    'Parmesan Cheese (Grated)',
    'dairy',
    100,
    'Loosely packed cup',
    { packed: 1.25, sliced: 0.85 },
    ['parmigiano reggiano', 'grated parmesan', 'parmesan'],
    'Finely grated powdery Parmesan weighs ~100 g/cup loose (~125 g packed).',
    'Umami kick for savory scones, focaccia, cheese straws, and biscuits.',
    [
      { slug: 'cheddar-shredded', name: 'Aged Cheddar (Shredded)', ratio: '1:1 by weight', note: 'Meltier savory pocket.' },
      { slug: 'paneer', name: 'Pecorino Romano', ratio: '1:1 by weight', note: 'Sharper salty edge.' },
    ]
  ),
  make(
    'cheddar-shredded',
    'Shredded Cheddar Cheese',
    'dairy',
    113,
    'Loosely packed cup',
    { packed: 1.22 },
    ['grated cheddar', 'sharp cheddar', 'cheddar'],
    'Standard box-grated cheddar averages 113 g (4 oz) per US cup.',
    'Grate from a block to avoid anti-caking starch coating in biscuits and scones.',
    [
      { slug: 'ricotta-salata-parmesan', name: 'Gruyère or Gouda', ratio: '1:1 by weight', note: 'Nutty Swiss melting note.' },
      { slug: 'paneer', name: 'Monterey Jack', ratio: '1:1 by weight', note: 'Milder creamy melt.' },
    ]
  ),
  make(
    'sweet-corn-kernels',
    'Corn Kernels (Fresh/Frozen)',
    'nuts',
    154,
    'Level cup',
    { packed: 1.08 },
    ['sweet corn', 'makai', 'mais'],
    'Fresh or thawed kernels weigh ~154 g/cup.',
    'Folds beautifully into jalapeño cheddar cornbread and savory muffins.',
    [
      { slug: 'cornmeal', name: 'Cornmeal (texture swap)', ratio: 'Use 50g dry', note: 'No juicy pop.' },
      { slug: 'blueberries-fresh', name: 'Diced Bell Pepper', ratio: '1:1 savory swap', note: 'Bright crunch.' },
    ]
  ),
];

let added = 0;
for (const item of additions) {
  if (!existingSlugs.has(item.slug)) {
    existing.push(item);
    existingSlugs.add(item.slug);
    added += 1;
  }
}

// Validate every substitute slug exists if provided
const allSlugs = new Set(existing.map((i) => i.slug));
for (const item of existing) {
  for (const sub of item.substitutes || []) {
    if (sub.slug && !allSlugs.has(sub.slug)) {
      console.warn(`Warning: ${item.slug} substitute slug "${sub.slug}" not found — clearing slug link.`);
      delete sub.slug;
    }
  }
}

fs.writeFileSync(filePath, JSON.stringify(existing, null, 2) + '\n', 'utf8');
console.log(`Expanded ingredients.json: kept ${existing.length - added}, added ${added}, total = ${existing.length}`);
