/* 샘플 동화(사전 작성) + API 키 없이 쓰는 템플릿 동화 */
window.STORIES = (() => {
  const S = (time, place, hero, props = [], friend) => ({ time, place, hero, props, friend });
  const demo = {
    ko: [
      {
        id: "demo-lumi", demo: true, lang: "ko", hero: "fox", title: "달빛 등대의 작은 여우", moral: "작은 용기도 누군가에게는 큰 빛이 될 수 있어요.",
        cover: S("night", "sea", "fox", ["lighthouse", "moon"]),
        pages: [
          { text: "바닷가 언덕 위, 불이 꺼진 낡은 등대 옆에 작은 여우 루미가 살았어요. 루미는 철썩이는 밤바다가 조금 무서웠어요.", scene: S("night", "meadow", "fox", ["lighthouse", "moon"]) },
          { text: "어느 밤, 안개 속에서 작은 배 한 척이 길을 잃고 빙글빙글 헤매고 있었어요. \"등대에 불이 켜지면 좋을 텐데…\"", scene: S("night", "sea", "fox", ["boat", "lighthouse"]) },
          { text: "루미는 마을로 달려가 부엉이 할머니에게 물었어요. \"등대에 불을 켜려면 어떻게 해야 해요?\" \"용기 한 줌과 반딧불이 등불이면 충분하단다.\"", scene: S("night", "town", "fox", ["house"], "owl") },
          { text: "숲속 반딧불이들이 루미의 등불 안으로 하나, 둘, 셋 날아들었어요. 등불이 따뜻하게 반짝반짝 빛났어요.", scene: S("night", "forest", "fox", ["lantern", "stars"]) },
          { text: "루미는 떨리는 다리로 등대 꼭대기까지 한 계단, 한 계단 올라갔어요. 그리고 등불을 하늘 높이 들어 올렸어요!", scene: S("night", "meadow", "fox", ["lighthouse", "lantern"]) },
          { text: "빛을 따라 배는 무사히 항구로 돌아왔어요. 그날부터 루미는 밤바다가 무섭지 않았답니다. 작은 용기가 누군가의 길이 되었으니까요.", scene: S("dawn", "sea", "fox", ["boat", "rainbow", "lighthouse"]) },
        ],
      },
      {
        id: "demo-bori", demo: true, lang: "ko", hero: "bear", title: "구름을 모으는 곰 보리", moral: "나누면 마음은 더 커져요.",
        cover: S("day", "meadow", "bear", ["cloud", "flowers"]),
        pages: [
          { text: "햇살 마을의 곰 보리는 폭신폭신한 구름을 모으는 게 제일 좋았어요. 몽실몽실, 구름은 솜사탕 같았지요.", scene: S("day", "meadow", "bear", ["cloud", "tree"]) },
          { text: "보리는 산꼭대기에서 구름을 잔뜩 모아 세상에서 제일 커다란 구름 베개를 만들었어요.", scene: S("day", "mountain", "bear", ["cloud"]) },
          { text: "그런데 그해 여름, 비가 한 방울도 오지 않았어요. 토끼 콩이네 꽃밭이 고개를 푹 숙였어요.", scene: S("day", "meadow", "bear", ["sun", "flowers"], "bunny") },
          { text: "보리는 아끼던 구름을 꼭 껴안았다가, 하나씩 하늘로 놓아주었어요. 톡, 톡, 토독. 단비가 내렸어요.", scene: S("day", "meadow", "bear", ["cloud", "rain"], "bunny") },
          { text: "꽃밭에는 다시 꽃이 피고, 하늘엔 무지개가 떴어요. 보리는 구름보다 더 폭신한 마음을 얻었답니다.", scene: S("dusk", "meadow", "bear", ["rainbow", "flowers"], "bunny") },
        ],
      },
    ],
    en: [
      {
        id: "demo-lumi", demo: true, lang: "en", hero: "fox", title: "The Little Fox and the Moonlight Lighthouse", moral: "Even a little courage can be a great light for someone else.",
        cover: S("night", "sea", "fox", ["lighthouse", "moon"]),
        pages: [
          { text: "On a hill by the sea, next to an old lighthouse whose lamp had gone dark, lived a little fox named Lumi. Lumi was a tiny bit afraid of the splashing night sea.", scene: S("night", "meadow", "fox", ["lighthouse", "moon"]) },
          { text: "One night, a small boat was lost in the fog, turning round and round. \"If only the lighthouse were lit…\"", scene: S("night", "sea", "fox", ["boat", "lighthouse"]) },
          { text: "Lumi ran to the village and asked Grandma Owl, \"How do I light the lighthouse?\" \"A handful of courage and a lantern of fireflies is all you need.\"", scene: S("night", "town", "fox", ["house"], "owl") },
          { text: "One, two, three — the fireflies of the forest flew into Lumi's lantern. It glowed warm and twinkly.", scene: S("night", "forest", "fox", ["lantern", "stars"]) },
          { text: "On wobbly legs, Lumi climbed to the top of the lighthouse, one step at a time. Then Lumi lifted the lantern high into the sky!", scene: S("night", "meadow", "fox", ["lighthouse", "lantern"]) },
          { text: "Following the light, the boat sailed safely home. From that day on, Lumi was never afraid of the night sea, because a little courage had become someone's way home.", scene: S("dawn", "sea", "fox", ["boat", "rainbow", "lighthouse"]) },
        ],
      },
      {
        id: "demo-bori", demo: true, lang: "en", hero: "bear", title: "Bori, the Bear Who Collected Clouds", moral: "When you share, your heart grows bigger.",
        cover: S("day", "meadow", "bear", ["cloud", "flowers"]),
        pages: [
          { text: "In Sunshine Village, Bori the bear loved collecting fluffy clouds more than anything. Puffy and soft, they were just like cotton candy.", scene: S("day", "meadow", "bear", ["cloud", "tree"]) },
          { text: "From the mountaintop, Bori gathered heaps of clouds and made the biggest cloud pillow in the whole world.", scene: S("day", "mountain", "bear", ["cloud"]) },
          { text: "But that summer, not a single drop of rain fell. Bunny Kong's flower garden drooped its little heads.", scene: S("day", "meadow", "bear", ["sun", "flowers"], "bunny") },
          { text: "Bori hugged the precious clouds tight, then let them go into the sky, one by one. Pit, pat, pitter-pat. Sweet rain began to fall.", scene: S("day", "meadow", "bear", ["cloud", "rain"], "bunny") },
          { text: "The flowers bloomed again, and a rainbow rose in the sky. Bori had found something even softer than clouds: a sharing heart.", scene: S("dusk", "meadow", "bear", ["rainbow", "flowers"], "bunny") },
        ],
      },
    ],
  };

  // 템플릿: {key:받침있을때/없을때} 형태로 조사를 붙입니다.
  const T = {
    courage: {
      place: { ko: "깊은 숲속", en: "deep in the woods" }, placeKind: "forest",
      ko: ["{place}에 {name:이라는/라는} 작은 {animal:이/가} 살았어요. {name:은/는} 깜깜한 밤이 조금 무서웠어요.",
        "어느 날 밤, 아기 {friend:이/가} 울먹이며 찾아왔어요. \"길을 잃었어. 우리 집은 저 너머인데 너무 깜깜해.\"",
        "{name:은/는} 숨을 크게 들이쉬었어요. \"내가 등불을 들고 같이 가 줄게!\" 반짝, 등불이 켜졌어요.",
        "부스럭, 휘이잉. 낯선 소리가 들릴 때마다 둘은 손을 꼭 잡고 노래를 불렀어요.",
        "마침내 저 멀리 {friend}네 집 불빛이 보였어요. \"고마워, {name:아/야}!\" {name:은/는} 이제 밤이 하나도 무섭지 않았답니다."],
      en: ["{place} lived a little {animal} named {name}. {name} was a tiny bit afraid of the dark night.",
        "One night, a baby {friend} came by, sniffling. \"I'm lost. My home is over there, but it's so dark.\"",
        "{name} took a deep breath. \"I'll carry a lantern and walk with you!\" Twinkle — the lantern lit up.",
        "Rustle, whoosh. Whenever a strange sound came, the two held hands tight and sang a song.",
        "At last they saw the lights of the {friend}'s home. \"Thank you, {name}!\" And from then on, {name} wasn't afraid of the night at all."],
      scenes: [["dusk", ["pine", "moon"]], ["night", ["pine"], 1], ["night", ["lantern"], 1], ["night", ["lantern", "stars"], 1], ["dawn", ["house"], 1]],
      moral: { ko: "무서워도 한 걸음 내딛는 마음, 그게 바로 용기예요.", en: "Taking one step even when you're scared — that's courage." },
      title: { ko: "{name}의 반짝 등불", en: "{name}'s Little Lantern" },
    },
    friendship: {
      place: { ko: "바람 언덕", en: "On Windy Hill" }, placeKind: "meadow",
      ko: ["{place}의 {animal} {name:은/는} 언제나 혼자 연을 날렸어요. 휘리릭, 연은 높이 날았지만 조금 심심했어요.",
        "어느 날 바람이 세게 불어 연이 커다란 나무에 걸리고 말았어요. \"어떡하지?\"",
        "그때 {friend:이/가} 다가와 말했어요. \"내 어깨를 밟고 올라가 봐!\" 영차, 영차!",
        "둘은 힘을 모아 연을 되찾았어요. 이번엔 연 두 개를 나란히 하늘에 띄웠지요.",
        "해가 질 때까지 둘은 깔깔 웃었어요. {name:은/는} 혼자보다 함께가 훨씬 신난다는 걸 알게 되었어요."],
      en: ["{place}, {name} the {animal} always flew a kite alone. Whoosh! The kite flew high, but it was a little lonely.",
        "One day a strong wind blew, and the kite got stuck in a big tree. \"Oh no, what do I do?\"",
        "Just then a {friend} came over and said, \"Climb up on my shoulders!\" Heave-ho, heave-ho!",
        "Together they got the kite back. This time, they flew two kites side by side.",
        "They giggled until the sun went down. {name} learned that together is so much more fun than alone."],
      scenes: [["day", ["kite", "cloud"]], ["day", ["tree", "kite"]], ["day", ["tree"], 1], ["day", ["kite", "cloud"], 1], ["dusk", ["rainbow"], 1]],
      moral: { ko: "친구와 함께하면 즐거움은 두 배가 돼요.", en: "With a friend, joy is doubled." },
      title: { ko: "{name:과/와} 두 개의 연", en: "{name} and the Two Kites" },
    },
    sharing: {
      place: { ko: "눈꽃 마을", en: "In Snowflake Village" }, placeKind: "snow",
      ko: ["{place}에 사는 {animal} {name:은/는} 가을 내내 달콤한 사과를 잔뜩 모았어요.",
        "겨울이 오자 {name:은/는} 사과를 바구니에 담아 꼭꼭 숨겨 두었어요. \"이건 다 내 거야!\"",
        "눈이 펑펑 내리던 날, 배고픈 {friend:이/가} 문을 두드렸어요. \"먹을 게 하나도 없어….\"",
        "{name:은/는} 잠시 망설이다가 가장 크고 빨간 사과를 내밀었어요. \"우리 같이 먹자!\"",
        "그날 밤 둘은 따뜻한 난롯가에서 이야기꽃을 피웠어요. 나눈 사과는 하나였지만, 마음은 두 배로 따뜻했답니다."],
      en: ["{place}, {name} the {animal} spent all autumn gathering sweet apples.",
        "When winter came, {name} hid the apples away in a basket. \"These are all mine!\"",
        "On a snowy day, a hungry {friend} knocked at the door. \"I don't have anything to eat…\"",
        "{name} hesitated for a moment, then held out the biggest, reddest apple. \"Let's eat together!\"",
        "That night the two chatted by the warm fireplace. They shared just one apple, but their hearts felt twice as warm."],
      scenes: [["day", ["tree"]], ["dusk", ["house"]], ["day", ["house", "snowflakes"], 1], ["day", ["house", "snowflakes"], 1], ["night", ["house", "stars"], 1]],
      moral: { ko: "나누면 줄어드는 게 아니라 커져요.", en: "Sharing doesn't make things smaller — it makes them bigger." },
      title: { ko: "{name}의 빨간 사과", en: "{name}'s Red Apple" },
    },
  };
  const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xac00 && c <= 0xd7a3 ? ((c - 0xac00) % 28 ? a : b) : b; };
  function fill(s, v) {
    return s.replace(/\{(\w+)(?::([^/}]*)\/([^}]*))?\}/g, (_, k, a, b) => (v[k] ?? "") + (a != null ? josa(v[k], a, b) : ""));
  }
  function template({ lang, name, hero, theme, animals }) {
    const t = T[theme] || T.courage; const friend = hero === "bunny" ? "bear" : "bunny";
    const v = { name, animal: animals[hero], friend: animals[friend], place: t.place[lang] };
    const title = fill(t.title[lang], v);
    return {
      id: "tpl-" + Date.now(), lang, hero, title, moral: t.moral[lang], template: true,
      cover: S(t.scenes[0][0], t.placeKind, hero, t.scenes[0][1]),
      pages: t[lang].map((s, i) => ({ text: fill(s, v), scene: S(t.scenes[i][0], t.placeKind, hero, t.scenes[i][1], t.scenes[i][2] ? friend : undefined) })),
    };
  }
  return { demo, template, josa };
})();
