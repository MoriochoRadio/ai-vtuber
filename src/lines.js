// 대사. 미리 써 둔 문장이고, 언어 모델은 없습니다. 언제 어떤 줄을 고를지는 show.js가 실제 플레이의 사건과 기억으로 정합니다.
// 한 줄: 조건들(없으면 -) | 대사.  [얼굴]은 그 순간 바뀌는 표정, //는 숨 고르기.
// 빈칸 바로 뒤의 조사는 (이에요/예요)처럼 둘 다 적으면 앞 글자에 맞춰 골라집니다.
// 조건은 모두 맞아야 하고, 많이 적힌 줄이 먼저 뽑힙니다. !는 "아닐 때".
TD_PART(function (root) {
  const TD = root.TD, T = {};
  const add = (key, text) => { (T[key] = T[key] || []).push(...text.trim().split('\n').map(l => { const i = l.indexOf('|'); return { c: l.slice(0, i).trim() === '-' ? [] : l.slice(0, i).trim().split(/\s+/), t: l.slice(i + 1).trim() }; })); };

  add('open', `
    fresh | [smile]안녕하세요, 무과실 방송의 백대영입니다. // [smug]상대가 백, 제가 영. 이름부터 무과실이에요.
    fresh | [smile]안녕하세요, 전직 손해사정사 백대영입니다. // [smug]남의 과실만 십 년 봤더니 제 과실은 안 보여요.
    fresh | [smile]어서 오세요, 백대영입니다. // 오늘 처음 켜 본 게임이에요. [smug]그러니까 아직 무패예요, 무패.
    back | [smile]어, {you}님 또 오셨네요. // [sus]지난번 기록, 제가 다 보관하고 있습니다.
    back lied | [sus]{you}님 오셨어요? // 허위 제보 {lies}건, 아직 종결 안 됐습니다.
    back pranker | [sus]{you}님. // 지난번까지 장난 {pranks}번 치신 분 맞죠? [smile]앉으세요, 앉아.
    back trusted | [smile]{you}님 오셨다! // 제보 잘 맞히시는 분이에요. 다들 인사하세요.
    back cheerer | [smile]{you}님! 지난번 응원 {cheers}번, 전부 기록해 뒀어요.
  `);
  add('goal0', `
    - | 오늘 사건은요, '{map}'. // [smug]황금 국자만 찾으면 바로 종결입니다.
    - | 사건명 '{map}'. // [focus]안에 황금 국자가 있대요. 가져오면 끝이에요. 쉽죠?
    veteran | '{map}'... // [smug]저 이제 경력직이에요. 국자가 {wins}개나 있거든요.
  `);
  add('start', `
    n1 | [focus]갑니다. // [wink]한 번에 끝내고 야식 먹을게요.
    n1 | [focus]들어갑니다. // 어… 방향키가 어디 있죠?
    n2 | [focus]두 번째. // [smug]첫 번째는 현장 답사였어요.
    n2 | [focus]다시 갑니다. // 아까 건 연습이에요. 연습은 접수 안 해요.
    n3 !n4 | [focus]세 번째 방문입니다. [smug]단골이라고 불러 주세요.
    !n1 | [focus]{n}번째 현장 조사, 들어갑니다.
    !n1 | [determined]자, 다시. // 이번 판은 느낌이 좋아요.
    !n1 | [focus]{n}번째. // 횟수는 안 중요해요. 진짜로요.
    - | [think]잠깐, 순서를 정리하고요. // [focus]…네, 정리 안 됐지만 갑니다.
    again2 | [sus]{who} 씨부터 만나러 갑니다. // 드릴 말씀이 있어서요.
    again3 | [sus]{who} 씨, {k}건째예요. // [rage]오늘 합의 봅시다.
    lastfork | [focus]포크만 조심하면 돼요. 포크만. // [nervous]포크만…
    lasthunger | [focus]이번엔 밥부터 챙길게요. 밥이 먼저예요.
    lastlost | [focus]이번엔 안 헤매요. // [think]아까 거기서 왼쪽… 오른쪽?
    lastjelly | [nervous]묵이 씨 깨우지 않기. 묵이 씨 깨우지 않기.
    lastclose | [focus]아까 거의 다 왔었잖아요. // [smug]이번엔 진짜예요.
    lastearly | [blank]방금 판은 기록에서 빼 주세요.
    n8 | [blank]{n}번째입니다. // [smile]괜찮아요. 저 야근 십 년 했어요.
    n8 | [focus]{n}번째. // 이 정도면 이 던전에 전입신고 해야 돼요.
    n12 | [blank]… // [cry]{n}번째예요, 여러분. [focus]갑니다.
    lastmine | [sus]{you}님 손은 책상 위에 올려 두세요. // [focus]들어갑니다.
    laughed | [sulk]아까 웃으신 분들, 이번엔 웃을 일 없을 거예요.
  `);
  add('idle.new', `
    - | [think]이게 앞으로 가는 건가요?
    - | [think]벽이네요. // …여기도 벽이네요.
    - | [mischief]일부러 한 바퀴 돈 거예요. 현장 보존 상태를 봐야죠.
    - | [think]이 불은 왜 켰다 껐다 하는 거죠? // 아, 제가 하고 있었네요.
    - | [smile]처음인데 이 정도면 소질 있는 편 아닌가요?
    - | [think]바닥에 뭐가 있으면 일단 밟아 보는 편이에요. // [sus]왜 채팅이 조용해지죠?
    - | [focus]지금 배우는 중이에요. 배우는 중에는 과실이 없습니다.
  `);
  add('idle.calm', `
    !hurt !hungry | [giggle]오늘 컨디션 좋은데요? 발이 가벼워요.
    - | [think]십 년 일하면서 본 제일 황당한 사고가 뭐였냐면요, // 국자였어요. 국자.
    !hurt | [smug]보세요, 이 안정적인 걸음걸이. // 이러면 과실이 나올 수가 없어요.
    - | [smile]야식은 떡볶이로 할까요, 순대로 할까요. // [focus]아, 집중. 집중.
    - | [think]회사 다닐 때는요, 밤 열한 시에 집에 가면 이른 퇴근이었어요. // [yawn]지금 몇 시죠?
    !lowhp !hungry | [smug]저 지금 되게 잘하고 있지 않아요? // 아무도 대답 안 해도 돼요.
    - | [wink]이 도장이요? 제 거예요. 무과실만 찍습니다.
    - | [think]국자를 왜 던전에 두죠? // 부엌 관리 소홀이에요, 그건.
    - | [focus]왼쪽, 확인. 오른쪽, 확인. // [smug]이런 걸 주의 의무라고 합니다.
    - | [smile]조용하네요. // [nervous]…조용한 게 더 무서운데.
    - | [think]여기 월세 얼마나 할까요. 층고는 좋은데.
    - | [smile]물 한 모금만 마실게요. // [focus]아, 화면 보고 있어요. 보고 있다니까요.
    full | [smug]체력 꽉 찼고, 정신 멀쩡하고. // 이런 날은 사고 안 나요.
    n5 | [think]이제 이 던전 냄새까지 외웠어요. // 카레예요.
    n5 | [smile]여기 벽 무늬, 제가 이름도 지어 줬어요.
    n3 | [smug]길이 보여요. 어제까지는 벽만 보였는데. // 아, 어제가 아니라 아까네요.
    laughs3 | [jito]{you}님 오늘 {laughs}번 웃으셨어요. // 세고 있습니다.
    pranks2 | [sus]{you}님, 오늘 장난 {pranks}번. // 합산해서 청구할게요.
    cheers3 | [smile]{you}님 응원 {cheers}번이요. // [fluster]…다 듣고 있어요. 안 듣는 척하는 거예요.
    trusted | [smile]{you}님 말은 좀 믿어 보려고요. 적중률이 나쁘지 않아요.
    doubted | [sus]{you}님 말은 반대로 하면 맞더라고요.
  `);
  add('idle.nerv', `
    !hurt | [nervous]괜찮아요. 괜찮아요. // 아직 아무 일도 안 났어요. 아직.
    - | [nervous]지금 말 걸지 마세요. // [plead]…아니 걸어 주세요. 무서워요.
    - | [nervous]이런 데서 꼭 나와요. 이런 데서.
    - | [nervous]손에 땀 난 거 아니에요. 핸드크림이에요.
    - | [nervous]심장이 저보다 두 칸 앞서가는데요.
    - | [nervous]침착해, 대영아. 너는 전문가야. // 뭐 전문가냐면… 어쨌든 전문가야.
    lowhp | [nervous]체력 {hp} 남았어요. // 한 대만 더 맞으면 바로 사고 접수예요.
    lowhp | [nervous]지금 재채기만 해도 죽어요, 저.
    nolamp | [nervous]안 보여요. // 안 보이는데 뭐가 숨 쉬어요.
    nolamp | [nervous]불 꺼진 사무실이 생각나네요. // [blank]복사기가 혼자 돌아갔었어요.
    hungry | [nervous]배 소리예요. 괴물 소리 아니에요.
    n5 | [nervous]여기서 세 번쯤 죽은 것 같은데. // 기분 탓이겠죠. 무덤은 있지만.
    chased | [scream]오지 마세요! 상담 끝났어요!
  `);
  add('trap.fork', `
    hid | [ouch]악! // [rage]바닥에서 포크가 왜 나와요!
    hid | [shock]아야! // 표지판 없었죠? 없었죠? [smug]무과실입니다.
    hid | [shock]으악! // [blank]…지금 찔린 거 맞죠. 확인만 할게요.
    knew | [ouch]아! // [blank]…거기 있는 거 알고 있었는데.
    knew | [ouch]윽. // [sulk]알아요. 알고 밟았어요. 바빴어요.
    knew | [ouch]아얏! // [fluster]방금은 못 본 걸로 해 주세요.
    sus | [shock]아야! // [sulk]수상하다고는 생각했어요. 생각은 했다고요.
    again2 | [rage]{who} 씨! 또예요?
    again3 | [rage]{who} 씨 {k}번째예요! // 이 정도면 고의입니다!
    again3 | [blank]…{who} 씨. // 우리 이제 그만할 때도 됐잖아요.
    mine | [ouch]악! // [rage]이거 원래 없던 거잖아요! {you}님!!
    told | [ouch]아! // [shy]…{you}님이 말한 게 이거였구나.
    lowhp | [scream]한 대만 더 맞으면 진짜 끝이에요!
  `);
  add('trap.drain', `
    - | [scream]어어어어어— // [blank]…처음 자리네요.
    - | [shock]바닥이 왜 열려요! // [blank]입구다. 다시 뵙겠습니다, 입구.
    again2 | [scream]{who} 씨이이— // [blank]입구. 네. 알아요.
    mine | [scream]꺄아아— // [rage]{you}님! 하수구는 선 넘었죠!
    knew | [scream]알면서어어어— // [blank]…네, 알면서요.
  `);
  add('trap.fan', `
    - | [shock]훅? // [nervous]어, 불. 불 꺼졌어요. 저기요?
    - | [shock]선풍기요? 던전에요? // [nervous]불 켜 주세요…
    again2 | [rage]{who} 씨, 겨울이에요. 겨울이라고요.
  `);
  add('trap.glove', `
    - | [shock]어? 제 가방! // [rage]절도예요! 이건 절도!
    - | [shock]장갑이 가져갔어요. // [blank]장갑이요. 진술서에 뭐라고 쓰죠.
    mine | [rage]{you}님이 가져간 거예요? 돌려놔요!
  `);
  add('trap.taffy', `
    - | [shock]엇. // [nervous]발이… 발이 안 떨어져요. 엿이에요, 이거.
    - | [blank]엿 먹었네요. 발로.
    mine | [rage]{you}님, 엿을 주셨네요. // 진짜 엿을.
    chased | [scream]지금?! 지금 붙어요?!
    again2 | [blank]{who} 씨, 오늘도 달콤하시네요.
  `);
  add('trap.clang', `
    - | [shock]챙? // [scream]쉿! 쉿! 쉬이잇!
    - | [shock]뚜껑 밟았어요! // [nervous]다들 주무시죠? …주무시죠?
    again2 | [scream]{who} 씨 조용히 좀 해요!
  `);
  add('trap.smell', `
    - | [think]킁. 고기 냄새… // [shock]어, 왜 배가 더 고파요?
    - | [cry]고기 냄새만 나고 고기는 없어요. 이건 정신적 피해예요.
  `);
  add('bonk', `
    - | [ouch]말캉! // [rage]때리는데 왜 말캉해요!
    - | [ouch]악! 묵한테 맞았어요!
    - | [rage]도토리묵이 사람을 쳐요! 이거 약관에 없어요!
    lowhp | [scream]묵이 씨 진정해요! 저 체력 {hp} 남았어요!
    wokeyou | [rage]{you}님이 깨웠잖아요! 왜 제가 맞아요!
  `);
  add('ow', `
    - | [ouch]악!
    - | [ouch]아야야!
    - | [ouch]또!
    - | [scream]으악!
    - | [ouch]윽.
    - | [rage]잠깐만요!
    - | [scream]그만!
    - | [shock]아니!
    - | [shock]왜요!
    lowhp | [scream]안 돼 안 돼!
  `);
  add('chase', `
    - | [shock]눈 떴다. // [scream]묵이 씨 눈 떴어요!
    - | [scream]와요 와요 와요 와요!
    - | [nervous]안녕하세요, 묵이 씨. // [scream]인사 안 받네!
    again2 | [scream]또 묵이 씨예요! 저희 접근 금지 신청할게요!
  `);
  add('escape', `
    - | [smile]따돌렸다! // [smug]묵은 코너링이 약해요. 메모하세요.
    - | [nervous]갔어요? // [smile]갔다. 하아.
    pinned | [smug]밀대로 정리했습니다. 정당방위예요.
    fed | [smile]주먹밥 드시는 중이래요. // [focus]조용히. 조용히 지나갈게요.
  `);
  add('spot.sus', `
    - | [sus]저 칸, 색이 달라요. // 저 그런 거 잘 봐요.
    - | [sus]바닥이 이상한데. // 냄새가 나요, 보험사기 냄새.
  `);
  add('spot.sure', `
    - | [smug]함정 발견. // 이래서 현장은 발로 뛰는 거예요.
    - | [sus]보이죠? 저기 딱 있네요.
    - | [smug]사전 고지 확인했습니다. 안 밟아요, 안 밟아.
  `);
  add('take', `
    - | [smile]{item} 챙겼어요. // 증거물이에요.
    rice | [sparkle]주먹밥! // [smug]경비 처리됩니다, 이거.
    rice | [smile]밥이다. // 오늘 처음 웃은 것 같아요.
    key | [smug]열쇠 확보. // 이제 문은 다 제 거예요.
    pin | [smug]밀대예요. // [focus]다들 물러서세요.
    oil | [smile]기름이다! 환해야 마음이 놓이죠.
    sikhye | [sparkle]식혜! 이 던전 유일한 복지네요.
    gift | [smile]어, 이거 {you}님이 준 거죠? // [touched]…잘 먹을게요.
    gift doubted | [sus]{you}님이 준 {item}… // 독 안 들었죠? [smile]먹을게요.
    bait | [shock]잠깐, 밑에 뭐가—
  `);
  add('eat', `
    - | [melt]냠. // 살 것 같아요. 아니, 진짜로 살았어요.
    - | [smile]방송 중에 먹는 거 아니라는데. // [smug]생존이라 괜찮아요.
    hungry | [cry]진짜 맛있어요. // 배고프면 다 용서가 돼요. 포크만 빼고.
  `);
  add('drink', `- | [melt]캬. // 역시 식혜죠. 과실도 좀 내려간 기분이에요.
    low | [smile]살았다… // 밥알이 저를 살렸어요.`);
  add('toss', `- | [focus]이거 드시고 저는 못 본 걸로 하세요!
    - | [cry]내 주먹밥… // [focus]합의금이에요, 합의금.`);
  add('pin', `- | [smug]밀대 한 방. // 정식 절차예요.
    - | [focus]에잇! // [smile]뚝. 부러졌네요. 제 몫은 다 했어요.`);
  add('door', `- | [smile]열렸다! // [sus]…열린 문이 제일 수상한 법인데.
    - | [smug]문 하나 해결. 소리 들었어요? 이게 진도 소리예요.`);
  add('oil', `- | [smile]기름 넣었어요. // 밝다. 세상이 밝아.`);
  add('dark', `- | [nervous]어, 기름이… // [blank]없네요. 네. 어둡네요.
    - | [nervous]불 나갔어요. // 전기세는 냈는데.`);
  add('hungry', `
    - | [nervous]배고파요. 슬슬 배고파요.
    - | [cry]꼬르륵 소리 마이크에 들어갔어요? // 들어갔죠.
    nofood | [nervous]밥이 없어요. 밥이. // 국자 말고 밥이 필요해요.
  `);
  add('starve', `
    - | [cry]배가 등에 붙었어요. // [nervous]체력 깎이는 거 보이죠. 이거 산재예요.
    - | [cry]굶고 있어요, 저. // 빨리 끝내든가, 빨리 끝나든가…
  `);
  add('goal', `
    first | [shock]어. // [joy]저거! 국자! 국자 보여요!!
    first | [shock]잠깐만요. // [joy]저기 반짝이는 거, 저거 국자 맞죠?!
    - | [focus]국자 보입니다. // [nervous]침착하게. 뛰지 말고. 뛰지 말고.
    - | [smug]국자 씨, 저 왔어요.
    lowhp | [nervous]국자가 보이는데 체력 {hp} 남았어요. // 제발. 제발 제발.
  `);
  add('near', `
    - | [nervous]다섯 칸. // 다섯 칸 남았어요. 숨 참으세요.
    - | [nervous]여기서 죽으면 저 방송 접어요. // [scream]농담이에요!
    lastclose | [nervous]아까 여기서 죽었잖아요. // 여기서. 정확히 여기서.
  `);
  add('record', `
    - | [smile]여기 처음 와 봐요! // [sparkle]신기록입니다. 캡처하세요.
    - | [joy]어? 이만큼 온 거 처음인데?
    n5 | [smile]보세요, 늘었죠? // [smug]머릿속으로 {prac}판 돌린 보람이 있네요.
  `);
  add('pass', `
    - | [smug]{who} 씨, 오늘은 그냥 지나갈게요.
    - | [focus]{who} 씨 옆이에요. // [smug]…통과. 봤어요? 통과했어요.
    again2 | [sus]{who} 씨, 눈 마주치지 마세요. // [smug]안녕히 계세요.
    again3 firstpass | [joy]{who} 씨 지나갔다! // [smug]{k}건 만에 처음으로 무사고예요.
  `);
  add('wander', `
    - | [think]여기 아까 온 데 같은데. // 아니, 확실히 아까 온 데예요.
    - | [blank]저 지금 같은 자리 돌고 있죠. // 알려 주셨어야죠.
    - | [think]헤매는 거 아니에요. // 산책이에요. 업무상 산책.
    n5 | [think]이 던전, 분명히 아까는 길이 있었어요.
  `);
  add('dread', `
    - | [nervous]어, 느낌이 안 좋아요. // 방금 확 안 좋아졌어요.
    - | [nervous]잠깐. // 이 길 아닌 것 같은데.
    - | [nervous]촉이 왔어요. 십 년 차 촉이요. // 틀린 적이… 많긴 해요.
    n1 !veteran | [nervous]뭔가 무서운데 뭐가 무서운지 모르겠어요. 처음이라.
    chased | [scream]이거 막다른 길이면 저 울어요!
  `);
  add('hope', `
    - | [smile]어? 이거 되는데요? // [focus]말 안 할게요. 말하면 안 돼.
    !hurt | [smug]지금 흐름 좋아요. // 이대로 가면 과실 영 퍼센트예요.
    - | [sparkle]느낌 왔어요. 이번엔 진짜 왔어요.
    lasttry | [focus]될 것 같아요. // [nervous]될 것 같다고 하면 안 되는데.
  `);

  add('die.fork', `
    hid | [blank]…… // [rage]아니 여기 표시가 없었잖아요! 무과실!
    hid | [blank]… // [smug]보셨죠. 고지 의무 위반이에요. 저 백 대 영입니다.
    hid early | [blank]어. // [rage]저 방금 들어왔는데요?!
    knew | [blank]…… // [shy]…네. 있는 거 알았어요.
    knew | [blank]아는 포크에 죽었네요. // [sulk]면식범이에요, 이건.
    knew | [blank]… // [rage]피했잖아요! 저 피했잖아요! // [fluster]…다시 보기 하지 마세요.
    known !knew wasdark | [sulk]어두워서 못 봤어요. // 조명 관리 소홀. 접수합니다.
    sus | [blank]… // [sulk]수상하다고 말했어요, 저. 말하고 밟은 거예요.
    again2 | [rage]{who} 씨!! // 두 번째예요. 두 번째라고요.
    again3 | [blank]{who} 씨한테 {k}번 죽었어요. // [rage]이 정도면 스토킹 아닌가요?!
    again3 | [cry]{who} 씨… 저한테 왜 그러세요… // [rage]뭘 잘못했는데요!
    again5 | [blank]… // [smile]{who} 씨, 이 정도면 명절에 연락 한번 드려야겠어요.
    mine | [blank]…… // [rage]{you}님. {you}님!! 이거 {you}님 과실이에요!
    mine laughed | [rage]놓고 웃기까지 했어요. // 증거 다 있어요, {you}님.
    told | [blank]… // [shy]{you}님이 여기 함정이라고 했죠. // 네. 제가 안 믿었죠.
    jinx | [blank]…… // [plead]방금 그 말은 편집해 주세요.
    jinx | [blank]… // [cry]입이 문제예요, 입이. 말을 하지 말걸.
    close | [blank]…… // [cry]국자가 저기 보였다고요! 저기!!
    close | [scream]안 돼 안 돼 안 돼— // [cry]다 왔는데에!
    best | [blank]죽긴 했는데요. // [smug]제일 멀리 왔어요. 그건 인정해 주세요.
    n8 | [blank]포크. // …네. 포크요. 서류에 도장만 찍어 주세요.
  `);
  add('die.jelly', `
    - | [blank]… // [rage]묵한테 졌어요. 도토리묵한테요!
    - | [blank]사인, 묵. // [sulk]가족한테는 비밀로 해 주세요.
    - | [cry]말캉한 게 왜 이렇게 아파요…
    again2 | [rage]묵이 씨 {k}건째! // 상습입니다, 상습!
    again3 | [blank]저 이제 묵 못 먹어요. // {k}번 맞으면 그렇게 돼요.
    wokeyou | [rage]{you}님이 깨우셨죠? // 공동정범입니다.
    close | [cry]국자 앞에 왜 묵이 있어요! 국자는 국 뜨는 거잖아요!
    jinx | [blank]… // [shy]따돌렸다고 한 사람 누구예요. // 저네요.
    hp | [rage]체력 많았는데! 묵이 씨 주먹이 몇 개예요?!
  `);
  add('die.hunger', `
    - | [blank]… // [cry]굶어 죽었어요. 요즘 세상에.
    - | [blank]사인, 배고픔. // [sulk]야근할 때도 밥은 먹었어요.
    again2 | [rage]또 굶었어요! // 이 던전 복지 진짜 문제 있어요!
    again3 | [blank]{k}번째 아사예요. // [sulk]밥 어디 있는지 아는 분은 제보 바랍니다.
    lost | [cry]돌다가 굶었어요. // 길이 안 끝나요. 회의처럼요.
    close | [cry]국자가 있는데 밥이 없어서 죽었어요…
  `);
  add('die.lost', `
    - | [blank]시간 다 됐대요. // [sulk]육백 걸음이면 만보기도 화내요.
    - | [blank]…길을 잃었다고 나오네요. // [smug]잃은 게 아니라 안 찾은 거예요.
  `);
  add('verdict', `
    me90 | [rage]본인 과실 구십이요?! // 이의 있습니다!
    me90 | [shy]…구십은 좀 많지 않아요?
    me90 | [sulk]심사관 바꿔 주세요.
    me50 | [sulk]반반이요? // 저 반도 인정 못 해요.
    me50 vjelly | [sus]묵이 씨 반, 저 반이요? // 저는 맞기만 했는데요?
    vhunger leftrice | [sulk]굶은 게 제 탓이에요? // …밥 옆을 지나가긴 했네요.
    me100 | [blank]백 대 영. // [cry]제 이름이 이렇게 쓰이네요.
    me0 | [smug]영 퍼센트! 무과실! // 도장 주세요, 도장!
    me0 | [joy]무과실 나왔다! // [smug]이름값 했네요.
    you | [sus]{you}님 과실 {youpct}. // 구상권 청구합니다.
    you | [smug]보셨죠? {you}님 책임 인정됐어요.
  `);
  add('study', `
    - | [think]잠깐 눈 감고 방금 거 복기할게요. // 머릿속으로 {it}판 더 돌렸어요.
    - | [focus]지금 머릿속에서 {it}번 더 죽고 왔어요. // [smile]한결 낫네요.
    - | [think]방금 상상으로 {it}판 했는데요. // 상상 속에도 포크가 있더라고요.
    n5 | [think]지금까지 머릿속으로 {prac}판이에요. // [smug]저 은근히 노력파예요.
    first | [think]잠깐만요, 방금 뭐가 잘못됐는지 보고 올게요. // 머릿속 연습 {it}판.
  `);

  add('clear', `
    first | [blank]…… // [shock]어? // [joy]어어어어어!! 깼다!! 깼어요!!!
    first n8 | [blank]…… // [cry]깼어요… // [joy]{n}번 만에 깼다고요!!!
    first n1 | [blank]…? // [shock]네? 한 번에요? // [smug]…네. 계획대로예요.
    first lowhp | [scream]체력 {hp} 남기고!! // [joy]깼어요!! 살아서 깼어요!!!
    redo | [joy]또 깼다! // [smug]한 번은 운이고 두 번은 실력이에요.
  `);
  add('after.clear', `
    - | [smile]보세요, 이 국자. // [touched]…왜 눈물이 나지. 국자인데.
    - | [smug]최종 판정, 무과실. // [smile]도장은 제가 찍을게요. 쾅.
    pranks2 | [smug]{you}님이 장난을 {pranks}번이나 쳐도 깼어요. // [smile]…재밌었어요, 솔직히.
    helped | [smile]{you}님 제보 {hits}번 맞았어요. // [fluster]공동 명의로 해 드릴게요. 국자.
    cheers3 | [smile]{you}님 응원 {cheers}번. // [touched]손이 덜 떨렸어요. 진짜로요.
    deaths8 jellied | [cry]포크한테 {forks}번, 묵이 씨한테 {jellies}번… // [joy]다 이겼어요!
  `);
  add('end.win', `
    - | [smile]오늘 방송은 여기까지예요. // 사고 경위서는 아래에 붙여 둘게요.
    - | [smile]떡볶이 먹으러 갈게요. // 오늘 제 과실은… [smug]없었습니다.
  `);
  add('end.lose', `
    - | [blank]{n}번 했네요. // [sulk]오늘은 미결로 넘길게요. 미결이지 패배가 아니에요.
    - | [cry]국자는 다음에. // [smile]그래도 {pct}퍼센트까지는 갔어요. 봤죠?
  `);

  // --- 시청자에게 ---
  add('tip.trap.yes', `
    - | [think]거기요? // [focus]알겠어요, 피해 갈게요.
    - | [focus]제보 접수했습니다. 그 칸 안 밟아요.
    trusted | [smile]{you}님 제보면 믿죠. // 돌아갈게요.
    doubted | [sus]{you}님 말을 믿으라고요. // …이번만이에요.
    lied | [sus]지난번 그 제보, 거짓말이었던 거 알아요. // …그래도 한 번만 더 믿을게요.
  `);
  add('tip.trap.no', `
    - | [sus]함정이요? 증거 있어요?
    - | [sulk]멀쩡해 보이는데요. // 저 바닥 볼 줄 알아요.
    doubted | [sus]{you}님 신뢰도가 {rate}퍼센트예요. // 안 믿어요.
    lied | [sus]허위 제보 전력이 있으시잖아요.
    trusted | [think]음… {you}님 말이긴 한데. // [smug]이번엔 제 감을 믿을게요.
  `);
  add('tip.trap.known', `- | [smug]알아요, 알아. 거긴 이미 명함 교환했어요.
    - | [smile]거긴 저도 봐 둔 데예요. // [smug]우리 눈이 같네요.`);
  add('tip.way.yes', `
    - | [think]그쪽이요? // [focus]가 볼게요.
    - | [focus]좋아요, 방향 바꿀게요.
    trusted | [smile]{you}님 내비 켰습니다.
    doubted | [sus]거기 가면 뭐 있는데요. // …가긴 가요.
  `);
  add('tip.way.no', `
    - | [sulk]지금 제 길 가는 중이거든요.
    - | [smug]내비가 두 개면 사고 나요.
    doubted | [sus]지난번에 그 말 듣고 찔렸거든요.
    trusted | [think]평소엔 믿는데… // 여긴 제가 알아요.
  `);
  add('tip.way.far', `- | [think]거긴 아직 안 가 봐서 길을 몰라요.`);
  add('tipEnd.trap.good.on', `
    - | [shock]진짜였네? // [smile]{you}님, 고마워요. 기록해 둘게요.
    - | [smile]{you}님 제보 사실 확인. // 이제 신뢰도 {rate}퍼센트예요.
  `);
  add('tipEnd.trap.good.off', `
    - | [shy]…{you}님이 말한 데네요. // 들을걸.
    - | [sulk]{you}님, '거봐' 금지예요.
  `);
  add('tipEnd.trap.bad', `
    - | [sus]아무것도 없는데요? // {you}님, 허위 제보예요 이거.
    - | [rage]돌아갔잖아요! // 멀쩡한 칸을 돌아갔잖아요, {you}님!
    lied | [blank]또 없네요. // [sus]허위 제보 {lies}건. 장부에 있어요.
  `);
  add('tipEnd.way.good', `
    - | [smile]어, 이 길 괜찮은데요? // {you}님 센스 있다.
    - | [smile]{you}님 말 듣길 잘했다.
  `);
  add('tipEnd.way.bad', `
    - | [rage]이쪽이라면서요! // {you}님!!
    - | [sus]{you}님 따라갔더니 이렇게 됐어요. // 이거 구상권 청구할 거예요.
    trusted | [sulk]믿었는데… // [jito]{you}님, 저 좀 삐졌어요.
  `);
  add('tipEnd.way.late', `- | [shy]…{you}님 말대로 갈걸.`);
  add('prank.trap', `
    - | [sus]방금 무슨 소리 안 났어요? // {you}님?
    - | [sus]어디서 못질하는 소리가 나는데.
    pranker | [sus]{you}님 또 뭐 놨죠. // 채팅이 신났는데요, 지금.
  `);
  add('prank.dark', `
    - | [shock]어? // [scream]누가 두꺼비집 내렸어요! {you}님?!
    - | [shock]정전? // [rage]아니네. {you}님이네!
  `);
  add('prank.wake', `
    - | [shock]묵이 씨 왜 깼어요? // [scream]{you}님 뭐 했어요!!
  `);
  add('prank.nowake', `- | [sus]{you}님, 지금 깨울 묵이가 없어요. // 의도는 기록했습니다.`);
  add('gift', `
    - | [shock]어, 뭐 떨어졌는데? // [smile]{you}님, 간식이에요?
    hungry | [sparkle]밥! 밥이 왔어요! // [touched] {you}님은 은인이에요!
    pranker | [sus]{you}님이 간식을요? // …포크 밑에 있는 거 아니죠?
  `);
  add('cheer', `
    - | [smile]응원 들어왔다. // [focus]손 안 떨려요. 이제 안 떨려요.
    - | [fluster]…고마워요. // [determined]집중할게요.
    - | [smile]{you}님 덕분에 숨 좀 돌렸어요.
    pranker | [sus]함정 놓고 응원하고. // [smile]한 사람이 다 하네요.
    nerv | [cry]지금 딱 필요했어요, 그거. // [focus]후우.
  `);
  add('laugh', `
    dead | [rage]웃어요? 지금 웃어요? // {you}님 이름 적었어요.
    dead | [sulk]웃으세요, 웃으세요. // 저는 산재 신청할 거예요.
    dead laughs3 | [blank]{laughs}번째 웃음. // [sus]장부에 칸이 모자라요, {you}님.
    - | [sus]뭐가 웃긴데요. // 저 지금 진지해요.
    - | [giggle]…저도 좀 웃겼어요. // [focus]쉿.
  `);
  add('told', `
    helped !never | [sulk]네, 네. {you}님 말이 맞았어요. // 됐죠?
    never | [sus]{you}님 아무 말도 안 하셨는데요?
    lied | [rage]맞은 것보다 틀린 게 많거든요?!
  `);
  add('hello', `- | [smile]{you}님, 어서 오세요. // 지금 {n}번째 판이에요.`);
  add('huh', `- | [think]네? 채팅이 빨라서 못 읽었어요. // 왼쪽, 오른쪽, 함정, 화이팅 정도만 알아들어요.
    - | [shy]글씨가 작아서… // 짧게 써 주시면 읽어요.`);
  add('broke', `- | [smug]포인트가 모자라요, {you}님. // [giggle] 휴, 저는 살았네요.`);
  // --- 손길: 화면 속 머리를 쓰다듬거나 볼을 찔렀을 때 ---
  add('touch.pat', `
    - | [melt]…어, 왜요. // [shy]계속하셔도 되긴 하는데요.
    - | [melt]머리는 왜 쓰다듬어요. // …싫다고는 안 했어요.
    - | [fluster]헤드셋 삐뚤어져요! // [melt]…조금만이에요, 조금만.
    - | [touched]야근할 때 이런 거 해 주는 사람이 없었는데.
    !touch3 | [shock]지금 쓰다듬은 거예요? // [fluster]방송 중인데요?!
    touch3 | [melt]이러다 졸려요, 저.
    touch3 | [fluster]채팅, 캡처하지 마세요. // [melt]…아니 뭐, 한 장만.
    touch6 | [melt]오늘 과실은… // 없는 걸로 해요, 우리.
    touch6 | [touched]이 정도면 산재 아니고 복지예요.
    busy | [fluster]지금 던전 안이에요! // [melt]…한 번만 더요.
    busy | [melt]손이 안 떨려요. // [determined]이 상태로 갑니다.
    pranker | [jito]장난친 손으로 쓰다듬는 거죠, 이거. // [melt]…일단 넘어갈게요.
  `);
  add('touch.poke', `
    - | [shock]앗. // [jito]볼을 왜 찔러요.
    - | [fluster]거긴 볼이에요! 버튼 아니에요!
    - | [jito]눌러도 아무것도 안 나와요.
    - | [giggle]아, 간지러워요. // [focus]…방송 중입니다.
    touch3 | [sulk]벌써 몇 번째예요. // 볼에도 과실 비율이 있어요.
    touch3 | [rage]그만 눌러요! // [fluster]말랑한 건 저도 알아요!
    touch6 | [jito]이제 사고 접수합니다. // 피해 부위, 볼.
    busy | [shock]악! // [jito]포크인 줄 알았잖아요.
    pranker | [jito]{you}님은 손도 장난이네요.
  `);
  add('touch.call', `
    - | [smile]네, 여기요. 보고 있어요.
    - | [wink]부르셨어요? // 상담은 줄 서 주세요.
    - | [mischief]화면 너머로 손 흔드신 거 다 봤어요.
    touch3 | [giggle]알았어요, 알았어요. // 저 어디 안 가요.
  `);
  add('title', `
    fresh | [smile]방송 곧 켜요. // [wink]제목은 무과실인데 내용은 봐야 알아요.
    fresh | [mischief]거기, 처음 오셨죠? // 얼굴 기억해 둘게요.
    - | [determined]오늘은 국자 찾고 퇴근합니다.
    - | [yawn]하암… // [fluster]아직 마이크 안 켜졌죠?
    - | [think]저녁을 먹고 켤까요, 켜고 먹을까요.
    - | [jito]시작 버튼은 저기 있어요. // [smile]천천히 누르셔도 돼요.
    - | [giggle]머리 쓰다듬기는 무료예요. // [fluster]농담이에요. …무료는 맞아요.
    back | [sparkle]{you}님 오셨다! // [shy]…기다린 건 아니고요.
    veteran | [smug]국자 {wins}개 보유자입니다. // [wink]사인해 드릴까요?
  `);

  // --- 새 표정으로 하는 말 ---
  add('start', `
    - | [determined]도장 챙겼고, 패드 쥐었고. // 갑니다!
    !n1 | [wink]이번엔 진짜예요. // 지난번에도 진짜였지만요.
    n5 | [yawn]{n}번째… // [determined]아뇨, 안 졸려요. 갑니다.
  `);
  add('idle.calm', `
    - | [mischief]저기 어두운 데에 비밀 통로 있을 것 같지 않아요? // [blank]벽이네요.
    - | [giggle]방금 제 발소리에 제가 놀랐어요.
    - | [yawn]하암… // [fluster]아, 마이크 켜져 있죠. 못 들은 걸로 해 주세요.
    n5 | [yawn]눈이 좀 뻑뻑하네요. // [determined]한 판만 더. 딱 한 판만.
    cheers3 | [touched]{you}님 같은 분이 회사에 있었으면요. // [giggle]저 아직 다녔을지도 몰라요.
    laughs3 | [jito]지금 또 웃었죠. // [giggle]…저도 웃겨요, 사실.
  `);
  add('idle.nerv', `
    - | [plead]거기 계신 거 맞죠? // 대답만 해 주세요. 대답만.
    lowhp | [plead]포크 씨들, 오늘만 봐주세요. // 내일 혼낼게요, 내일.
  `);
  add('trap.fork', `
    - | [dazed]눈앞에 별이 보여요. // [jito]포크 모양 별이요.
  `);
  add('bonk', `
    - | [dazed]어질어질해요… // [sulk]묵한테 맞고 어질어질한 사람 처음이죠?
  `);
  add('take', `
    gift cheerer | [sparkle]{you}님 선물! // [fluster]…좋아하는 티 너무 났나요?
    rice | [sparkle]주먹밥이다! // [melt]아직 따뜻해요.
  `);
  add('goal', `
    - | [sparkle]반짝인다! // [determined]저거예요. 저거 가지러 왔어요.
  `);
  add('hope', `
    - | [sparkle]오늘 되는 날인가 봐요. // [fluster]아, 말했다. 취소요, 취소.
  `);
  add('cheer', `
    - | [sparkle]방금 힘 났어요. // 봐요, 등이 펴졌어요.
    cheers3 | [fluster]자꾸 응원하시면요, // 지면 미안하잖아요. [determined]이길게요.
    cheerer | [touched]{you}님은 늘 거기 있네요. // [smile]든든해요.
  `);
  add('gift', `
    cheerer | [touched]이러면 제가 {you}님한테 약해지는데. // [giggle]이미 약해요.
  `);
  add('broke', `- | [mischief]잔액 부족이래요. // [giggle]오늘 장난은 영업 끝.`);
  add('verdict', `
    me90 | [plead]조금만 깎아 주시면 안 돼요? // 십 퍼센트만요.
    me100 | [dazed]전부 제 탓이래요. // [jito]도장이 저를 배신했어요.
    me0 | [sparkle]무과실! // [giggle]이 맛에 방송하죠.
  `);
  add('die.fork', `
    again3 | [dazed]{who} 씨, // [jito]이제 주소도 외웠어요.
    close | [plead]방금 거 취소 안 돼요? // [cry]국자 코앞이었는데요.
  `);
  add('after.clear', `
    - | [sparkle]국자다, 내 국자! // [melt]오늘은 안고 잘 거예요.
    - | [touched]끝까지 봐 줘서 고마워요. // [fluster]두 번은 말 안 해요.
  `);
  add('end.win', `
    - | [wink]오늘의 결론, 무과실. // [giggle]이의 신청은 안 받아요.
  `);
  add('end.lose', `
    - | [yawn]오늘은 여기까지. // [shy]내일도… 오실 거죠?
    - | [jito]국자는 도망 안 가요. // [determined]저도 포기 안 하고요.
  `);

  // --- 자주 걸리는 상황은 넉넉하게 ---
  add('hungry', `
    - | [nervous]지금 배에서 난 소리, 던전 효과음 아니에요.
    - | [think]저녁을 언제 먹었더라. // [cry]안 먹었네요.
    - | [plead]주먹밥 하나만 나와라. 하나만.
    - | [focus]배고픔은 과실에 안 들어가요. // [nervous]안 들어가죠?
    - | [cry]벽돌이 인절미로 보여요.
    nofood | [nervous]가방 열어 봤는데요. // [blank]닫았어요.
    nofood leftrice | [cry]아까 지나친 주먹밥 생각나요. // 잘 지내겠죠.
    nofood n3 | [sulk]장 보는 것도 실력이라던데. // 저는 장을 안 봤네요.
    n3 | [nervous]밥때예요. 밥때 놓치면 큰일 나요. 아까 봤잖아요.
    lasthunger | [nervous]또 이 시간이네요. // [focus]이번엔 진짜 밥부터.
  `);
  add('starve', `
    - | [blank]눈앞이 흐려요. // [plead]국물만이라도 주세요.
    - | [scream]체력이 줄어요! 가만히 있는데 줄어요!
    - | [nervous]지금부터는 정신력이에요. // [cry]정신력도 배고파요.
    - | [shy]…벽을 잠깐 핥아 볼까요. // [focus]안 해요. 안 했어요.
    - | [rage]사람이 굶는데 국자가 무슨 소용이에요!
    again2 | [cry]이러다 냄비 쓰고 냄비밥 되겠어요.
    n5 | [blank]이 느낌 알아요. // 곧 끝나는 느낌이에요.
  `);
  add('die.hunger', `
    - | [cry]주먹밥… // 다음 생엔 편의점 옆에서 태어날게요.
    - | [blank]국자를 찾다가 밥을 못 먹은 사람. // [sulk]비석에 그렇게 써 주세요.
    - | [rage]던전에 식당 하나 없는 게 말이 돼요?!
    - | [sulk]배고파서 진 건 진 게 아니에요. // 업무 외 재해예요.
    again2 | [cry]아까도 이랬는데. // [sulk]저 왜 안 배웠죠.
    again3 | [cry]{k}번째 굶었어요. // [rage]이건 던전이 아니라 단식원이에요!
    again3 | [blank]사인, 동일. // [sulk]복사해서 붙여 주세요.
    again5 | [blank]… // [sulk]굶는 데는 이제 제가 전문가예요.
    lost | [blank]같은 방을 네 번 봤어요. // [cry]네 번 다 밥이 없었어요.
    close | [scream]코앞이었어요! // [cry]국자로 밥을 푸려고 했단 말이에요!
    close again2 | [cry]한 입만 있었으면 됐어요. 한 입만.
  `);
  add('eat', `
    - | [smile]음. // [joy]맛있다!
    - | [smile]간이 딱 맞네요. // [think]누가 만들었을까요, 던전에서.
    - | [smug]밥 먹고 일하자는 주의예요, 저는.
    - | [smile]한 입에. // [shy]…누가 봤어요?
    - | [smile]탄수화물 최고. // [focus]다시 일할게요.
    hungry | [cry]살았다… // [smile]이 주먹밥은 제가 평생 기억할게요.
    hungry | [joy]밥이다, 밥! 밥!!
    hungry | [smile]배에서 박수 소리 났어요. 들었죠?
    n5 | [smug]이제 먹을 건 먹고 다녀요. // 이런 게 성장이죠.
    lasthunger | [smug]봤죠? 이번엔 먹었어요. // 저 배우는 사람이에요.
  `);
  add('bonk', `
    - | [ouch]어욱! // [sulk]부드러운데 아파요. 제일 기분 나쁜 종류예요.
    - | [rage]지금 박았죠?! 박은 쪽이 과실이에요!
    - | [ouch]악! // [cry]얼굴에 묵 묻었어요.
    - | [scream]묵이 씨, 거리 유지요! 거리!!
    - | [rage]블랙박스 있으신 분!
    again2 | [sulk]또 때렸어요. // [rage]또!!
    lowhp | [cry]그만해요. 저 이제 {hp}밖에 없어요.
    n5 | [blank]이제 맞아도 놀랍지가 않아요. // [rage]아프긴 해요!
  `);
  add('chase', `
    - | [shock]어, 눈 마주쳤다. // [scream]왜 와요!
    - | [scream]묵이 떴어요! 묵이 떴어요!
    - | [nervous]천천히 걸으면 모를 거예요. // [scream]아네!!
    - | [scream]저 맛없어요! 저 진짜 맛없어요!
    - | [focus]뛰지 말고 걸어서. // [scream]뛰어!
    again2 | [cry]묵이 씨, 우리 아까 얘기 끝났잖아요!
    again2 | [scream]왜 저만 쫓아와요!
    lowhp | [scream]지금은 안 돼요! 체력 {hp} 남았어요!
    n5 | [sus]이제 발소리만 들어도 알아요. // [scream]왔다!!
  `);
  add('escape', `
    - | [smug]봤어요? 방금 그 코너. // [shy]반은 운이었어요.
    - | [smile]안 와요. 이제 안 와요. // [nervous]…안 오죠?
    - | [shy]심장에서 냄비 두드리는 소리 나요.
    lowhp | [cry]살았어요. 간신히 살았어요.
  `);
  add('spot.sure', `
    - | [smug]거기 있는 거 다 보여요.
    - | [focus]앞에 함정. // [smug]시시하네요.
    - | [sus]안녕하세요. // [smug]안 밟을 거예요.
    n3 | [smug]이제 함정이 먼저 보여요. 눈이 뜨였어요, 눈이.
  `);
  add('spot.sus', `
    - | [think]저 타일만 유난히 깨끗해요. // [sus]수상해.
    - | [sus]저 칸, 뭔가 숨기고 있어요.
    - | [sus]느낌이 안 좋아요. // [focus]돌아가 볼까요.
    n3 | [sus]저렇게 생긴 바닥, 제가 좀 알아요.
  `);
  add('pin', `
    - | [rage]비켜요! // [smile]…비켰네요. 감사합니다.
    - | [smug]밀대는 원래 미는 거예요.
    - | [focus]얍. // [smug]묵이 묵사발 됐네요.
  `);
  add('toss', `
    - | [nervous]식사하세요, 묵이 씨! // [focus]지금이에요, 지금.
    - | [cry]제 점심이었는데! // [focus]목숨값이에요.
  `);
  add('verdict', `
    me80 vhunger | [rage]굶긴 건 던전인데 왜 제가 팔십이에요!
    me80 vhunger | [sulk]도시락 안 싸 온 죄래요.
    me80 vhunger | [blank]팔십. // [sulk]학교 다닐 때나 받고 싶던 점수네요.
    me80 vhunger | [sus]심사관님 점심 드셨죠. // 먹은 사람은 몰라요, 이거.
    me50 vjelly | [rage]맞은 사람이 반을 물어요?!
    me50 | [sulk]오십. // 반만 억울하면 되나요, 그럼.
    me90 | [shock]구십?! // [sulk]그럴 거면 남은 십도 주지 그래요.
    me90 | [shy]알고 밟은 건 맞는데요. // [sulk]바빴다고요.
    me50 | [smug]반이면 이긴 거예요. // [sulk]…아닌가요?
    me0 | [joy]보셨죠! 영! // [smug]액자에 넣을게요.
    me100 | [cry]백이요? 백?! // [blank]만점이네요. 만점.
  `);
  add('near', `
    - | [focus]말 안 할게요. // [nervous]숨도 안 쉴게요.
    - | [nervous]손에 땀나요. // [focus]패드 안 놓쳤어요. 괜찮아요.
    - | [scream]거의 다 왔어요! // [nervous]아, 소리 지르지 말걸.
  `);
  add('goal', `
    - | [nervous]저기 있다. 저기 있어요. // [focus]아는 척하지 마세요. 도망가요.
    lastclose | [focus]또 보네요, 국자 씨. // [smug]오늘은 같이 가요.
    n5 !first | [cry]드디어 또 보인다. // [focus]이번엔 놓치면 안 돼요.
  `);
  add('trap.fan', `
    - | [shock]앗, 등불! // [sulk]방금 켰는데.
    - | [blank]…깜깜. // [nervous]다들 거기 있죠?
    - | [rage]누가 던전에 선풍기를 틀어 놔요! 전기세 안 무서워요?
    - | [nervous]시원하긴 하네요. // [cry]하나도 안 보이고요.
    - | [shock]앗, 바람! // [sulk]머리 방금 정리했는데.
    again2 | [sulk]{who} 씨는 약풍이 없어요?
    again3 | [blank]{who} 씨한테 또 불 꺼졌어요. // [sulk]이제 안 놀라요. 안 놀라는데 어두워요.
    again5 | [sus]{who} 씨 코드 어디 꽂혀 있어요. // [rage]뽑게.
  `);
  add('oil', `
    - | [focus]불 밝히고. // [smile]이제 좀 사람 사는 데 같네요.
    - | [smug]기름 보충. 정비 이력도 남겨 둬요.
  `);
  add('told', `
    helped | [shy]…두 번이나 맞히셨으니까 이번은 인정할게요.
    !never | [rage]지금 그 말 하려고 기다렸죠!
    - | [sulk]'거봐'는 과실 비율에 안 들어가요.
    !never | [blank]들었어요. 못 들은 걸로 할게요.
  `);
  add('laugh', `
    - | [sulk]웃음소리 여기까지 들려요.
    - | [rage]집중하는데 웃으면 어떡해요! // [shy]…뭐가 웃겼는데요?
    dead | [rage]사람이 쓰러졌는데 자음만 치고 계시네요!
    dead | [cry]웃지 마요… // [sulk]진짜 아팠단 말이에요.
    dead | [sus]지금 웃음, 위자료에 넣을게요.
  `);
  add('tipGive', `
    - | [think]길이 여기뿐인데요. // [nervous]…밟아 볼게요. 살살.
    - | [sus]{you}님이 막은 칸 말고는 길이 없어요. // [focus]가 봅니다.
    lied | [sulk]돌아갈 데가 없잖아요. // [focus]그냥 밟을래요.
    trusted | [nervous]{you}님, 미안해요. 여기밖에 없어요.
  `);
  add('tip.way.no', `
    soon | [sulk]방금 하나 들어드렸잖아요. // 이번엔 제 차례예요.
    soon | [smug]훈수는 한 번에 하나씩이요. 번호표 뽑으세요.
    soon | [sus]{you}님이 하실 거면 패드 드릴까요? // [sulk]안 드려요.
    - | [focus]잠깐만요, 이쪽에 뭐가 있는 것 같아서.
    - | [sulk]거기 말고요. // 제 발이 이쪽이래요.
  `);
  add('tip.way.yes', `
    - | [smile]아, 저쪽. // [focus]갈게요.
    - | [focus]안내 시작합니다. // [smug]이거 한번 해 보고 싶었어요.
    lied | [sus]함정 있는 거 아니죠? // …믿고 갑니다.
  `);
  add('study', `
    mindwin | [smug]상상 속에서는 벌써 {mw}번 깼어요. // [sulk]현실이 문제네요.
    mindwin | [smile]머릿속에서 {mw}판 이겼어요! // [think]그 기분 그대로 가면 돼요.
    mindwin n5 | [smug]상상 속의 저는 벌써 {mw}승이에요. // [focus]이제 몸이 따라올 차례예요.
    - | [cry]상상인데 왜 배고프죠.
    - | [think]{it}판. // [smug]전부 상상이니까 과실은 없는 걸로 할게요.
  `);
  // --- 엿에 붙어 있는 동안 ---
  add('stuck', `
    - | [sulk]또 붙었어요.
    - | [nervous]당기면… 늘어나요. 늘어나기만 해요.
    - | [blank]신발 두고 갈까요.
    - | [rage]놔요! 놓으라고요!
    - | [sulk]이거 명절에 먹던 거 맞아요?
    - | [cry]한 발 떼면 다른 발이 붙어요.
    - | [focus]영차. // [sulk]…영차가 안 되네요.
    - | [blank]저는 이제 바닥의 일부예요.
    - | [sus]{who} 씨, 이건 감금이에요.
    hungry | [cry]배고픈데 발밑에 엿이 있어요. // [shy]…안 먹어요.
    chased | [scream]지금은 아니잖아요! 지금은!
  `);
  add('trap.taffy', `
    - | [shock]어어. // [sulk]바닥이 저를 좋아하네요.
    - | [shock]쩍, 하는 소리 들었어요? // [blank]제 발이에요.
    - | [sulk]엿이요? 던전에요? // [rage]합격 기원이에요, 뭐예요!
    knew | [shy]알아요. 여기 엿 있는 거. // [sulk]발이 말을 안 들었어요.
    known | [sulk]{who} 씨네 엿 맛집이네요. 또 왔어요.
    again3 | [blank]{who} 씨. {k}번째예요. // [sulk]쿠폰 다 찍었어요.
    again3 | [rage]{who} 씨는 장사 접으세요!
  `);
  add('trap.fork', `
    hid | [ouch]앗 따가! // [sus]방금 바닥이 저 찔렀어요. 다들 봤죠.
    hid | [ouch]꺅! // [rage]안내문 하나 없이!
    known | [ouch]아야! // [sulk]수첩에 적어 놨는데. 수첩을 안 봤네요.
    known | [ouch]으윽. // [shy]아는 얼굴이에요. 하필.
    knew | [ouch]악! // [shy]지름길인 줄 알았어요.
    knew | [ouch]아야. // [blank]눈은 봤는데 발이 못 봤어요.
    again3 | [ouch]악! // [sulk]{who} 씨는 저만 기다리나 봐요.
    again5 | [blank]{k}번째 {who} 씨. // [cry]이제 안부 인사 같아요.
    lowhp | [ouch]아! // [nervous]체력 {hp} 남았어요. 이제 진짜 조심할게요.
  `);
  add('pass', `
    - | [smug]{who} 씨 안녕하세요. // 저는 오늘 바빠서 이만.
    - | [focus]발끝으로. 발끝으로. // [smile]{who} 씨 통과.
    - | [smug]같은 데서 또 당하면 전문가가 아니죠.
    again2 | [smug]{who} 씨, 저 이제 거기 안 밟아요.
    again3 firstpass | [smile]처음으로 {who} 씨를 그냥 지나갔어요. // [shy]뿌듯하다.
    again3 | [focus]{who} 씨 구간. // [smug]눈 감고도 피해요.
    lowhp | [nervous]{who} 씨, 지금은 안 돼요. // [smile]…지나갔다.
  `);
  add('wander', `
    - | [think]왼쪽 벽을 짚고 가면 된다던데. // [blank]짚고 갔더니 제자리네요.
    - | [sulk]던전이 저를 놀리는 것 같아요.
    - | [think]잠깐, 지도를 거꾸로 봤나. // [shy]지도가 없네요.
    - | [blank]이 방 가구 배치까지 외웠어요.
    - | [sus]길이 움직이는 거 아니에요? // [shy]…아, 제가 움직이는 거죠.
    never | [think]누가 방향 좀 알려 주시면. // [smug]참고만 할게요. 참고만.
  `);
  add('dark', `
    - | [shock]앗, 깜깜. // [focus]괜찮아요. 눈 감고도 갈 수 있어요. [nervous]눈 떴는데 똑같네요.
    - | [nervous]기름 아낄걸. // 아까 왜 켜 놨지.
    - | [nervous]손전등 앱 없어요? // [blank]아, 저 냄비 쓰고 있죠.
  `);
  add('start', `
    lasthunger | [focus]오늘 목표, 국자 말고 주먹밥. // [smug]국자는 디저트예요.
    lasthunger | [sus]이 던전 어딘가에 밥이 있어요. // [focus]냄새로 찾을게요.
    lasthunger | [smile]밥 먹었어요? // [focus]저는 이제 먹으러 가요.
    lasthunger | [think]길을 짧게 가든가, 밥을 줍든가. // [focus]둘 다 할게요.
    lasthunger n5 | [sulk]배고픈 건 이제 그만할래요. // [focus]빨리 갈게요, 이번엔.
    lastfork | [focus]바닥만 볼게요. // [smug]풍경은 다음에 봐요.
    lastfork | [sus]아까 그 포크 자리, 똑똑히 기억해요.
    lastclose | [focus]국자 손잡이까지 봤잖아요. // 이번엔 잡아요.
    !n1 | [smile]자, {n}번째 접수. // [focus]들어갑니다.
    - | [focus]심호흡. // [smile]하나, 둘. 가요.
    n5 | [smug]이쯤 되면 던전이 저한테 익숙해질 때도 됐어요.
    n8 | [focus]{n}번째. // [smile]안 질려요? 저는 안 질려요.
  `);
  add('goal0', `
    - | [smile]오늘 들어온 사건은 '{map}'. // [focus]국자 하나만 찾으면 퇴근이에요.
    - | [think]'{map}'(이라/라)… // [smug]이름부터 사고 날 것 같죠? 저는 안 나요.
    - | [smile]'{map}' 갑니다. // [think]조작법은… 해 보면 알겠죠.
    back | [smug]오늘은 '{map}'(이에요/예요). // [smile]지난번보다 잘할 거예요. 배운 게 머리에 남아 있거든요.
    veteran | [smile]국자 {wins}개 모았고요. // [focus]다음은 '{map}'에 있대요.
  `);
  add('hope', `
    - | [smile]어, 길이 풀리는 느낌. // [focus]계속 갈게요.
    hurt | [focus]좀 다쳤는데 괜찮아요. // [smile]자리는 좋아요.
    lasttry | [smile]아까보다 멀리 왔죠, 우리? // [focus]쉿. 가요.
  `);
  add('dread', `
    - | [sus]조용한데 등이 서늘해요. // [nervous]이런 예감은 꼭 맞던데.
    - | [nervous]지금 돌아가기엔 늦었겠죠?
    hungry | [nervous]배고픈데 길도 이상해요. // 하나만 해요, 하나만.
    lowhp | [nervous]체력 {hp} 가지고 여긴 좀 아닌 것 같아요.
  `);
  add('clear', `
    - | [blank]…… // [shock]손에 뭐가 있어요. // [joy]국자다!! 국자예요!!!
    - | [scream]으아아아!! // [joy]잡았어요!! 제가 잡았어요!!
    - | [shock]잠깐, 끝이에요? // [joy]끝났다!! 이겼다!!!
    first | [blank]… // [joy]꺄아아아!! 봤어요?! 다들 봤어요?!
    first n5 | [cry]드디어… // [joy]드디어!! {n}번 만에!!!
    first lowhp | [scream]{hp}!! 체력 {hp}!! // [joy]살아서 국자 들었어요!!!
    n1 | [shock]어? // [joy]한 번에!! // [smug]안 놀란 척할게요.
  `);
  add('after.clear', `
    - | [joy]국자 들고 사진 한 장만요! // [shy]눈 감은 거 아니죠?
    - | [smile]반짝반짝해요. // [think]그런데 이걸로 뭘 푸죠?
    - | [smug]오늘 사고 원인은 전부 던전이고요. // [smile]해결은 제가 했습니다.
    - | [shy]목이 다 쉬었어요. // [smile]그래도 이 맛에 게임하는 거죠.
    n5 | [smile]{n}번 만이에요. // [shy]포기 안 하길 잘했다.
    pranked | [sus]{you}님, 방해했는데도 깼죠. // [smug]사과는 채팅으로 받을게요.
    never !pranked !cheers3 !laughs3 | [smile]{you}님, 조용히 봐 주셔서 고마워요. // [shy]조용해서 더 떨렸어요.
    doubted | [smug]{you}님 말 안 듣길 잘했죠. // [smile]농담이에요. 반만.
  `);
  add('end.win', `
    - | [smile]다들 조심히 들어가세요. // [smug]바닥 보고요.
    - | [smile]여기까지 할게요. // [shy]…오늘 재밌었어요.
    - | [smug]무과실 방송, 오늘도 무과실로 마칩니다.
    - | [smile]경위서 쓰고 잘게요. // [think]사망 횟수는… 작게 쓸게요.
    n8 | [blank]다리에 힘이 없어요. // [smile]좋은 쪽으로요. 안녕히 주무세요.
  `);
  add('end.lose', `
    - | [sulk]오늘은 던전이 이긴 걸로 해 줄게요. // [smug]한 번만이에요.
    - | [smile]머릿속 연습은 남으니까요. // [focus]다음 방송의 저는 더 세요.
    lastclose | [cry]코앞이었는데… // [focus]내일 다시 와요. 꼭 와요.
  `);
  add('verdict', `
    me70 | [sulk]전에 당한 데라고 칠십이래요. // 기억력도 과실이에요?
    me70 | [shy]아는 함정이긴 했어요. // [sulk]아는 거랑 피하는 건 다르거든요.
    me70 | [rage]칠십이요?! // [sulk]초범 때는 무과실이었잖아요.
    me70 | [smug]아직 삼십은 제 편이에요.
    me50 vhunger | [sulk]불도 꺼졌는데 반이나 제 탓이에요?
    me50 vhunger | [shy]반은 인정할게요. 밥은… 제가 못 찾은 거니까.
    me50 vjelly | [sulk]묵이 씨는 왜 조사 안 받아요?
    me50 vjelly | [rage]들이받은 쪽이 누군데요!
  `);
  add('told', `
    never | [think]뭐가 거봐예요? // [smug]아직 아무 말 안 하셨잖아요.
    never | [sus]예언도 안 하고 거봐부터 하는 분은 처음이에요.
  `);
  add('die.fork', `
    known !knew | [blank]… // [shy]수첩에 있는 자리인데. 수첩을 넘기다가 그만.
    known !knew | [cry]어디서 본 자리다 했어요. // [sulk]한 발만 빨리 생각날 것이지.
    known !knew | [rage]분명히 외웠는데! // [shy]…옆 칸을 외웠나 봐요.
    known !knew wasdark | [cry]불만 켜져 있었어도! // [sulk]이건 조명 팀 과실이에요.
    knew | [blank]… // [shy]알면서도 가는 길이 있어요. // [sulk]근데 여긴 아니었네요.
    knew | [cry]딱 한 칸이었는데. // [sulk]한 칸만 옆으로 갔으면 됐는데.
    knew | [blank]지름길이 비싸네요. // [cry]통행료가 목숨이에요.
    - | [blank]…… // [sulk]잠깐만요. 누워 있을게요.
    - | [blank]포크 하나에 넘어갔어요. // [cry]저 이렇게 약한 사람이었어요?
  `);
  add('die.hunger', `
    - | [blank]… // [sulk]제 유언이 꼬르륵이에요.
    - | [cry]발은 멀쩡한데 배가 졌어요.
    hurt | [cry]다친 데보다 배고픈 게 더 아팠어요.
    again3 | [blank]또 밥이에요. // [focus]포크도 묵도 아니고 밥이요.
  `);
  add('die.jelly', `
    - | [blank]… // [sulk]말랑한 거에 맞았는데 왜 이렇게 아파요.
    again2 | [cry]묵이 씨 또요. // [rage]저 묵 끊을 거예요! 진짜로!
    - | [cry]뒤에서 오는 건 반칙이잖아요… // [sulk]앞에서 왔나? 아무튼요.
  `);
  add('after.clear', `
    deaths8 !jellied | [cry]포크한테만 {forks}번… // [joy]그래도 제가 이겼어요!
  `);
  add('verdict', `
    melow | [smug]절반도 안 되네요. // 이 정도면 무과실이라고 부르죠, 우리.
    melow | [smile]많이 깎였다! // [sulk]영까지 깎아 주시지.
    melow | [think]조금은 제 탓이라는 거죠. // [sulk]조금만요. 아주 조금.
  `);
  add('trap.smell', `
    - | [think]누가 고기 굽나? // [cry]안 굽네요. 냄새만 굽네요.
    - | [sulk]배고픈 사람 앞에서 이러는 거 아니에요.
    - | [shy]침 고였어요. // [focus]안 삼켰어요. 삼켰어요.
    again2 | [sulk]{who} 씨, 냄새만 풍기지 말고 한 점 주세요.
    again3 | [rage]{who} 씨 {k}번째예요! // [cry]고기는 언제 나와요!
    known | [blank]알아요. 고기 없는 거. // [cry]알아도 배고파요.
  `);
  // --- 굶어서 세 번 연속 지면 수첩을 찢음 ---
  add('tear', `
    - | [blank]세 번 연속으로 굶었어요. // [sus]잠깐, 이 수첩이 범인 아니에요? // [rage]에잇! 찢을래요!
    - | [think]아는 길만 돌다가 자꾸 굶잖아요, 저. // [rage]이 수첩, 폐기합니다! // [shy]…아, 속 시원하다.
    - | [sus]수첩에 밥 얘기가 한 줄도 없어요. // [rage]이런 수첩은 필요 없어요! // [focus]처음부터 다시 적을게요.
    tipped | [rage]수첩 찢었어요! // [smile]{you}님 제보는 따로 챙겨 뒀고요. // [focus]길은 처음부터 다시 볼게요.
    torn2 | [blank]수첩을 또 찢었네요. // [sulk]종이 아깝게. // [focus]이번엔 밥 있는 데부터 적을게요.
  `);
  TD.LINES = T;
});
