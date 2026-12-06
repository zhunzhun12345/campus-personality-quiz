const app = document.querySelector("#app");
const trial = document.body.hasAttribute("data-trial");
const deck = trial ? [0, 1, 4, 6, 7, 13, 17, 23].map(index => questions[index]) : questions;
const answers = Array(deck.length).fill(null);
let current = 0;

function focusTitle() {
  app.querySelector("h1").focus();
}

function home() {
  app.innerHTML = `<section class="cover"><div class="cover-copy">
    <p class="eyebrow">周末失踪案 ${trial ? " / 试用版" : ""}</p>
    <h1 tabindex="-1">谁在偷走<br>你的周末？</h1>
    <p class="intro">周五还觉得两天很长，周日晚上却想不起自己到底歇过没。回想最近的周末，选最像你的一项。</p>
    <button class="primary" id="start">开始调查<span aria-hidden="true">↗</span></button>
    <p class="meta">${deck.length} 道生活情境 · 约 ${trial ? "2" : "5"} 分钟</p>
  </div><img class="hero" src="cover.svg" alt="撕开的日历、闹钟与红线摆在调查档案旁"></section>`;
  document.querySelector("#start").onclick = () => showQuestion(true);
}

function showQuestion(moveFocus) {
  const [prompt, ...options] = deck[current];
  const order = options.map((_, index) => (index + current) % options.length);
  const completed = answers.filter(answer => answer !== null).length;

  app.innerHTML = `<section class="sheet">
    <div class="progress-row"><p class="eyebrow">调查进度</p><span>第 ${current + 1} / ${deck.length} 题</span></div>
    <progress value="${completed}" max="${deck.length}" aria-label="已作答题数"></progress>
    <h1 tabindex="-1" class="question">${prompt}</h1>
    <div class="options" role="group" aria-label="选一个最像你的答案">${order.map((category, index) =>
      `<button class="option" data-category="${category}" aria-pressed="${answers[current] === category}">
      <span aria-hidden="true">${"ABCD"[index]}</span>${options[category]}</button>`).join("")}</div>
    <div class="actions"><button class="secondary" id="back">${current ? "上一题" : "返回首页"}</button>
      <button class="primary" id="next" ${answers[current] === null ? "disabled" : ""}>${current === deck.length - 1 ? "查看结果" : "下一题"}</button></div>
  </section>`;

  const next = document.querySelector("#next");
  const buttons = [...app.querySelectorAll(".option")];
  buttons.forEach(button => {
    button.onclick = () => {
      answers[current] = Number(button.dataset.category);
      buttons.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
      app.querySelector("progress").value = answers.filter(answer => answer !== null).length;
      next.disabled = false;
    };
  });
  document.querySelector("#back").onclick = () => {
    if (current > 0) {
      current--;
      showQuestion(true);
      return;
    }
    home();
    focusTitle();
  };
  next.onclick = () => {
    if (answers[current] === null) return;
    if (current === deck.length - 1) {
      showResult();
      return;
    }
    current++;
    showQuestion(true);
  };
  if (moveFocus) focusTitle();
}

function showResult() {
  const totals = cases.map((_, category) => answers.filter(answer => answer === category).length);
  const highest = Math.max(...totals);
  // The most recent matching answer resolves a tie.
  const category = answers.slice().reverse().find(answer => totals[answer] === highest);
  const result = cases[category];
  app.innerHTML = `<section class="sheet result">
    <p class="eyebrow">主要嫌疑人</p><h1 tabindex="-1">${result.name}</h1>
    <p class="verdict">${result.line}</p><p>${result.detail}</p>
    <div class="result-tip"><h2>下个周末试一件小事</h2><p>${result.action}</p></div>
    <div class="result-breakdown"><h2>四条线索的命中次数</h2>
    <ul>${cases.map((entry, index) => `<li><span>${entry.name}</span><strong>${totals[index]} / ${deck.length}</strong></li>`).join("")}</ul></div>
    <p class="meta">结果根据本次选择生成，仅供自我观察。</p>
    <button class="primary" id="restart">再测一次</button>
  </section>`;
  document.querySelector("#restart").onclick = () => {
    current = 0;
    answers.fill(null);
    home();
    focusTitle();
  };
  focusTitle();
}

home();

