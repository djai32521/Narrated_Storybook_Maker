# 📖 AI 낭독 동화책 메이커 (Narrated Storybook Maker)

> **Google AI Studio · Gemini API**로 만든 무료 그림 동화책 & 오디오북 생성 웹앱
> 주인공과 주제만 고르면 Gemini가 이야기와 장면을 쓰고, 페이지마다 삽화를 그리고, 다정한 목소리로 **소리 내어 읽어 줍니다**.

**🔗 바로 사용하기:** https://djai32521.github.io/Narrated_Storybook_Maker/
**🧪 샘플 동화로 체험:** https://djai32521.github.io/Narrated_Storybook_Maker/?demo

![AI 낭독 동화책 메이커 화면](docs/cover_ko.png)

## 주요 기능

| 기능 | 설명 |
|---|---|
| ✍️ 동화 생성 | 주인공(여우·토끼·곰·고양이·부엉이·고래·아이)·이름·주제·연령·쪽수·아이디어 → Gemini 구조화 출력으로 제목·본문·교훈·장면 구성 |
| 🎨 장면 일러스트 | Gemini가 쪽마다 정한 장면 구성(시간·장소·주인공·친구·소품)을 SVG 그림책 일러스트로 렌더링 — 이미지 모델 없이도 무료 |
| 🖼️ AI 삽화 (선택) | `gemini-2.5-flash-image` 등 이미지 모델로 쪽마다 삽화 생성, 캐릭터 시트로 그림체 일관성 유지 |
| 🔊 낭독 | 브라우저 음성(무료, 단어 단위 하이라이트) 또는 Gemini TTS(다정한 낭독 톤), 자동 넘김, 속도 조절 |
| 🎧 오디오북 | Gemini TTS로 전 페이지를 녹음해 WAV 한 파일로 저장 |
| 📚 책장 | 만든 책은 브라우저에 저장, HTML 책 내보내기 · 인쇄 |
| 🧪 키 없이 체험 | `?demo`: 샘플 동화 2권 + 브라우저 낭독, 키 없이 만들기는 주제별 템플릿 동화 |
| 🌐 한국어 / English | 기본 한국어, 상단 버튼으로 전환 (`?lang=en`) |

![낭독 중 단어 하이라이트](docs/page_ko_4_read.png)

## 사용 방법

1. [Google AI Studio](https://aistudio.google.com/apikey)에서 **Get API key** → 무료 API 키를 발급합니다.
2. 앱 오른쪽 위 **API 키** 버튼에 키를 저장합니다. (글: `gemini-2.5-flash`, 이미지: `gemini-2.5-flash-image`, TTS: `gemini-2.5-flash-preview-tts` · 목소리 `Kore` — 모두 변경 가능)
3. **새 동화 만들기**에서 주인공·주제·연령을 고르고 **동화 만들기**를 누릅니다.
4. **읽어 주기**를 누르면 단어를 따라가며 낭독하고, 자동으로 다음 쪽으로 넘어갑니다. (스페이스바: 재생/정지, ←/→: 쪽 넘기기)
5. **오디오북 WAV**, **HTML 책 저장**, **인쇄**로 간직하세요.

## 핵심 코드 — 이야기 + 장면 구성을 한 번에 (Structured Output)

```js
const SCENE = {
  type: "OBJECT",
  properties: {
    time:   { type: "STRING", enum: ["dawn", "day", "dusk", "night"] },
    place:  { type: "STRING", enum: ["meadow", "sea", "forest", "snow", "town", "mountain"] },
    hero:   { type: "STRING", enum: ["fox", "bunny", "bear", "cat", "owl", "whale", "child"] },
    friend: { type: "STRING", enum: ["fox", "bunny", "bear", "cat", "owl", "whale", "child", "none"] },
    props:  { type: "ARRAY", items: { type: "STRING", enum: ["moon", "stars", "cloud", "rainbow", "lighthouse", "boat", "lantern", "..."] } }
  }
};
const BOOK_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" }, moral: { type: "STRING" },
    characterSheet: { type: "STRING" },          // 이미지 모델용 캐릭터 설명(그림체 일관성)
    cover: SCENE,
    pages: { type: "ARRAY", items: { type: "OBJECT", properties: { text: { type: "STRING" }, scene: SCENE, imagePrompt: { type: "STRING" } } } }
  }
};
```

## 핵심 코드 — Gemini TTS (PCM → WAV)

```js
const parts = await call("gemini-2.5-flash-preview-tts", {
  contents: [{ parts: [{ text: "잠자리에서 아이에게 읽어 주듯 다정하고 천천히 읽어 주세요: " + text }] }],
  generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } } }
});
const pcm = Uint8Array.from(atob(parts[0].inlineData.data), c => c.charCodeAt(0)); // 24kHz 16-bit mono
new Audio(URL.createObjectURL(wav(pcm))).play();   // 44바이트 WAV 헤더를 붙여 재생
```

## 로컬 실행

빌드 과정도 외부 라이브러리도 없는 순수 HTML/CSS/JS 앱입니다.

```bash
git clone https://github.com/djai32521/Narrated_Storybook_Maker.git
cd Narrated_Storybook_Maker
npx serve .        # 또는 python -m http.server 8080
```

## 파일 구조

```
index.html   화면 구조 + SEO 메타태그 + JSON-LD
app.js       Gemini 호출(글·이미지·TTS), 책 뷰어, 낭독·하이라이트, 오디오북·HTML 내보내기
art.js       장면 구성(JSON) → SVG 그림책 일러스트
stories.js   샘플 동화 2권(한/영) + 키 없이 쓰는 템플릿 동화
i18n.js      한국어/영어 문구
styles.css   스타일 (반응형, 인쇄용)
```

## 시리즈: Google AI Studio 앱 17선

1. AI 영수증 분석기 — https://github.com/djai32521/Expense_Receipts_Analytics
2. AI 재무 리포트 탐색기 — https://github.com/djai32521/Finance_Report_Explorer
3. **AI 낭독 동화책 메이커** ← 지금 보는 앱
4. CSV와 대화하기 — 공개 예정
5. ~ 17. 계속 공개 예정

## 라이선스

MIT

---

### English

**AI Narrated Storybook Maker** — a serverless web app built with Google AI Studio (Gemini API). Pick a hero and a theme: Gemini writes the story and a scene plan for every page (structured output), pages are illustrated as SVG picture-book art from that plan (or optionally by a Gemini image model), and the book reads itself aloud with browser speech (word highlighting) or Gemini TTS, which can also be exported as a single WAV audiobook. Try it without a key at `?demo`. Korean by default, English via the top-right toggle. Your API key and books never leave your browser except for calls to the Gemini API.
