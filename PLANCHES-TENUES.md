# Planches Gemini : nouvelles tenues des mochis (2026-12-10)

Une planche = une tenue sur les **6 stades** du mochi (bébé → légende), dans une grille de 3 colonnes × 2 lignes, sur fond blanc.
Avant chaque prompt, **joins l'image de référence** (`ref-garcon.png` pour Rodrigo, `ref-fille.png` pour Emilie, envoyées par Claude) : Gemini garde ainsi exactement le même monstre.

Droits : on s'INSPIRE d'un style (pirate, arts martiaux, K-pop…), mais chaque tenue est un dessin ORIGINAL. Pas de logo, pas de nom, pas de signe distinctif d'un personnage existant (pas de chapeau de paille avec ruban rouge, pas de cicatrice, pas de symbole de série). C'est ce qui garde l'appli « libre » : le fait que Gemini dessine ne suffit pas.

## Bloc STYLE (à coller au début de chaque prompt)

> Use the attached reference sheet: it shows the SAME cute chibi monster at 6 growth stages (left to right: stage 1 to 6). Redraw this exact monster, same colors, horns, face, proportions and pose for each stage, now wearing the outfit described below. Layout: a clean grid of 3 columns × 2 rows, stage 1 top-left to stage 6 bottom-right, each monster centered in its cell with generous margin, full body visible, pure white background, no text, no numbers, no frames. Style: soft modern kids' illustration, rounded shapes, thick soft outlines tinted (not black), gentle cel shading and light watercolor texture, bright but harmonious colors. The outfit must be OBVIOUS at every stage, even the smallest: big readable shapes and colors, it changes the silhouette. From stage 1 to 6 the outfit grows richer (stage 1 = simple and cute, stage 6 = epic, with a light aura). Original design only: no logo, no text, no existing character, no brand.

## Rodrigo (monstre bleu, `ref-garcon.png`)

**T01 · Pirate des mers** (`pirate`)
> Outfit: a cheerful young pirate. Wide brown tricorn hat with a small white skull-free emblem (a little anchor), striped blue and white sailor shirt, red sash belt, short wooden toy sword, rolled treasure map tucked in the belt. Stage 5-6: long navy captain coat with gold buttons, a tiny parrot made of paper on the shoulder, wind in the coat.

**T02 · Footballeur** (`foot`)
> Outfit: a football (soccer) player. Bright red jersey with green collar and a big number 7 on the front (no logo, no team name), green shorts, striped socks, little football boots, a black and white ball at the feet. Stage 5-6: captain armband, the ball glowing with speed lines, a small golden trophy cup next to him at stage 6.

**T03 · Maître des arts martiaux** (`martial`)
> Outfit: a martial arts fighter from a 90s action cartoon mood. Orange training gi with a blue belt and blue wristbands, blue undershirt, simple cloth shoes, fists up in a fighting pose, a few dust lines. Stage 5-6: spiky energy aura in warm yellow around him, a glowing energy ball between the hands at stage 6. Original costume, no symbol or kanji on the gi.

**T04 · Épéiste aux trois sabres** (`ronin`)
> Outfit: a wandering swordsman. Dark green haori jacket over a white kimono top, dark pants, a green cloth bandana tied on the arm, THREE short wooden practice swords at the belt with white, red and black handles. Stage 5-6: holds one sword in each hand and one in the mouth in a funny determined pose, wind swirls and green leaves around him. No scar, no earrings.

**T05 · Astronaute** (`astro`)
> Outfit: a cute astronaut. White rounded space suit with orange details, a bubble helmet with a light reflection (horns poke through two little holes), small backpack with tubes, moon boots. Stage 5-6: floating with tiny stars and a little planet with rings, jetpack flames at stage 6.

**T06 · Apprenti super-héros** (`heros`)
> Outfit: a young superhero from a hero school. Green and black bodysuit with white stripes, red sneakers, white gloves, a short cape, a small eye mask. Stage 5-6: green lightning crackling around the arms and legs, heroic pose with one fist forward. Original suit, no emblem, no letters.

## Emilie (monstre rose, `ref-fille.png`)

**T07 · Idole K-pop à longue tresse** (`kpop`)
> Outfit: a K-pop stage idol. Sparkly purple and black stage outfit with a short jacket, pleated skirt, white boots, a headset microphone, and a VERY long thick braid of lilac hair going down to the feet (added on the monster), with small stars clipped in the braid. Stage 5-6: stage lights, a glowing purple light stick, small hearts and music notes. Original outfit, no band logo.

**T08 · Super-héroïne à pois** (`pois`)
> Outfit: a cute superheroine. Bright pink bodysuit with big white polka dots (not red with black dots), a white eye mask, a short light-blue cape, a yo-yo shaped like a flower. Stage 5-6: flying pose with sparkles and a trail of little flowers. Original costume, no emblem.

**T09 · Astronaute** (`astro`)
> Same astronaut idea for the pink monster: white rounded space suit with pink and lilac details, bubble helmet (horns and bow visible through the helmet), small backpack, moon boots. Stage 5-6: floating among stars and a pink planet with rings.

## Pyjamas (les deux mochis)

Pour les pyjamas, fais **2 planches** par pyjama : une avec `ref-garcon.png`, une avec `ref-fille.png`. Ajoute au bloc STYLE : « The monster wears a soft fleece onesie pyjama with a hood; the hood has the animal ears and face, the monster's own face stays visible. Cozy, sleepy, cute. »

**T10 · Pyjama chien bleu** (`pchien`)
> Onesie: a fluffy blue and tan puppy, floppy ears on the hood, a little tail, paw-print feet. Stage 5-6: holding a small pillow and a bone-shaped plush.

**T11 · Pyjama petit alien** (`palien`)
> Onesie: a soft turquoise little alien creature, two round antennae on the hood, three tiny stars on the belly, star-shaped buttons. Stage 5-6: a little UFO plush and glowing stars around.

**T12 · Pyjama éclair jaune** (`peclair`)
> Onesie: a bright yellow fleece pyjama with an orange lightning-bolt pattern on the back, round soft ears on the hood, pink cheeks embroidered on the hood. Stage 5-6: tiny harmless sparks around, a fluffy thunder-cloud plush.

## Après Gemini
Envoie les planches à Claude dans le chat (une par une ou toutes ensemble) : il découpe, nomme `evo-{b|p}{1..6}-{id}.webp`, enlève « Bientôt » dans `TENUES` et met en ligne.
