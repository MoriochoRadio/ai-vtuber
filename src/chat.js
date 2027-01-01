// 채팅창. 다른 시청자는 모두 지어낸 사람들이고, 같은 사건을 보고 미리 써 둔 말을 합니다. 내 채팅은 낱말 몇 개만 알아듣습니다.
TD_PART(function (root) {
  const TD = root.TD;
  TD.FOLK = ['야근중인김대리', '포크애호가', '던전세무사', '묵은지말고묵', '국자수집가', '새벽세시', '합의금얼마', '식혜리필', '전직포크', '밀대장인', '주먹밥두개', '과장님몰래', '블랙박스있음', '월요일싫어', '방구석심사역', '엿장수아님'];
  const C = {
    trap: ['ㅋㅋㅋㅋㅋㅋ', '아야', '찔렸다', '포크 폼 미쳤다', '바닥 좀 보세요', '아 거기ㅋㅋ', '못 봤대ㅋㅋ', '포크가 이겼다'], mine: ['범인 검거', '{you}님ㅋㅋㅋㅋㅋ', '이건 진짜 {you}님 과실', '너무하네ㅋㅋㅋ', '구상권 가자'],
    bonk: ['말캉ㅋㅋ', '묵한테 맞네', '묵이 화남', '도토리 냄새난다', '말캉!'], chase: ['튀어!!', '묵이 떴다', '뛰어뛰어', '으아아', '불 꺼요 불'], escape: ['오', '살았다', '컨트롤 보소'],
    die: ['ㅋㅋㅋㅋㅋㅋㅋㅋㅋ', '아이고', '삼가 고인의', '사고 접수됐습니다', '무과실(본인 주장)', '묵념', '도장 찍어 주세요', '냄비만 남았다', '표정ㅋㅋㅋㅋ'], second: ['또 갔네', '아까도 봤는데 이 장면', '접수 창구 바쁘다'], close: ['아 진짜 다 왔는데', '아까워!!!', '국자 앞에서ㅠㅠ', '악 내가 다 아깝다'], again: ['{who} 씨 {k}건ㅋㅋ', '{who} 씨 단골 확보', '{who} 씨랑 사귀나', '{who} 씨도 지쳤을 듯'],
    hunger: ['밥 좀 먹여요', '아사 방송', '주먹밥 저기 있었는데', '배고프면 나도 저럼'], lost: ['내비 켜 드려요?', '산책 방송'], jinx: ['입 조심하시라니까', '방금 말한 거 어디 갔어요', '플래그 회수'],
    me: ['에이 이건 본인 과실이지', '본인 과실 {me}ㅋㅋㅋ', '심사 공정하네', '이의 기각', '인정합시다'], me0: ['무과실 ㅊㅊ', '이건 진짜 무과실', '드디어 인정받음'],
    hope: ['어 되나?', '조용히 해 봐요', '오늘 되겠는데', '설레발 금지'], record: ['신기록!', '늘었다', '오 여기 처음 봐'], goal: ['국자!!!', '저기다 저기', '제발', '침착하게 제발'], near: ['ㄷㄷㄷ', '숨 참는 중', '제발제발', '가자가자'], pass: ['오 피했다', '학습 완료', '이제 아네', '{who} 씨 의문의 1패'],
    clear: ['와아아아아아', '깼다!!!!!!', 'ㅊㅋㅊㅋㅊㅋ', '국자 획득', '울었다 진짜', '이걸 깨네', '무과실 확정', '박수 짝짝짝', '클립 따요 클립', '기념으로 도장'], hungry: ['꼬르륵 들림', '밥 먹고 하세요'], dark: ['안 보여ㅋㅋ', '화면 고장 아님'], wander: ['거기 세 번째예요', '뺑뺑이 도는 중', '길치 인증'],
    idle: ['저녁 뭐 드셨어요', '오늘 몇 시까지 해요?', '도장 저도 갖고 싶다', '국자 실물 궁금', '처음 왔는데 무슨 방송이에요', '헤드셋 어디 거예요', '던전 이름 뭐예요?', '조용하면 불안한데', '이 방송 보면 보험 들고 싶어짐', '묵이 귀엽지 않음?', '저 어제도 봤어요', '머리색 예쁘다'], study: ['머릿속 연습 뭐야ㅋㅋ', '노력파 인정', '복기 열심히 하네'], tear: ['수첩이 무슨 죄야ㅋㅋ', '아니 그걸 왜 찢어요', '종이 아깝다', '오 초심으로', '이제 밥부터 찾자'], prank: ['{you}님 뭐 했어요ㅋㅋ', '아 못됐다ㅋㅋ', '이거 재밌겠다', '쉿 말하지 마요'], gift: ['간식 감사합니다', '천사 등장', '부럽다'], start: ['가자', '이번엔 된다', '화이팅', '{n}번째 가즈아'], open: ['대영님 안녕하세요', '방송 켰다', '무과실!', '1등', 'ㅎㅇㅎㅇ'], end: ['수고하셨습니다', '오늘도 무과실', '잘 봤어요', '다음 방송 언제예요', 'ㅂㅂ'], lie: ['{you}님 거짓말ㅋㅋ', '양치기 등장', '제보 수준ㅋㅋ'], right: ['{you}님 뭐지', '오 진짜네', '{you}님 눈 좋다']
  };
  class Chat {
    constructor(o) { this.o = o; this.r = TD.rng(o.seed || 9); this.q = []; this.recent = []; this.next = 2500; this.now = 0; }
    one(key, S) { const L = C[key]; let t; for (let i = 0; i < 8; i++) { t = L[Math.floor(this.r() * L.length)]; if (!this.recent.includes(t) && !(/\{who\}/.test(t) && !S.who)) break; } if (/\{who\}/.test(t) && !S.who) return null; this.recent.push(t); if (this.recent.length > 26) this.recent.shift(); return t.replace(/\{(\w+)\}/g, (_, k) => S[k] === undefined ? '' : S[k]); }
    burst(key, n, S, spread) { let at = this.now + 250 + this.r() * 350; for (let i = 0; i < n; i++) { const t = this.one(key, S || {}); if (t) this.q.push({ at, who: TD.FOLK[Math.floor(this.r() * TD.FOLK.length)], text: t }); at += (spread || 420) * (0.4 + this.r() * 1.2); } }
    hear(evs, S) {
      for (const e of evs) { const s = Object.assign({}, S, { who: e.name || '', k: e.again || e.times || '' }); switch (e.type) {
        case 'trap': if (e.mine) this.burst('mine', 3, s); else this.burst('trap', this.r() < 0.5 ? 1 : 2, s); break; case 'die': if (e.mine) { this.burst('mine', 3, s); break; } this.burst('die', e.n > 1 ? 2 : 3, s); if (e.n > 1) this.burst('second', 1, s); if (e.close) this.burst('close', 2, s); if (e.again > 1 && e.over === 1) this.burst('again', 1, s); if (e.over === 3) this.burst('hunger', 1, s); if (e.over === 4) this.burst('lost', 1, s); break;
        case 'clear': this.burst('clear', 9, s, 260); break; case 'tipEnd': if (e.kind === 'trap') this.burst(e.good ? 'right' : 'lie', 1, s); break; case 'goal': this.burst('goal', 3, s); break; case 'near': this.burst('near', 2, s); break; case 'chase': this.burst('chase', 2, s); break; default: if (C[e.type] && this.r() < 0.5) this.burst(e.type, 1, s); } }
    }
    tick(now, S) { this.now = now; if (now > this.next) { this.next = now + 3800 + this.r() * 5200; if (!this.q.length) this.burst('idle', 1, S); } const due = this.q.filter(m => m.at <= now); if (due.length) { this.q = this.q.filter(m => m.at > now); for (const m of due) this.o.post(m); } }
  }
  TD.Chat = Chat;
  // 내가 친 글에서 알아듣는 낱말. 순서대로 처음 맞는 것
  TD.hearChat = t => { t = t.trim(); const has = re => re.test(t); if (!t) return null;
    if (has(/거짓말|아니야|틀렸/) && t.length < 3) return { k: 'huh' }; if (has(/거봐|내가 ?뭐랬|내 말|말했잖/)) return { k: 'told' }; if (has(/함정|밟지|조심|위험/) || (has(/포크/) && !has(/ㅋ{2,}|ㅎㅎ/))) return { k: 'trap' }; if (has(/왼쪽|왼|좌/)) return { k: 'way', dir: 3 }; if (has(/오른|우측|우로/)) return { k: 'way', dir: 1 }; if (has(/위로(?![해를의받])|위쪽|^위[!.~ ]*$|북쪽/)) return { k: 'way', dir: 0 }; if (has(/아래|밑|남쪽/)) return { k: 'way', dir: 2 };
    if (has(/ㅋ{2,}|ㅎㅎ|하하|웃기|개웃/)) return { k: 'laugh' }; if (has(/화이팅|파이팅|힘내|응원|할 ?수 ?있|잘한|잘하|최고|가자|가즈아/)) return { k: 'cheer' }; if (has(/안녕|하이|ㅎㅇ|반가/)) return { k: 'hello' }; return { k: 'huh' }; };
});
