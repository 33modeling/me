// Local extractive question answering. The public profile is the only document corpus.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const open = byId('profileChatOpen');
  if (!open || !window.HTMLDialogElement?.prototype.showModal) return;

  const korean = document.documentElement.lang.startsWith('ko');
  const local = (ko, en) => korean ? ko : en;
  const read = (node, selector) => node.querySelector(selector)?.textContent.trim().replace(/\s+/g, ' ') || '';
  const list = (node, selector) => [...node.querySelectorAll(selector)];
  const labels = {
    introduction: local('소개', 'Profile'), experience: local('경력', 'Experience'),
    awards: local('수상', 'Awards'), patents: local('특허', 'Patents'),
    research: local('논문', 'Papers'), talks: local('발표', 'Talks'), contact: local('연락처', 'Contact'),
    'product-coverage': local('기사·영상', 'Media'), other: local('인증', 'Certification')
  };

  // Normalize common Korean particles and alternate names in both languages.
  const aliases = [
    [/ai\s*vision\s*inside|(?:ai\s*)?비전\s*인사이드|냉장고|refrigerators?|\bfridges?\b|패밀리허브|family\s*hub/g, 'visioninside'],
    [/sr[\s-]*gcl/g, 'srgcl'], [/wi[\s-]*fi/g, 'wifi'], [/m[.]?ax\s*(?:alliance|얼라이언스)/g, 'alliance'],
    [/post[\s-]*training|사후\s*학습/g, 'posttraining'], [/자기\s*진화|self[\s-]*evolving/g, 'selfevolving'],
    [/스마트\s*tv|smart\s*tv/g, 'smarttv'], [/신선식품|가공식품|식재료|식품|foods?/g, 'food'],
    [/빅스비/g, 'bixby'], [/가우스/g, 'gauss'], [/제미나이/g, 'gemini'], [/갤럭시/g, 'galaxy'],
    [/이미지\s*확장|사진\s*확장/g, 'outpainting'], [/추천|recommendations?/g, 'recommendation'],
    [/에이전트|agentic|agents?/g, 'agent'], [/피지컬/g, 'physical'], [/인식|recogniz\w*/g, 'recognition'],
    [/데이터/g, 'data'], [/그래프/g, 'graph'], [/카메라/g, 'camera'], [/위치/g, 'location'],
    [/삼성(?:전자)?/g, 'samsung'], [/김민수(?:님)?|minsoo\s*kim/g, 'minsoo']
  ];
  function tokenize(text) {
    let normalized = text.normalize('NFKC').toLowerCase();
    for (const [pattern, key] of aliases) normalized = normalized.replace(pattern, ' ' + key + ' ');
    const words = normalized.match(/[a-z0-9]+|[가-힣]+/g) || [];
    return words.map(word => word.replace(/^([가-힣]{2,}?)(?:으로|에서|에게|에는|관련|인가요|인가|이란|이야|까지|부터|했나요|하세요|했어|하는지|하나요|야|은|는|이|가|에|의|로|를|을|와|과|도|나|요)$/, '$1'))
      .filter(word => word.length > 1);
  }

  // Intent examples supply vocabulary that may not occur in a record heading.
  const topics = {
    current: '현재 지금 요즘 소속 근무 직무 회사 직장 직책 하는일 어디서 어디 회사명 직업 소속기관 일하세요 근무지 담당 연구분야 current currently now today presently employer affiliation position job working works',
    previous: '이전 과거 전에 경력 이력 예전 프로젝트 previous previously past before earlier prior history career experience background',
    joined: '입사 입사일 합류 입사시기 입사년도 join joined joining hired',
    awards: '수상 수상한 수상경력 수상내역 상훈 상장 award awards prizes prize recognitions win won honors',
    patents: '특허 특허권 등록 출원 발명 특허등록 patent patents invention inventions grants filings granted',
    research: '논문 저서 학회 게재 출판 논문집 paper papers article publications publication published publish',
    talks: '발표 발표한 강연 행사 세션 강의 컨퍼런스 talk talks speaker spoke speaking speech conference session presentations presentation present presented',
    contact: '연락 연락처 메일 연락하려면 이메일 미팅 예약 줌 깃허브 링크드인 contact email mail meeting reach book schedule github linkedin scholar zoom',
    media: '기사 보도 영상 광고 인터뷰 취재 video videos interview interviews coverage press media',
    intro: '소개 인물 프로필 누구 누군가요 소개해줘 누구인가요 introduce profile bio biography'
  };
  const kinds = {awards:'awards', patents:'patents', research:'research', talks:'talks', media:'product-coverage'};
  const filler = new Set(tokenize(
    'minsoo kim mr samsung electronics research center ai he his she your has had does did have that this there those these are was were the who when where how what why which ' +
    'you can could please me about something tell more details explain give and or to for on it in of is at by as related associated from any some list all many much total number latest newest recent ' +
    'get earned been do work worked with role roles projects project involved include includes start started doing study studies focus summarize achievements results accomplishments' +
    ' 김민수 님의 관련된 대한 대해 보여줘 알려줘 알려주세요 알려주실 소개해 설명해 설명해주세요 설명해줘 자세히 더보기 자세하게 하고 분야 이야기 시기 얼마 어떻게 언제 무엇 무슨 어떤 뭐야 뭐예요 있나요 있나요 했어요 했어 있습니까 알려 줄래 줄 수 있을까요 총 몇개 몇건 인가요 경력 내용 개야 몇건이야 몇개야 개수 몇개인가요 최근 최신 대표 대표적 대표적인 주요 관련 성과 알려주시겠어요 맡은 맡았나요 역할 기간 연구 업무 기술 프로젝트 개발 일하나요 중인 분야 참여 했나요 있나요 그때 당시 받은 받았나요 활동 했던 있는 분야 정리 요약 정리해줘 ' +
    '일하나요 하세요 뭐해 하나요 하는 일이 일은 일을 어떻게 리서치 진행 발표했어 입사한 내역 권수 편인가요 건인가요 개야 상을 에서 소식 자세히 있나요 ' +
    'then him show most topics topic active interested interests areas area specializes registered filed hold holds covers cover given highlights overview'
  ));
  const topicWords = new Map();
  for (const [name, words] of Object.entries(topics)) {
    for (const word of tokenize(words)) topicWords.set(word, name);
  }

  function indexProfile() {
    const documents = list(document, 'main .ledger-row[id], .patent-family[id], .coverage-card[id], #certification-1, #prototype').map(node => {
      const id = node.id;
      const section = node.closest('main > section')?.id || 'other';
      const title = read(node, ':scope > strong, .pf-title, h4, h3, #prototype-name');
      const period = read(node, ':scope > span:first-child, time, .pf-date');
      const role = read(node, '.career-role-label');
      const facts = list(node, '.career-detail > ul > li, .award-detail dd, .pf-body > p, :scope > p, .certification-detail > p, #prototype-summary')
        .map(el => el.textContent.trim().replace(/\s+/g, ' '));
      const venue = read(node, ':scope > strong + span, .coverage-meta > span');
      const links = list(node, '.career-results a').map(a => a.hash.slice(1));
      const keywords = [title, title, title, period, role, venue, ...facts, read(node, '.career-affiliation'), read(node, '.pf-regs')];
      return {node, id, section, title, period, role, facts, venue, links, words:tokenize(keywords.join(' '))};
    });
    const records = new Map(documents.map(row => [row.id, row]));
    const frequencies = new Map();
    for (const row of documents) {
      for (const word of new Set(row.words)) frequencies.set(word, (frequencies.get(word) || 0) + 1);
    }
    // Unit-length TF-IDF vectors. Cosine comparison uses sparse dot products.
    function vector(words) {
      const values = new Map();
      for (const word of words) values.set(word, (values.get(word) || 0) + 1);
      for (const [word, count] of values) {
        const weight = Math.log((documents.length + 1) / (1 + (frequencies.get(word) || 0))) + 1;
        values.set(word, (1 + Math.log(count)) * weight);
      }
      const magnitude = Math.hypot(...values.values());
      for (const [word, value] of values) values.set(word, value / magnitude);
      return values;
    }
    function similarity(a, b) {
      let score = 0;
      for (const [word, value] of a) score += value * (b.get(word) || 0);
      return score;
    }
    for (const row of documents) row.vector = vector(row.words);

    const result = (text, ...ids) => ({text, ids:ids.filter(id => byId(id))});
    const lead = id => read(byId(id), '.section-lead > p');
    function summarize(row, query, detail) {
      const {id, title, period, role, facts, venue} = row;
      const heading = [period, title, role || venue].filter(Boolean).join(' · ');
      const sentences = facts.map((text, index) => ({text, index, score:similarity(query, vector(tokenize(text)))}));
      const best = sentences.sort((a, b) => b.score - a.score || a.index - b.index);
      let lines = best.slice(0, 2);
      if (detail && facts.length > 2) lines = best.slice(2);
      if (row.section === 'awards' && !best[0]?.score) lines = best.slice(-2);
      if (row.section === 'patents') lines.push({text:read(row.node, '.pf-count')});
      return result([heading, lines.map(line => line.text).join(' ')].filter(Boolean).join('\n'), id);
    }

    function overview(topic) {
      const latest = records.get('record-15');
      const employer = read(document, '.identity .employer');
      const role = read(document, '.identity .role-title');
      if (topic === 'current' || topic === 'intro') {
        return result(local('김민수는 ' + employer + ' 소속 ' + role + '입니다.',
          'Minsoo Kim is an ' + role + ' at ' + employer + '.') + '\n' +
          [latest.period, latest.role, ...latest.facts].join(' · '), 'record-15', 'introduction');
      }
      if (topic === 'previous') {
        return result(local('AI Center의 현 과제를 맡기 전에는 AI Vision Inside에서 냉장고용 식품 인식 모델과 서비스를 이끌었습니다. 그 전에는 SR-GCL 추천 모델과 Galaxy Gallery 사진 확장 기술을 개발했습니다.',
          'Before the current AI Center project, Minsoo led food recognition for AI Vision Inside. Earlier work included the SR-GCL recommender and photo outpainting for Galaxy Gallery.'),
          'record-14', 'record-13', 'record-12', 'record-11');
      }
      if (topic === 'joined') return result(read(byId('career-joined'), 'strong') + ' · ' + records.get('career-joined').period, 'career-joined');
      if (topic === 'contact') {
        const emails = list(byId('contact'), '.contact-links a[href^="mailto:"]').map(a => a.href.slice(7)).join(' · ');
        return result(emails + '\n' + local('연락처에서 Google Meet이나 Zoom 미팅을 예약할 수 있습니다.',
          'You can book a Google Meet or Zoom call in Contact.'), 'contact');
      }
      if (topic === 'research') {
        return result(lead('research') + '\n' + local('모바일 3D 얼굴 복원, 다중 기기 공간 클러스터링, 그래프 기반 추천 모델 SR-GCL을 다뤘습니다.',
          'The papers cover mobile 3D face reconstruction, spatial clustering across devices and graph-based recommendation with SR-GCL.'), 'research', 'record-35');
      }
      if (topic === 'awards') return result(lead('awards') + '\n' + records.get('award-sw-ceo').title, 'awards', 'award-sw-ceo');
      if (topic === 'patents') return result(lead('patents') + '\n' + local('주요 발명은 SR-GCL 기반 추천과 이미지 확장입니다.',
        'Examples include SR-GCL recommendation and image outpainting.'), 'patents', 'patent-sr-gcl', 'patent-outpainting');
      if (topic === 'talks') return result(lead('talks') + '\n' + local('2026년에는 스스로 학습 데이터를 만드는 AI와 온디바이스 AI의 에이전트 연동을 발표했습니다.',
        'The 2026 talks covered self-evolving data and orchestration of on-device AI with AI agents.'), 'talks', 'record-40', 'record-44');
      if (topic === 'media') return result(local('AI Vision Inside 개발자 인터뷰는 Bloomberg Media Studios 영상에서 볼 수 있습니다.',
        'Bloomberg Media Studios interviewed the developer about AI Vision Inside.'), 'record-43', 'product-coverage');
    }

    function ask(input, previous) {
      const words = tokenize(input);
      const intents = new Set(words.map(word => topicWords.get(word)).filter(Boolean));
      const year = input.match(/\b(19\d\d|20\d\d)\b/)?.[0];
      const specific = words.filter(w => !topicWords.has(w) && !filler.has(w) && w !== year);
      const topic = ['contact','joined','patents','research','awards','talks','media','current','previous','intro']
        .find(name => intents.has(name));
      const section = kinds[topic];
      if (!year && !section && specific.includes('camera') &&
          /위치|어디|설치|where|location/i.test(input)) {
        return result(read(byId('prototype'), '#prototype-summary'), 'prototype');
      }
      const row = records.get(previous?.ids[0]);
      const related = /관련|그(?:런|때|것|거|중)?\s*(?:연구|모델|프로젝트|기술|논문|성과)|\b(?:this|its|that|those|it|related|associated)\b/i.test(input);
      const follow = /언제|기간|더|자세|그때|역할|어떤 일|어디서|몇 종|몇 개|\b(?:when|more|role|details|where|how many|what else)\b/i.test(input);
      const latest = /최근|최신|\b(?:latest|recent|newest)\b/i.test(input);
      const query = vector(specific);
      if (/연봉|급여|급료|보수|재산|생년|나이|학력|학위|출신|결혼|가족|집주소|전화|휴대폰 번호|salary|income|\bage\b|born|\bphone|education|university|school|degree|married|address(?!es)/i.test(input) &&
          !/이메일|메일|e-?mail/i.test(input)) return;
      if (topic === 'contact') {
        const network = /github|깃허브/i.test(input) ? 'github' : /linkedin|링크드인/i.test(input) ? 'linkedin' :
          /scholar|스칼라/i.test(input) ? 'scholar' : '';
        if (network) return result(read(byId('contact'), '.contact-links a[href*="' + network + '"]'), 'contact');
        return overview(topic);
      }
      if (topic === 'joined' && !year) return overview(topic);
      if (row && !year && (related || (!topic && follow)) && !specific.length) {
        if (!section || section === row.section) {
          if (row.role && /역할|role/i.test(input)) {
            return result(local(row.period + '에 ' + row.role + '로 참여했습니다.',
              'Minsoo was the ' + row.role + ' (' + row.period + ').') + '\n' + row.facts[0], row.id);
          }
          return summarize(row, query, /더|more|자세|details/i.test(input));
        }
        const family = documents.find(doc => doc.links.includes(row.id));
        const linked = [...row.links, ...(family?.links || [])].map(id => records.get(id))
          .find(doc => doc?.section === section);
        return linked ? summarize(linked, query) : undefined;
      }
      // Restrict the candidate pool before ranking, so a date or a category
      // cannot silently fall back to a different year or kind of evidence.
      const matches = documents.filter(doc => {
        if (section && doc.section !== section) return false;
        if (topic === 'talks' && (doc.node.dataset.entryType === 'media' || doc.node.querySelector('[data-media-kind="video"]'))) return false;
        if (topic === 'previous' && (doc.section !== 'experience' || /현재|present/i.test(doc.period))) return false;
        if (!year) return true;
        const [start, end] = doc.period.match(/\d{4}/g) || [];
        const through = /현재|present/i.test(doc.period) ? String(new Date().getFullYear()) : end || start;
        return (year >= start && year <= through) || doc.title.includes(year);
      });
      if (!matches.length) return;
      if (!specific.length && !year && !latest) {
        if (!topic && /projects?/i.test(input)) return overview('previous');
        if (topic) return overview(topic);
        if (/김민수|minsoo kim|누구/i.test(input)) return overview('intro');
        if (/일하시|일하나요|일을|하는 일|work|research|연구|하는지/i.test(input)) return overview('current');
        return;
      }
      if (!specific.length && !year && !section) return overview(topic || 'current');
      if (!specific.length) {
        const newest = matches.find(doc => section || doc.section === 'experience') || matches[0];
        return summarize(newest, query);
      }
      // Prefer work records over press mentions for a bare project name.
      const ranked = matches.map(doc => ({doc, score:similarity(query, doc.vector) *
        (!section && doc.section === 'experience' ? 1.7 : 1)}))
        .sort((a,b) => b.score - a.score);
      const {doc, score} = ranked[0];
      const overlap = specific.filter(word => doc.vector.has(word)).length / specific.length;
      if (score < .055 || overlap < .5) return;
      if (!year && !section && specific.includes('visioninside') && !specific.includes('camera')) {
        const original = records.get('record-13'), next = records.get('record-14');
        if (specific.every(word => ['visioninside','food','recognition','npu'].includes(word))) {
          return result(local('AI Vision Inside에서 김민수는 프로젝트 리드로 냉장고 NPU용 식품 인식 모델 개발을 이끌었습니다.',
            'As project lead for AI Vision Inside, Minsoo led development of food recognition models for refrigerator NPUs.') +
            '\n' + next.title + ' · ' + next.facts[1], next.id, original.id);
        }
      }
      return summarize(doc, query);
    }

    function label(id) {
      const row = records.get(id);
      return row ? [labels[row.section], row.period || row.title].filter(Boolean).join(' · ') : labels[id];
    }
    return {ask, label};
  }

  const dialog = document.createElement('dialog');
  dialog.id = 'profileChat';
  dialog.setAttribute('aria-labelledby','chatHeading');
  const title = local('프로필 AI', 'Profile AI');
  const privacy = local('대화는 이 기기에서만 처리합니다.', 'Questions stay on this device.');
  const close = local('닫기','Close');
  const reset = local('대화 지우기','Clear chat');
  const placeholder = local('프로필에 대해 물어보세요', 'Ask about this profile');
  const submit = local('보내기','Send');
  const samples = korean ? ['현재 맡은 일은?', 'AI Vision Inside 성과는?', '등록 특허는 몇 건인가요?', 'SR-GCL 논문은?'] :
    ['What is his current role?', 'What is AI Vision Inside?', 'How many patents?', 'Which paper covers SR-GCL?'];
  // Only static, localized UI strings go into this template. Questions and
  // answers are always text nodes, even if the question contains markup.
  dialog.innerHTML = '<header><span aria-hidden="true" class="chat-mark">✦</span>' +
    '<h2 id="chatHeading">' + title + '</h2><button class="chat-reset" hidden>' + reset + '</button>' +
    '<button class="chat-close" aria-label="' + close + '">×</button></header>' +
    '<div class="chat-log" role="log" aria-live="polite" aria-label="' + title + '" tabindex="0"></div>' +
    '<form><div><input maxlength="240" required spellcheck="false" autocomplete="off" enterkeyhint="send" aria-label="' + placeholder +
    '" placeholder="' + placeholder + '"><button type="submit" aria-label="' + submit + '" disabled>' +
    '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></div>' +
    '<small>' + privacy + '</small></form>';
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const input = form.querySelector('input');
  const send = form.querySelector('button');
  const clear = dialog.querySelector('.chat-reset');
  const log = dialog.querySelector('.chat-log');
  const touch = matchMedia('(pointer: coarse)');
  let index, previous;
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };
  // Offer a follow-up only where the public record links the two subjects.
  const followUps = {
    'record-15': local('이전 경력은?', 'What did he work on before?'),
    'record-14': local('관련 수상은?', 'Any related awards?'),
    'record-12': local('관련 논문은?', 'Is there a related paper?'),
    'record-35': local('관련 특허는?', 'Is there a related patent?')
  };
  function start() {
    previous = null;
    input.value = '';
    send.disabled = clear.hidden = true;
    const welcome = element('div','chat-welcome','');
    welcome.append(element('h3','',local('김민수의 어떤 일이 궁금하세요?', 'What would you like to know about Minsoo Kim?')),
      element('p','',local('공개 프로필에서 답을 찾고 근거가 된 기록을 연결합니다.', 'I find answers in the public profile and link to the records behind them.')));
    const prompts = element('div','chat-prompts','');
    for (const sample of samples) prompts.append(element('button','',sample));
    log.replaceChildren(welcome, prompts);
  }
  function respond(question) {
    if (!question) return;
    const reply = index.ask(question, previous);
    const unknown = local('공개 프로필에서 근거를 찾지 못했습니다. 경력, 논문, 특허 또는 발표에 대해 물어보세요.',
      'I couldn’t verify that from the public profile. Try a question about a role, paper, patent or talk.');
    const turn = element('div','chat-turn','');
    turn.append(element('p','chat-question',question), element('p','chat-answer',reply?.text || unknown));
    if (reply) {
      const sources = element('div','chat-sources','');
      sources.append(element('span','',local('출처','Sources')));
      for (const id of reply.ids) {
        const link = element('a','', index.label(id) + ' ↗');
        link.href = '#' + id;
        sources.append(link);
      }
      turn.append(sources);
    }
    previous = reply;
    log.querySelector('.chat-prompts')?.remove();
    const followUp = followUps[reply?.ids[0]];
    if (followUp) {
      const prompts = element('div', 'chat-prompts', '');
      prompts.append(element('button','',followUp));
      turn.append(prompts);
    }
    log.append(turn);
    if (log.childElementCount > 21) log.querySelector('.chat-turn')?.remove();
    log.scrollTop = Math.min(log.scrollHeight, turn.offsetTop - 12);
    clear.hidden = false;
    send.disabled = true;
    input.value = '';
    if (!touch.matches) input.focus({preventScroll:true});
  }
  input.addEventListener('input', () => { send.disabled = !input.value.trim(); });
  input.addEventListener('keydown', e => { if (e.isComposing && e.key === 'Enter') e.preventDefault(); });
  form.addEventListener('submit', e => { e.preventDefault(); respond(input.value.trim()); });
  dialog.addEventListener('click', event => {
    const sample = event.target.closest('.chat-prompts button');
    if (sample) return respond(sample.textContent);
    if (event.target.closest('.chat-close')) return dialog.close();
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
      return;
    }
    const link = event.target.closest('.chat-sources a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = byId(link.hash.slice(1));
    if (!target) return;
    dialog.close();
    if (!target.hasAttribute('tabindex')) {
      target.tabIndex = -1;
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true});
    }
    target.focus({preventScroll:true});
  });
  clear.addEventListener('click', () => { start(); input.focus(); });
  open.setAttribute('aria-controls', dialog.id);
  open.addEventListener('click', () => {
    if (!index) { index = indexProfile(); start(); }
    dialog.showModal();
    if (!touch.matches) input.focus();
  });
  open.hidden = false;
})();
