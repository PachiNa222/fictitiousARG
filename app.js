(() => {
  "use strict";
  const C = window.ARG_CONTENT;
  const app = document.getElementById("app");

  // ページ番号と、ユーザーが指定したURLパスの対応表
  const PAGE_PATHS = {
    1: "shitsukan-university",
    2: "message",
    3: "facility",
    4: "laboratories",
    5: "circles",
    6: "top",
    7: "lab01",
    8: "lab02",
    9: "lab04",
    10: "lab05",
    11: "darkboard",
    12: "lab03",
    13: "tomoyandiary",
    14: "tomoyandiary/ex01",
    15: "tomoyandiary/ex02",
    16: "tomoyandiary/ex03",
    17: "wartwider-university/researcher-profile",
    18: "wartwider-university/interview",
    19: "lack-page-organization/login",
    20: "lack-page-organization/staff043",
    21: "lack-page-organization/the-library-of-babel",
    22: "lack-page-organization/staff-roster",
    23: "lack-page-organization/OMNIAINUNUM",
    24: "lack-page-organization/endofpage",
    25: "lack-page-organization/librarian-of-babel",
    26: "lack-page-organization/LibrDeicide",
    27: "clear-page",
    28: "hits-page"
  };
  // 404.html が一時保存した直接アクセス先を復元する
  const redirectedPath = sessionStorage.getItem("arg_redirect_path");
  if (redirectedPath) {
    sessionStorage.removeItem("arg_redirect_path");
    history.replaceState({}, "", redirectedPath);
  }
  // app.js の配置場所から /fictitiousARG/ などのベースパスを自動取得
  const BASE_PATH = new URL(".", document.currentScript.src).pathname;
  const PATH_TO_PAGE = Object.fromEntries(Object.entries(PAGE_PATHS).map(([n, path]) => [path, Number(n)]));
  const STORAGE_KEY = "arg_progress_v1";
  const defaultState = { found: [1], blogUnlocked: [], orgAuthenticated: false, cleared: false, startedAt: Date.now(), currentPage: 1, consoleStep: 0 };
  let state = loadState();
  function loadState(){ try { return {...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")} } catch { return {...defaultState}; } }
  function saveState(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function markFound(n){ if(!state.found.includes(n)){state.found.push(n);saveState();} }
  function isOrgAuth(){ return sessionStorage.getItem("arg_org_authenticated")==="1"; }
  function pageUrl(n){ return BASE_PATH + PAGE_PATHS[n]; }
  function pageFromLocation(){
    const pathname = decodeURIComponent(location.pathname);
    const relative = pathname.startsWith(BASE_PATH) ? pathname.slice(BASE_PATH.length) : pathname.replace(/^\/+/, "");
    const normalized = relative.replace(/^\/+|\/+$/g, "");
    if (Object.prototype.hasOwnProperty.call(PATH_TO_PAGE, normalized)) return PATH_TO_PAGE[normalized];
    // 旧形式 ?page=番号 のURLも当面利用できるようにする
    const legacy = new URLSearchParams(location.search).get("page");
    if (legacy && Number.isInteger(Number(legacy)) && Number(legacy) >= 1 && Number(legacy) <= 28) return Number(legacy);
    if (!normalized) return Math.max(1, Math.min(28, Number(state.currentPage || 1)));
    return 1;
  }
  let page = pageFromLocation();
  function route(n, replace=false){
    const url = pageUrl(n);
    if(replace) history.replaceState({page:n}, "", url); else history.pushState({page:n}, "", url);
    page=n; state.currentPage=n; saveState(); render(); window.scrollTo(0,0);
  }
  window.addEventListener("popstate",()=>{page=pageFromLocation();state.currentPage=page;saveState();render();});
  const $ = (s, root=document) => root.querySelector(s);
  const esc = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const nl = (s="") => esc(s).replace(/\n/g, "<br>");
  const img = (src, alt="", cls="content-image") => src ? `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}">` : "";
  const go = n => route(n);
  const link = (n, label, cls="text-link") => `<a class="${cls}" href="${pageUrl(n)}" data-go="${n}">${esc(label)}</a>`;
  const para = s => `<p>${nl(s)}</p>`;
  const getKey = n => String(C.searchKeys[n] || "").trim();

  function searchBar() {
    return `<div class="arg-fixed-tools"><form class="global-search" id="globalSearch">
      <label for="globalSearchInput">Lu+search</label>
      <input id="globalSearchInput" type="search" placeholder="キーワードを入力" autocomplete="off">
      <button type="submit">検索</button>
      <span class="search-feedback" id="searchFeedback" aria-live="polite"></span>
    </form><div class="arg-tools"><button type="button" id="foundToggle">発見済みページ (${state.found.length})</button><button type="button" id="hintLink">ヒント</button><button type="button" id="settingsToggle">設定</button></div><div id="foundPanel" class="arg-panel hidden"></div><div id="settingsPanel" class="arg-panel hidden"><h3>設定</h3><p>進行状況はこのブラウザに保存されています。</p><button type="button" id="resetGame">ゲームをリセット</button></div><div id="searchResults" class="arg-panel hidden"></div></div>`;
  }

  function universityHeader() {
    const allowed = ({
      1:[2,3,4,5,6], 2:[1,3,4,5,6], 3:[1,2,4,5,6],
      4:[1,2,3,5,6], 5:[1,2,3,4,6], 6:[1,3,4,5,6]
    })[page] || [1,2,3,4,5,6];
    return `<header class="uni-header">
      <div class="uni-brand"><div class="uni-mark">A</div><div><div class="uni-name">${esc(C.settings.universityA)}</div><small>UNIVERSITY A</small></div></div>
      <nav class="uni-nav">${allowed.map(n=>link(n,({6:"トップ",2:"学長挨拶",3:"施設紹介",4:"研究室",5:"サークル",1:"お知らせ"})[n],"nav-link")).join("")}</nav>
    </header>`;
  }

  function universityShell(title, inner) {
    return `<div class="site site-university">${searchBar()}${universityHeader()}
      <div class="uni-breadcrumb">${link(6,"ホーム")}　›　${esc(title)}</div>
      <main class="uni-main"><div class="uni-content">${inner}</div>
      <aside class="uni-side"><h3>学内案内</h3><ul>${(({
        1:[2,3,4,5,6], 2:[1,3,4,5,6], 3:[1,2,4,5,6],
        4:[1,2,3,5,6], 5:[1,2,3,4,6], 6:[1,3,4,5,6]
      })[page] || [1,2,3,4,5,6]).map(n=>`<li>${link(n,({1:"お知らせ",2:"学長挨拶",3:"施設紹介",4:"研究室紹介",5:"サークル紹介",6:"大学トップ"})[n])}</li>`).join("")}</ul><div class="side-note">お問い合わせ<br>入試情報<br>アクセス</div></aside></main>
      <footer class="uni-footer">© ${esc(C.settings.universityA)}　公式ウェブサイト</footer></div>`;
  }

  function article(title, lead, body, imageSrc="", imageAlt="") {
    return `<div class="page-heading"><span class="eyebrow">UNIVERSITY A / INFORMATION</span><h1>${esc(title)}</h1></div>
      ${lead ? `<p class="uni-lead">${esc(lead)}</p>` : ""}${img(imageSrc,imageAlt)}
      <div class="prose">${para(body)}</div>`;
  }

  function renderUniversity() {
    const U = C.university;
    if (page === 1) {
      const d=U.page1;
      return universityShell(d.title, `<div class="page-heading"><span class="eyebrow">NEWS / ${esc(d.date)}</span><h1>${esc(d.title)}</h1></div>
        <article class="news-article"><h2>${esc(d.headline)}</h2><p class="uni-lead">${esc(d.lead)}</p>${img(d.image,d.imageAlt)}<div class="prose">${para(d.body)}</div></article>`);
    }
    if (page === 2) {
      const d=U.page2;
      return universityShell(d.title, `<div class="page-heading"><span class="eyebrow">MESSAGE</span><h1>${esc(d.title)}</h1></div>
        <div class="president">${img(d.image,d.imageAlt,"portrait")}<div><h2>${esc(d.presidentName)}</h2><p>${esc(d.role)}</p></div></div><div class="prose">${para(d.body)}</div>`);
    }
    if (page === 3) {
      const d=U.page3;
      return universityShell(d.title, `<div class="page-heading"><span class="eyebrow">CAMPUS GUIDE</span><h1>${esc(d.title)}</h1></div><p class="uni-lead">${esc(d.intro)}</p>
        <div class="uni-card-grid">${d.facilities.map(x=>`<article class="uni-card">${img(x.image,x.name)}<h2>${esc(x.name)}</h2><p>${esc(x.description)}</p></article>`).join("")}</div>`);
    }
    if (page === 4) {
      const d=U.page4;
      return universityShell(d.title, `<div class="page-heading"><span class="eyebrow">RESEARCH</span><h1>${esc(d.title)}</h1></div><p class="uni-lead">${esc(d.intro)}</p>
        ${d.labs.map(x=>`<article class="profile-row">${img(x.image,x.name,"portrait")}<div><h2>${esc(x.name)}</h2><h3>${esc(x.professor)}</h3><p>${esc(x.description)}</p></div></article>`).join("")}`);
    }
    if (page === 5) {
      const d=U.page5;
      return universityShell(d.title, `<div class="page-heading"><span class="eyebrow">CAMPUS LIFE</span><h1>${esc(d.title)}</h1></div><p class="uni-lead">${esc(d.intro)}</p>
        <div class="uni-card-grid">${d.circles.map(x=>`<article class="uni-card">${img(x.image,x.name)}<span class="tag">${esc(x.category)}</span><h2>${esc(x.name)}</h2><p>${esc(x.description)}</p></article>`).join("")}</div>`);
    }
    if (page === 6) {
      const d=U.page6;
      return universityShell(d.title, `<div class="uni-hero">${img(d.heroImage,"大学キャンパス")}<div><span class="eyebrow">WELCOME TO UNIVERSITY A</span><h1>${esc(d.title)}</h1><p>${esc(d.lead)}</p></div></div>
        <div class="prose">${para(d.body)}</div><h2 class="section-title">最新のお知らせ</h2><ul class="notice-list">${d.notices.map(x=>`<li><time>${esc(x.date)}</time>${esc(x.text)}</li>`).join("")}</ul>`);
    }
    const d = U[`page${page}`];
    return universityShell(d.title, article(d.title,d.lead,d.body,d.image,d.title));
  }

  function renderForum() {
    const d=C.forum;
    return `<div class="site site-forum">${searchBar()}<header class="forum-header"><div class="forum-logo">2ch<span>風</span></div><div>${esc(d.boardName)}</div></header>
      <main class="forum-main"><div class="forum-path">掲示板トップ ＞ 大学・学校 ＞ ${esc(d.boardName)}</div>
      <h1 class="thread-title">${esc(d.threadTitle)}</h1><div class="thread-meta">${esc(d.threadMeta)}　|　全${d.posts.length}件</div>
      <section class="posts">${d.posts.map((p,i)=>`<article class="post"><div class="post-head"><b>${i+1}：名無しさん</b>　<span>20XX/XX/XX(○) 00:00:00</span></div><p>${esc(p)}</p></article>`).join("")}</section>
      <div class="forum-bottom">このスレッドは過去ログです。新規投稿はできません。</div></main><footer class="forum-footer">掲示板システム / ARCHIVE</footer></div>`;
  }

  function renderBlog() {
    const d=C.blog;
    if (page===13) return `<div class="site site-blog">${searchBar()}<header class="blog-header"><div class="blog-title">${esc(d.blogTitle)}</div><div class="blog-owner">${esc(d.owner)} の記録</div></header>
      <main class="blog-main"><section class="blog-about"><h2>About</h2><p>${esc(d.description)}</p></section><h1>記事一覧</h1>
      ${d.entries.map(e=>`<article class="blog-entry"><time>${esc(e.date)}</time><h2>${link(e.postPage,e.title)}</h2><p>${esc(e.excerpt)}</p><span class="blog-lock">PASSWORD PROTECTED</span></article>`).join("")}
      </main><footer class="blog-footer">個人の日記帳</footer></div>`;
    const post=d.posts[page];
    return `<div class="site site-blog">${searchBar()}<header class="blog-header"><div class="blog-title">${esc(d.blogTitle)}</div><div class="blog-owner">${esc(d.owner)} の記録</div></header>
      <main class="blog-main"><div class="blog-back">${link(13,"← 記事一覧へ戻る")}</div><section class="locked-post">
      <div class="lock-icon">▣</div><h1>この記事はパスワードで保護されています</h1><p>続きを読むにはパスワードを入力してください。</p>
      <form id="blogPasswordForm" data-post="${page}"><input id="blogPassword" type="password" placeholder="Password" autocomplete="off" required><button>記事を表示</button><p class="form-error" id="blogError" aria-live="polite"></p></form>
      </section><article id="blogArticle" class="blog-article hidden"><time>${esc(post.date)}</time><h1>${esc(post.title)}</h1>${img(post.image,post.title)}<div class="prose">${para(post.body)}</div></article></main>
      <footer class="blog-footer">個人の日記帳</footer></div>`;
  }

  function renderProfileInterview() {
    if (page===17) {
      const d=C.universityB.profile;
      return `<div class="site site-editorial">${searchBar()}<header class="editorial-masthead"><span>PEOPLE / UNIVERSITY ARCHIVE</span><strong>${esc(d.universityName)}</strong></header>
        <main class="editorial-main"><div class="editorial-kicker">PROFILE</div><h1>${esc(d.title)}</h1><div class="editorial-profile">${img(d.image,d.name,"editorial-portrait")}<div><h2>${esc(d.name)}</h2><div class="editorial-rule"></div><p>${nl(d.biography)}</p></div></div></main>
        <footer class="editorial-footer">UNIVERSITY B / PUBLIC RELATIONS</footer></div>`;
    }
    const d=C.universityB.interview;
    return `<div class="site site-editorial">${searchBar()}<header class="editorial-masthead"><span>INTERVIEW / SPECIAL FEATURE</span><strong>THE ARCHIVE</strong></header>
      <main class="editorial-main"><div class="editorial-kicker">SPECIAL INTERVIEW</div><h1>${esc(d.title)}</h1><p class="editorial-subtitle">${esc(d.subtitle)}</p><div class="interview-byline">${esc(d.interviewer)} × ${esc(d.interviewee)}</div>${img(d.image,"インタビュー写真","editorial-wide")}
      ${d.qa.map((x,i)=>`<section class="qa"><h2>Q${i+1}. ${esc(x.q)}</h2><p>${nl(x.a)}</p></section>`).join("")}</main><footer class="editorial-footer">THE ARCHIVE / FEATURE ARTICLE</footer></div>`;
  }

  function renderOrganization() {
    const d=C.organization;
    if (page===19) return `<div class="site site-org">${searchBar()}<main class="org-login-wrap"><div class="org-symbol">◈</div><div class="org-overline">RESTRICTED ACCESS / AUTHORIZED PERSONNEL ONLY</div><h1>${esc(d.name)}</h1><p class="org-subtitle">内部ネットワーク認証システム</p>
      <form id="orgLoginForm" class="org-login"><label>USER ID<input id="orgUser" autocomplete="off" required></label><label>PASSWORD<input id="orgPass" type="password" required></label><button>認証</button><p id="orgError" class="org-error" aria-live="polite"></p></form><div class="org-footnote">不正アクセスは記録されます。</div></main></div>`;
    if (page===20) return `<div class="site site-org">${searchBar()}<header class="org-top"><b>◈ ${esc(d.name)}</b><span>INTERNAL NETWORK　/　ACCESS GRANTED</span></header><main class="org-dashboard"><div class="org-overline">MEMBER PORTAL</div><h1>${esc(d.memberHome.title)}</h1><p>${esc(d.memberHome.welcome)}</p><div class="org-panel-grid"><a href="${pageUrl(21)}" data-go="21" class="org-panel"><small>DOCUMENT / 01</small><b>計画書</b><span>PROJECT DOCUMENT</span></a><a href="${pageUrl(22)}" data-go="22" class="org-panel"><small>PERSONNEL / 02</small><b>職員名簿</b><span>STAFF DIRECTORY</span></a></div><div class="org-status">SESSION STATUS: AUTHENTICATED</div></main></div>`;
    if (page===21) return `<div class="site site-org">${searchBar()}${orgNav()}<main class="org-document"><div class="doc-stamp">${esc(d.plan.classification)}</div><div class="doc-meta">${esc(d.plan.documentNo)}　/　${esc(d.plan.date)}</div><h1>${esc(d.plan.title)}</h1><div class="doc-rule"></div>${d.plan.sections.map(s=>`<section><h2>${esc(s.heading)}</h2><p>${nl(s.body)}</p></section>`).join("")}<div class="doc-sign">END OF DOCUMENT</div></main></div>`;
    return `<div class="site site-org">${searchBar()}${orgNav()}<main class="org-document"><div class="doc-meta">PERSONNEL FILE / INTERNAL</div><h1>${esc(d.staff.title)}</h1><table class="staff-table"><thead><tr><th>ID</th><th>氏名</th><th>所属</th><th>役割</th></tr></thead><tbody>${d.staff.members.map(m=>`<tr><td>${esc(m.id)}</td><td>${esc(m.name)}</td><td>${esc(m.department)}</td><td>${esc(m.role)}</td></tr>`).join("")}</tbody></table><div class="doc-sign">AUTHORIZED ACCESS ONLY</div></main></div>`;
  }
  function orgNav(){return `<nav class="org-nav">${link(20,"← マイページ","org-nav-link")}　${link(21,"計画書","org-nav-link")}　${link(22,"職員名簿","org-nav-link")}</nav>`;}

  function renderGlossary() {
    const d=C.glossary[page];
    return `<div class="site site-glossary">${searchBar()}<header class="glossary-header"><div class="glossary-brand">知識データベース <small>KNOWLEDGE BASE / TECHNICAL DICTIONARY</small></div><div class="glossary-index">REFERENCE　|　用語解説</div></header>
      <main class="glossary-main"><div class="glossary-breadcrumb">データベース ＞ 用語集 ＞ ${esc(d.category)}</div><div class="glossary-label">TERM / ${esc(d.category)}</div><h1>${esc(d.term)}</h1><div class="glossary-reading">${esc(d.reading)}</div><div class="glossary-divider"></div><article><h2>概要</h2><p>${nl(d.body)}</p><h2>関連情報</h2><p>${nl(d.related)}</p></article><div class="glossary-record">資料番号：KB-${String(page).padStart(3,"0")}　/　更新：20XX.XX.XX</div></main><footer class="glossary-footer">KNOWLEDGE BASE — INTERNAL REFERENCE</footer></div>`;
  }

  function renderConsole() {
    const d=C.finalConsole;
    const required=C.settings.finalConsoleRequiredPages||[];
    const ready=required.every(n=>state.found.includes(Number(n)));
    return `<div class="site site-console">${searchBar()}<main class="console-shell"><div class="console-top"><span>● SYSTEM ONLINE</span><span>SECURITY LEVEL: MAXIMUM</span></div><div class="console-brand">PROJECT TERMINATION INTERFACE</div><h1>${esc(d.heading)}</h1><p class="console-intro">${esc(d.intro)}</p>${!ready?`<section class="console-lock"><h2>追加条件が未達成です</h2><p>以下のページを発見すると認証操作が解放されます。</p><ul>${required.map(n=>`<li>ページ ${n}：${state.found.includes(Number(n))?"発見済み":"未発見"}</li>`).join("")}</ul></section>`:""}<div class="console-log" id="consoleLog"><p>&gt; 接続を確立しました。</p><p>&gt; 多段階認証が必要です。</p></div><form id="consoleForm" class="console-form ${ready?"":"hidden"}"><label id="consolePrompt" for="consoleInput">${esc(d.prompts[0] || "認証コード")}</label><input id="consoleInput" type="password" autocomplete="off" required><button>SUBMIT</button></form><p id="consoleFeedback" class="console-feedback" aria-live="polite"></p><div class="console-progress" id="consoleProgress">AUTH STEP 1 / ${d.finalPasswords.length}</div></main></div>`;
  }

  function renderHint(){ const hints=C.hints||{}; return `<div class="site site-hints">${searchBar()}<main class="hint-page"><h1>${esc(hints.title||"ヒント")}</h1><p>${nl(hints.intro||"困ったときは、以下のヒントを確認してください。")}</p>${(hints.items||[]).map((x,i)=>`<details><summary>${esc(x.title||`ヒント ${i+1}`)}</summary><p>${nl(x.text||"")}</p></details>`).join("")}<p>${link(1,"ゲームに戻る")}</p></main></div>`; }

  function formatElapsed(start){const ms=Math.max(0,Date.now()-Number(start||Date.now()));const sec=Math.floor(ms/1000);return `${Math.floor(sec/3600)}時間 ${Math.floor(sec%3600/60)}分 ${sec%60}秒`; }

  function renderClear() {
    const d=C.clear;
    return `<div class="site site-clear">${searchBar()}<main class="clear-card"><div class="clear-emblem">✓</div><div class="clear-kicker">ALL SYSTEMS HALTED</div><h1>${esc(d.title)}</h1><div class="clear-line"></div><p class="clear-message">${esc(d.message)}</p><p>${esc(d.subMessage)}</p><p class="clear-time">所要時間：${formatElapsed(state.startedAt)}</p><div class="clear-stamp">CASE CLOSED</div><button class="restart-button" id="restartButton">最初から見る</button></main></div>`;
  }

  function render() {
    if(page>=20 && page<=22 && !isOrgAuth()){route(19,true);return;}
    if(page===27 && !state.cleared){route(1,true);return;}
    if (page>=1 && page<=10 || page===12) app.innerHTML=renderUniversity();
    else if (page===11) app.innerHTML=renderForum();
    else if (page>=13 && page<=16) app.innerHTML=renderBlog();
    else if (page===17 || page===18) app.innerHTML=renderProfileInterview();
    else if (page>=19 && page<=22) app.innerHTML=renderOrganization();
    else if (page>=23 && page<=25) app.innerHTML=renderGlossary();
    else if (page===26) app.innerHTML=renderConsole();
    else if(page===27) app.innerHTML=renderClear();
    else if(page===28) app.innerHTML=renderHint();
    else app.innerHTML=renderClear();
    bindCommon();
    bindPage();
    if(page!==27 && page!==28) markFound(page);
    state.currentPage=page;saveState();
  }

  function bindCommon() {
    $("#globalSearch")?.addEventListener("submit", e => {
      e.preventDefault();
      const q=$("#globalSearchInput").value.trim().toLocaleLowerCase();
      const results=$("#searchResults");
      if (!q) { results.classList.remove("hidden"); results.innerHTML="<p>検索キーワードを入力してください。</p>"; return; }
      const matches=Object.entries(C.searchKeys).filter(([n,keys]) => (Array.isArray(keys)?keys:[keys]).some(key=>String(key).trim().toLocaleLowerCase()===q));
      results.classList.remove("hidden");
      if(matches.length){ results.innerHTML=`<h3>検索結果 (${matches.length})</h3>${matches.map(([n])=>`<p><a href="${pageUrl(Number(n))}" data-go="${Number(n)}">ページ ${n} を開く</a></p>`).join("")}`; }
      else results.innerHTML="<p>該当するページはありません</p>";
    });
    $("#foundToggle")?.addEventListener("click",()=>{const panel=$("#foundPanel");panel.classList.toggle("hidden");panel.innerHTML=`<h3>発見済みページ</h3>${state.found.slice().sort((a,b)=>a-b).map(n=>`<p><a href="${pageUrl(n)}" data-go="${n}">ページ ${n}</a></p>`).join("")||"<p>まだページを発見していません。</p>"}`;});
    $("#hintLink")?.addEventListener("click",()=>go(28));
    $("#settingsToggle")?.addEventListener("click",()=>$("#settingsPanel").classList.toggle("hidden"));
    $("#resetGame")?.addEventListener("click",()=>{if(confirm("保存された進行状況、認証状態、発見済みページを削除して最初からやり直しますか？")){localStorage.removeItem(STORAGE_KEY);[14,15,16].forEach(n=>localStorage.removeItem(`arg_blog_${n}`));sessionStorage.removeItem("arg_org_authenticated");state={...defaultState,startedAt:Date.now(),currentPage:1,consoleStep:0};saveState();route(1,true);}});
    app.addEventListener("click",e=>{const a=e.target.closest("[data-go]");if(a){e.preventDefault();go(Number(a.dataset.go));}});
  }

  function bindPage() {
    if (page>=14 && page<=16) {
      const unlocked=state.blogUnlocked.includes(page); if(unlocked){$("#blogPasswordForm")?.classList.add("hidden");$("#blogArticle")?.classList.remove("hidden");$(".locked-post")?.classList.add("hidden");}
      $("#blogPasswordForm")?.addEventListener("submit", e=>{
        e.preventDefault();
        const p=Number(e.currentTarget.dataset.post);
        const expected=C.blog.posts[p].password;
        if ($("#blogPassword").value===expected) {
          if(!state.blogUnlocked.includes(p)){state.blogUnlocked.push(p);saveState();}
          $("#blogArticle").classList.remove("hidden");
          e.currentTarget.classList.add("hidden");
          $(".locked-post")?.classList.add("hidden");
        } else $("#blogError").textContent="パスワードが違います";
      });
    }
    if (page===19) {
      $("#orgLoginForm")?.addEventListener("submit",e=>{
        e.preventDefault();
        if ($("#orgUser").value===C.organization.login.userId && $("#orgPass").value===C.organization.login.password) {
          sessionStorage.setItem("arg_org_authenticated","1");
          state.orgAuthenticated=true; saveState();
          go(20);
        } else $("#orgError").textContent="認証に失敗しました。";
      });
    }
    if (page===20 || page===21 || page===22) {
      if (sessionStorage.getItem("arg_org_authenticated")!=="1") go(19);
    }
    if (page===26) {
      let step=Number(state.consoleStep||0);
      if(step>0 && step< C.finalConsole.finalPasswords.length){$("#consolePrompt").textContent=C.finalConsole.prompts[step]||`認証コード ${step+1}`;$("#consoleProgress").textContent=`AUTH STEP ${step+1} / ${C.finalConsole.finalPasswords.length}`;}
      $("#consoleForm")?.addEventListener("submit",e=>{
        e.preventDefault();
        const d=C.finalConsole;
        const input=$("#consoleInput").value;
        if (input===d.finalPasswords[step]) {
          $("#consoleLog").insertAdjacentHTML("beforeend",`<p>&gt; ${esc(d.prompts[step] || "認証")} : ACCEPTED</p>`);
          step++; state.consoleStep=step; saveState();
          if (step>=d.finalPasswords.length) {
            $("#consoleForm").classList.add("hidden");
            $("#consoleFeedback").textContent=d.successMessage;
            $("#consoleLog").insertAdjacentHTML("beforeend","<p>&gt; SHUTDOWN SEQUENCE COMPLETE.</p>");
            setTimeout(()=>{state.cleared=true;state.consoleStep=0;saveState();go(27);},900);
          } else {
            $("#consolePrompt").textContent=d.prompts[step] || `認証コード ${step+1}`;
            $("#consoleProgress").textContent=`AUTH STEP ${step+1} / ${d.finalPasswords.length}`;
            $("#consoleFeedback").textContent="認証成功。次のコードを入力してください。";
            $("#consoleInput").value="";
          }
        } else {
          $("#consoleFeedback").textContent=d.failureMessage;
          $("#consoleInput").value="";
        }
      });
    }
    $("#restartButton")?.addEventListener("click",()=>{route(1);});
  }

  render();
})();
