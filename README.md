<img src="docs/readme/banner.jpg" width="100%" alt="ai-vtuber — 무과실 방송, 던전을 배워 가는 AI 버튜버. 1인 개인 프로젝트, 2026.12, AI 코딩 도구(Claude)로 구현한 웹 게임. 백지에서 시작(미리 가르친 뇌를 쓰지 않음), 첫 성공 6 ~ 14번째(가운데 값, 잰 던전 6곳 중 1곳은 거의 못 깸), 던전 8개와 날마다 새 던전 1개">

<div align="center">

![JavaScript](https://img.shields.io/badge/JavaScript-화면과_연출-F7DF1E?logo=javascript&logoColor=black) ![C](https://img.shields.io/badge/C-던전_규칙과_신경망-A8B9CC?logo=c&logoColor=black) ![WebAssembly](https://img.shields.io/badge/WebAssembly-브라우저_안_학습-654FF0?logo=webassembly&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-r160-000000?logo=threedotjs&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-내장_테스트-339933?logo=nodedotjs&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-배포-222222?logo=github&logoColor=white)

**바로 해 보기 → [moriochoradio.github.io/ai-vtuber](https://moriochoradio.github.io/ai-vtuber/)**

**한국어** | [English](README.en.md)

</div>

> [!IMPORTANT]
> AI 코딩 도구(Claude)로 만든 1인 개인 프로젝트입니다. 내가 한 일과 AI가 한 일은 [아래](#ai와-나눈-일)에 나눠 적었습니다. 실제로 송출되는 방송이 아니고, 채팅의 다른 시청자와 포인트는 모두 지어낸 것입니다.

## 한눈에 보기

<table>
<tr><th width="110" align="left">기획 의도</th><td>AI가 게임을 처음부터 배우는 과정을, 미소녀 캐릭터가 진행하는 방송으로 지켜보게 하자</td></tr>
<tr><th align="left">기간 · 인원</th><td>2026.12.30 ~ 31 · 1인 (정리 전까지 커밋 16개)</td></tr>
<tr><th align="left">기술</th><td>JavaScript · C를 WebAssembly로 바꾼 던전 규칙과 신경망 · three.js r160 · Web Worker · GitHub Pages. 서버와 바깥 AI 서비스 없음</td></tr>
<tr><th align="left">내 역할</th><td><b>미소녀 캐릭터 AI 게임이라는 주제를 정함, AI가 낸 후보 가운데 고름, 캐릭터 시안을 고르고 색을 낮추게 함, 공개 저장소 만들기와 GitHub Pages 배포</b></td></tr>
<tr><th align="left">주요 결과</th><td>무작위 숫자로 채운 신경망이 브라우저 안에서 배워 던전 여섯 곳 가운데 <b>다섯 곳은 가운데 값 6 ~ 14번째 시도</b>에 처음 깸. 나머지 한 곳은 30번 안에 대부분 실패<br>표정과 말은 무작위가 아니라 실제 플레이에서 일어난 사건에 맞춰 고름<br>설치 없이 도는 시험 <b>8개 통과</b> (2026-12-31 실행)</td></tr>
</table>

<p align="center">
<a href="#1-왜-만들었나">왜 만들었나</a> ·
<a href="#2-무엇을-하나">무엇을 하나</a> ·
<a href="#3-어떻게-만들었나">어떻게 만들었나</a> ·
<a href="#4-결과와-한계">결과와 한계</a> ·
<a href="#5-리뷰">리뷰</a> ·
<a href="#코드와-실행">코드와 실행</a>
</p>

## 1. 왜 만들었나

AI가 배우는 과정은 숫자와 그래프로 보면 지루하기 쉽습니다. 그래서 배우는 AI에게 얼굴과 성격을 주고, 죽고 억울해하고 다시 들어가는 모습을 방송처럼 보게 만들었습니다. 주인공 백대영은 전직 손해사정사라, 무슨 일이 나도 본인 과실은 0퍼센트라고 우깁니다.

| 문제 | 지금은 | 이 프로젝트는 |
|---|---|---|
| **지루한&nbsp;학습** | AI가 배우는 모습은 점수 그래프로만 보임 | 표정, 말, 사고 경위서로 지금 무엇을 배웠고 왜 졌는지 보여 줌 |
| **짜인&nbsp;반응** | 캐릭터의 반응이 플레이와 따로 놀기 쉬움 | 찔림, 들킴, 굶주림 같은 실제 사건과 신경망이 매긴 예감에 맞춰 반응을 고름 |
| **구경만&nbsp;하기** | 보는 사람이 끼어들 틈이 없음 | 바닥을 눌러 훈수를 두고, 가짜 포인트로 장난을 침. 훈수가 맞고 틀린 만큼 믿음이 달라짐 |

## 2. 무엇을 하나

닉네임과 오늘의 사건을 고르고 방송을 켭니다. 백대영이 죽고, 머릿속으로 연습하고, 다시 들어가다가 황금 국자를 찾으면 끝납니다. 손으로 그린 던전 여덟 개와 날마다 새로 만들어지는 던전 하나가 있습니다.

<img src="docs/readme/screens.jpg" width="100%" alt="게임 화면 네 장. 1 첫 화면: 던전 여덟 개와 오늘만 열리는 던전을 고르는 판, 헤드셋을 쓴 백대영. 2 방송 화면: 왼쪽에 던전과 체력, 배, 기름 막대, 가운데 백대영과 자막, 오른쪽에 지어낸 시청자 채팅, 아래에 응원과 장난 단추. 3 사고 경위서: 묵사발 골목, 아홉 번째 시도에 성공, 시도마다 국자까지 간 비율 막대, 본인 주장 과실 0%와 조사 결과 과실 58%. 4 백대영의 표정 여덟 가지">

<p align="center"><sub>1과 2는 2026-12-31에 배포된 페이지를 찍은 화면입니다. 3D를 못 켜는 브라우저라서 백대영은 미리 그려 둔 그림으로 나옵니다. 3과 4는 저장소에 있던 그림입니다.</sub></p>

| 쓰는 사람 | 할 수 있는 일 |
|---|---|
| **지켜보는 사람** | 시도마다 어디까지 갔는지, 무엇에 당했는지, 신경망의 예감이 어떤지 봄. 끝나면 사고 경위서를 그림으로 저장 |
| **훈수 두는 사람** | 던전 바닥을 눌러 함정이나 길을 알려 줌. 채팅에 "왼쪽", "함정", "화이팅"이라고 써도 알아들음 |
| **장난치는 사람** | 가짜 포인트로 불 끄기, 몰래 함정 놓기, 묵이(괴물) 깨우기, 간식 떨어뜨리기 |
| **쓰다듬는 사람** | 백대영의 머리를 쓰다듬거나 볼을 찌르면 그때 기분에 맞춰 반응함. 게임 결과에는 영향이 없음 |
| **더 친해지고 싶은 사람** | 첫 화면에서 **곁에 있기**를 누르면 백대영과 눈 맞추기, 하이파이브, 가위바위보를 하고 선물과 옷을 골라 줌. 친해질수록 호칭과 대사가 달라지고, 배우는 뇌와 방송 결과에는 영향이 없음 |

## 3. 어떻게 만들었나

던전 규칙과 신경망은 C로 써서 WebAssembly로 바꿨고, 화면과 연출은 JavaScript입니다. 신경망은 숫자 약 6만 6천 개짜리이고, 죽을 때마다 화면 뒤(Web Worker)에서 같은 던전을 150 ~ 250판쯤 되풀이한 결과로 고칩니다. 고치는 방법은 PPO(잘된 행동의 확률을 조금씩 올리는 강화학습)이고 머신러닝 라이브러리는 쓰지 않습니다.

```mermaid
flowchart LR
    R[주제 정함 · 후보와 시안 고름<br/>미소녀 캐릭터 AI 게임] --> A[무작위 신경망]
    A --> B[한 판<br/>보이는 것과 수첩만 앎]
    B --> C[일어난 일을 사건으로<br/>표정 · 말 · 경위서]
    B --> D[죽으면 머릿속 연습<br/>150 ~ 250판, PPO]
    D --> B
    V[시청자 훈수와 장난] --> B
    B --> E[황금 국자를 찾으면<br/>뇌를 저장해 다음 방송으로]
    C --> P[배포<br/>GitHub Pages]
    classDef mine fill:#FFFFFF,stroke:#C8322B,stroke-width:3px,color:#C8322B
    classDef plain fill:#FFFFFF,stroke:#9AA0A8,stroke-width:1px,color:#2B3038
    class R,P mine
    class A,B,C,D,E,V plain
```

<p align="center"><sub>빨간 굵은 테두리 = 내가 정한 단계 · 회색 = AI 코딩 도구(Claude)로 만든 부분</sub></p>

**미리 도와준 것도 있습니다.** 머릿속 연습은 진짜 던전의 규칙과 지도를 그대로 씁니다. 밟은 칸과 당한 함정은 수첩에 남아 잊지 않고(굶어서 세 번 연속 지면 수첩을 찢고 새로 적습니다), 아는 칸 안에서 국자와 물건까지의 방향은 계산해서 넣어 줍니다. 무엇을 하면 점수를 받는지도 만들 때 정해 두었습니다. 말은 모두 미리 써 둔 문장이며 언어 모델을 쓰지 않습니다. 자세한 것은 [백대영은 어떻게 배우나](docs/learning.md)에 있습니다.

### AI와 나눈 일

| | 맡은 일 |
|---|---|
| **AI&nbsp;코딩&nbsp;도구** | 게임 후보 제안, 규칙 설계, C와 JavaScript 코드, 학습과 측정, 캐릭터 시안과 3D 그림, 대사, 시험, 문서와 이번 README 정리 |
| **나** | 미소녀 캐릭터 AI 게임이라는 주제를 정하고 후보 가운데 고름. 첫 머리와 옷을 물리고 시안 셋 중 "게이머 방송인"을 고름. 색을 차분하게 낮추게 함. 공개 저장소를 만들고 GitHub Pages를 켜서 배포 |

## 4. 결과와 한계

| 항목 | 결과 |
|---|---|
| 첫&nbsp;성공까지&nbsp;걸린&nbsp;시도 | 백지 뇌로 던전 하나만 되풀이한 가운데 값: 첫 솥단지 **6** · 지름길 유혹 **7** · 묵사발 골목 **9** · 박자 방앗간 **11** · 불 꺼진 부엌 **14** · 배고픈 곳간은 **30번 안에 대부분 실패** (2026-12-31, Node에서 같은 코드로 잼) |
| 연습의&nbsp;몫 | 연습 없이 수첩만 쓰면 60번을 해도 첫 솥단지를 못 깸 |
| 훈수의&nbsp;효과 | 국자 쪽을 계속 가리키면 첫 성공이 첫 솥단지는 5번에서 3 ~ 4번으로, 묵사발 골목은 6번에서 4 ~ 6번으로 줄어듦 (시작 숫자 6가지의 가운데 값). 함정만 알려 주면 시도 수는 거의 그대로 |
| 자동&nbsp;시험 | 놀이 시험 **12개 통과**, 곁에 있기의 셈과 대사 시험 **9개 통과**, 손 모양과 손목 시험 **6개 통과**, 페이지 전체를 켜 보는 시험 **7개 통과** (`node --test`, Node 24, 2027-01-01) |

> [!WARNING]
> **한계** — 첫 성공 표는 시작 숫자를 몇 가지로 쟀는지 기록이 없고 재는 스크립트도 저장소에 없습니다. 같은 던전도 시작 숫자에 따라 값이 달라져서, 훈수를 잴 때의 기준은 표보다 한 번에서 세 번 적습니다. 손으로 그린 던전 여덟 개 가운데 "공짜 잔칫상"과 "문 세 짝"은 표에 없습니다. 이 정리에 쓴 브라우저는 3D를 켤 수 없어 움직임이 얼마나 부드러운지 보지 못했고, 소리와 실제 휴대폰도 확인하지 못했습니다.

## 5. 리뷰

커밋 기록을 보면 첫 버전 뒤로는 되풀이되던 대사, 상황에 안 맞던 반응, 실제 화면에서 안 보이던 단추 글자를 고치는 일이 많았습니다. 훈수는 너무 잘 들으면 시청자가 대신 깨 주게 되므로, 길 훈수를 한 번 들어준 직후에는 다음 것을 덜 듣게 했습니다.

**다시 한다면** 첫 성공까지의 시도 수를 재는 스크립트를 저장소에 넣고, 몇 가지 시작 숫자로 쟀는지 표에 함께 적겠습니다.

## 코드와 실행

| 위치 | 내용 |
|---|---|
| [`game/`](game) | 함정 던전. 규칙과 신경망은 [`game/core/`](game/core)의 C 코드를 WebAssembly로 바꾼 것 |
| [`src/play.js`](src/play.js) | 한 걸음마다 일어난 일을 사건으로 바꿈, 훈수 신뢰도, 장난 |
| [`src/show.js`](src/show.js) · [`src/lines.js`](src/lines.js) | 사건을 표정과 말로 바꾸는 연출과 대사 |
| [`src/practice.js`](src/practice.js) | 화면 뒤에서 도는 머릿속 연습 |
| [`src/bond.js`](src/bond.js) · [`src/bond-lines.js`](src/bond-lines.js) | 곁에 있기: 친밀도, 선물, 옷장과 그 대사. 배우는 뇌와 따로 저장함 |
| [`girl/`](girl) | 백대영 3D 모델, 표정, 몸짓, 옷과 장신구. 3D가 안 되면 `girl/still`의 그림을 씀 |

```bash
git clone https://github.com/MoriochoRadio/ai-vtuber.git
cd ai-vtuber
start index.html                    # Windows. macOS는 open, Linux는 xdg-open
npm test                            # 놀이 12개, 곁에 있기 9개, 손 6개, 설치 없음
npm install && npm run test:page    # 페이지 전체를 켜 보는 시험 7개
npm run build                       # C 코드를 다시 WebAssembly로 (clang, lld 필요)
```

놀 때는 브라우저만 있으면 되고 설치 · 로그인 · 키는 없습니다. 배운 뇌는 쓰는 사람의 브라우저에만 저장됩니다.

## 더 보기

| 문서 | 내용 |
|---|---|
| [백대영은&nbsp;어떻게&nbsp;배우나](docs/learning.md) | 배우는 순서, 받는 도움, 신뢰도와 예감, 잰 값, 과실 비율을 정하는 법 |
| [프로젝트&nbsp;기록&nbsp;전체](docs/프로젝트_기록.md) | 이전 README 전체 |
| [ai-trap-dungeon](https://github.com/MoriochoRadio/ai-trap-dungeon) | 던전의 바탕이 된 저장소. 같은 사람이 만들었고, 커밋 `960a810`의 규칙과 신경망 일부를 가져와 훈수와 장난을 더함 |

<sub>외부 자료: three.js(MIT) · VRoid 예제 모델 HairSample_Female(CC0) · 글꼴 가석 원과 고딕 A1(OFL 1.1) · 등장인물은 성인 · 코드 [MIT License](LICENSE) · 가져온 것 [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)</sub>
