# 가져온 것과 라이선스 · Third-party notices

이 저장소의 코드는 MIT(LICENSE)이고, 아래 것들은 각자의 조건을 따릅니다.
The code in this repository is MIT ([LICENSE](LICENSE)); the items below keep their own terms.

## 저장소에 들어 있는 것 · Included in this repository

| 무엇 · What | 어디에 · Where | 라이선스 · License | 출처 · Source | 라이선스 전문 · Full text |
|---|---|---|---|---|
| three.js r160 (Copyright 2010-2023 three.js authors) | `girl/three.min.js` | MIT | https://threejs.org | [`girl/three-LICENSE.txt`](girl/three-LICENSE.txt) |
| VRoid 예제 모델 HairSample_Female의 얼굴, 목, 손, 다리를 뽑아 줄인 자료 · Face, neck, hands and legs extracted and reduced from the VRoid sample model HairSample_Female | `girl/base-data.js` | CC0 1.0 | [pixiv VRoid 도움말 · help page](https://vroid.pixiv.help/hc/en-us/articles/4402614652569-Do-VRoid-Studio-s-sample-models-come-with-conditions-of-use) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode) |
| 글꼴 가석 원 · Font Gasoek One (Copyright 2022 The Gasoek Project Authors) | `fonts/GasoekOne.woff2` | SIL OFL 1.1 | https://github.com/JAMO-TYPEFACE/Gasoek | [`fonts/OFL-Gasoek.txt`](fonts/OFL-Gasoek.txt) |
| 글꼴 고딕 A1 · Font Gothic A1 (Copyright HanYang I&C Co.,Ltd.) | `fonts/GothicA1-400.woff2`, `fonts/GothicA1-700.woff2` | SIL OFL 1.1 | https://fonts.google.com/specimen/Gothic+A1 | [`fonts/OFL-GothicA1.txt`](fonts/OFL-GothicA1.txt) |

글꼴은 자주 쓰는 한글과 이 저장소의 글자만 남겨 줄인 것입니다(`tools/fonts.py`).
The fonts are subsets that keep common Korean characters and the characters used here (`tools/fonts.py`).

머리, 옷, 눈, 표정, 움직임은 이 프로젝트에서 새로 만들었습니다. 원래 모델에서 온 부분은 CC0이고 나머지 코드는 MIT입니다.
Hair, outfits, eyes, faces and movement were made for this project. The parts from the original model are CC0; the rest of the code is MIT.

## 같은 사람의 다른 저장소에서 온 것 · From another repository by the same author

`game/`의 던전 규칙, 신경망, 그리기의 일부는 [ai-trap-dungeon](https://github.com/MoriochoRadio/ai-trap-dungeon)의 커밋 `960a810`에서 복사했습니다. 만든 사람이 같고, 이 저장소에서는 MIT를 따릅니다.
Part of the dungeon rules, neural network and drawing code in `game/` was copied from [ai-trap-dungeon](https://github.com/MoriochoRadio/ai-trap-dungeon) at commit `960a810`. It is by the same author and is MIT here.
