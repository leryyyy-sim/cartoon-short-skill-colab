# Writes PROMPTS.md: one character sheet, 8 images, 14 clips.
K="Kairat, the adult man from the reference image: about 40 years old, tanned weathered face, messy dark hair, light stubble, one big gold hoop earring, colourful patchwork scarf, crookedly buttoned caramel corduroy jacket, mustard shirt, olive trousers with one leg rolled up, big round eyes looking in different directions, wide crooked toothy grin"
ST="Stylized 3D cartoon storybook world, big rounded head, soft rounded shapes, bold dark outline on the character, painterly textures, warm cinematic light, vertical 9:16, full bleed, empty calm area at the top, no text, no letters, no watermark"
KS="Keep his face, hair, scarf, earring and clothes exactly as in the image. One continuous smooth camera move, no cuts, no morphing, no extra fingers, no new characters, no text."
MINI="a palm-sized miniature volcano that smokes and glows"
SC=[
("Костёр",5.0,"Огонь показывает то, что было.","Ночь, костёр в степи. Кайрат курит самокрутку, беззвучно бормочет, вдруг смеётся, замирает и засыпает.",
 f"{K}, sitting cross-legged by a small campfire in the steppe at night, holding a thin hand-rolled cigarette, a curl of smoke, eyes looking in slightly different directions, odd misplaced smile, shoulders hunched at an angle. Orange firelight on his face, deep blue starry sky, distant hills.",
 ["Slow push-in. He mutters to himself, twitches his head sharply, bursts into a short sudden laugh, freezes, stares into nothing, then his eyelids drop and his head sinks to his chest. The fire flickers, sparks rise."]),
("Гора просыпается",12.2,"Семьдесят четыре тысячи лет назад … супервулкан Тоба.","Кайрат стоит на холме над джунглями с крошечным вулканом в ладонях. Вдали просыпается настоящий.",
 f"{K}, standing on a grassy hill above a tropical jungle, full body, cradling {MINI} in both hands, looking up amazed. Behind him across the valley a gigantic wide volcano glows orange at the crater and sends a tall ash column into a golden sunset sky.",
 ["Slow push-in. The tiny volcano in his hands puffs smoke at the same rhythm as the huge one behind him. He looks from one to the other with jerky head movements and grins at the wrong moment.",
  "The huge volcano erupts, a wide column of ash and fire rises slowly, warm light sweeps over the valley. He stops grinning and his eyes grow wide, scarf blown back by the wind."]),
("Небо темнеет",9.1,"Это было крупнейшее извержение … Небо потемнело.","Стена пепла закрывает небо. Кайрат ловит хлопья и о чём-то спорит с ними.",
 f"{K}, medium shot, one arm raised at an awkward angle catching falling grey ash flakes on his palm, {MINI} tucked under the other arm. An immense rolling wall of dark ash covers half of the sky, warm golden light on the left, dusk on the right.",
 ["Slow sideways drift. Ash rolls across the sky, flakes float down, he whispers to a flake on his palm, then suddenly shouts silently at the sky.",
  "The light fades smoothly from gold to grey dusk, the sun becomes a dim disc behind ash. He slowly lowers his arm and hunches, only the tiny volcano still glows."]),
("Вулканическая зима",11.7,"Солнце померкло … вместе с ними — и люди.","Серая холодная равнина. Вдали уходят звери и люди. Кайрат греет руки о маленький вулкан.",
 f"{K}, standing on the right in a cold grey ash-covered savanna with bare trees and withered grass, wrapped tightly in his patchwork scarf, warming his hands over {MINI}. Pale dim sun behind haze. Far away a line of elephants and deer walks off, followed by a small group of prehistoric people in hide clothing. Muted cool colours, warm glow on his face.",
 ["Very slow pull-back. Ash drifts like snow, his breath makes small clouds, he shivers in sharp little jerks and looks over his shoulder at something that is not there.",
  "The distant animals and people walk slowly away into the haze. He raises one hand to wave, holds it too long, then lets it fall."]),
("Горстка выживших",12.0,"По одной из версий … горстки выживших.","Ночь и один костёр на всю равнину. Кайрат тихо сидит рядом с последней семьёй.",
 f"{K}, sitting quietly beside a small family of prehistoric people, five adults and children with dark skin and dark hair in simple hide clothing, dignified friendly faces, around one campfire at the mouth of a rock shelter. A vast dark empty plain around them, deep blue night sky full of stars. {MINI.capitalize()} stands on the ground beside him.",
 ["Slow push-in. Firelight flickers on the faces. He starts counting the people on his fingers, loses count, and starts again, moving his lips.",
  "The camera rises slowly, sparks from the fire float up and join the stars, the fire becomes the only light on the huge dark plain."]),
("Загадка под пеплом",12.4,"Но здесь есть загадка … передавать знания.","Раскоп: орудия лежат и под светлой полосой пепла, и над ней. Кайрат находит их и замирает.",
 f"{K}, kneeling in an archaeological trench, face very close to the wall, holding a small brush. The trench wall shows three clear layers: brown soil at the bottom, one thick pale grey-white band of volcanic ash in the middle, reddish soil on top. Simple stone blades are embedded both below and above the ash band. Warm sunlight, dust in the air.",
 ["Slow push-in. He brushes dust from a stone blade below the pale band with quick jerky strokes, freezes, then taps it with a finger and laughs silently.",
  "The camera glides slowly upward along the wall across the pale ash band to the stone blades above it. His finger follows the same path and his eyes widen."]),
("Проверка",8.4,"Так что же это было … что это говорит о нас?","Рассвет над озером Тоба. Вокруг снова зелень, маленький вулкан в руках гаснет.",
 f"{K}, standing on a green cliff above the vast calm Lake Toba with a large green island in the middle, golden sunrise, full body, holding {MINI} in one hand and a small stone hand axe in the other, looking into the distance. New sprouts and small flowers at his feet.",
 ["Slow push-in. Sun rays spread over the lake, grass moves in the breeze. He tilts his head sharply, as if answering a question nobody asked, and nods.",
  "The tiny volcano in his hand goes out with a last curl of smoke and a green sprout grows from its crater. He looks at it calmly, then slowly turns to the camera."]),
("Проснулся",4.8,"И всё это было правдой.","То же место, рассвет, костёр догорел. Кайрат просыпается и говорит прямо нам. На шарфе лежит пепел.",
 f"{K}, close medium shot, sitting at the same campfire place in the steppe at early dawn, the fire burnt down to glowing embers, a little grey ash on his scarf and hair, looking straight into the camera with intense wide eyes, wild but clear and fully aware.",
 ["He jolts awake, eyes snap open, looks straight into the camera, slowly calms down and says one short sentence, then a small knowing smile. Very slow push-in, thin smoke from the embers."]),
]
o=["# Кайрат и Тоба: сцены и промпты","","Голос: второй дубль записи, 75,7 с. Титул в начале: «ПОЧТИ КОНЕЦ СВЕТА». Субтитры по словам вашего текста.","",
"## 0. Лист персонажа (одна картинка, образец для всех остальных)","","```text",
"Character sheet of "+K.replace(" from the reference image","")+". Full body front view and three-quarter view plus three face expressions: sudden laugh, empty stare, sleeping. Same drawing style as the reference image but a different, adult person. Plain light background. "+ST.replace(", vertical 9:16, full bleed, empty calm area at the top","")+".","```","",
"Образец стиля: `refs/traveller_ref.png`.",""]
c=0
for i,(n,d,t,v,im,ks) in enumerate(SC,1):
  o+=[f"## {i}. {n} (≈{d} с)","",f"**Озвучка:** {t}","",f"**Видим:** {v}","","**Картинка, Nano Banana, 9:16**","","```text",im+" "+ST+".","```",""]
  for j,k in enumerate(ks):
    c+=1; s=f"{i:02d}"+("ab"[j] if len(ks)>1 else "")
    o+=[f"**Клип {s}, Kling, 5 с, "+("из этой картинки" if j==0 else "из последнего кадра предыдущего клипа")+"**","","```text",k+" "+KS,"```",""]
open('PROMPTS.md','w').write("\n".join(o)); print(len(SC),'scenes',c,'clips')
