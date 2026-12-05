const screen = document.querySelector("main");
const trial = document.body.hasAttribute("data-trial");
const scenes = trial ? [0, 2, 4, 7, 11, 14, 18, 23] : questions.map((_, index) => index);
let answers = [];
let position = 0;

function focusTitle() {
  screen.querySelector("h1").focus();
  window.scrollTo(0, 0);
}

function home() {
  screen.innerHTML = `
    <div class="home">
      <img class="poster" src="cover-web.jpg" alt="复古漫画中收到消息的主角">
      <div class="intro">
        <div class="bubble">在吗</div>
        <h1 tabindex="-1">朋友发来“在吗”，<br>你的脑子先演哪一出？</h1>
        <p>按第一反应作答，看看聊天框还在等下文，你脑子里已经演到哪一幕。</p>
        <p class="meta">${trial ? "试用版" : "完整版"} · ${scenes.length} 道情境题 · 4 种结果</p>
        <button class="primary" id="start">开始测试</button>
      </div>
    </div>`;
  document.querySelector("#start").onclick = () => {
    answers = [];
    position = 0;
    question();
  };
}

function question() {
  const index = scenes[position];
  const [prompt, ...options] = questions[index];
  const selected = answers[position];
  const order = Array.from({ length: 4 }, (_, slot) => (slot + index * 3 + Math.floor(index / 4)) % 4);
  screen.innerHTML = `
    <section class="card">
      <p class="meta progress-label" id="progress-label">第 ${position + 1} / ${scenes.length} 题</p>
      <progress aria-labelledby="progress-label" value="${position + 1}" max="${scenes.length}"></progress>
      <h1 tabindex="-1" id="prompt">${prompt}</h1>
      <fieldset aria-labelledby="prompt">
        ${order.map((type, slot) => `<label class="option">
          <input type="radio" name="answer" value="${type}" ${type === selected ? "checked" : ""}>
          <span class="letter" aria-hidden="true">${"ABCD"[slot]}</span><span>${options[type]}</span>
        </label>`).join("")}
      </fieldset>
      <div class="actions">
        <button id="back">${position === 0 ? "返回首页" : "上一题"}</button>
        <button class="primary" id="next" ${selected === undefined ? "disabled" : ""}>${position + 1 === scenes.length ? "查看结果" : "下一题"}</button>
      </div>
    </section>`;
  const next = document.querySelector("#next");
  screen.querySelector("fieldset").onchange = event => {
    answers[position] = Number(event.target.value);
    next.disabled = false;
  };
  document.querySelector("#back").onclick = () => {
    if (position === 0) {
      home();
      focusTitle();
      return;
    }
    position--;
    question();
  };
  next.onclick = () => {
    if (position + 1 === scenes.length) {
      result();
      return;
    }
    position++;
    question();
  };
  focusTitle();
}

function result() {
  const tally = outcomes.map((_, type) => answers.filter(answer => answer === type).length);
  const highest = Math.max(...tally);
  // If tied, use the earliest answer belonging to a tied type.
  const winner = answers.find(answer => tally[answer] === highest);
  const [name, tagline, analysis, reply] = outcomes[winner];
  screen.innerHTML = `
    <article class="card result type-${winner}">
      <p class="meta">你的内心戏</p>
      <h1 tabindex="-1">${name}</h1>
      <p class="tagline">${tagline}</p>
      <p>${analysis}</p>
      <div class="reply"><h2>下次收到“在吗”</h2><p>${reply}</p></div>
      <p class="meta">根据你的 ${answers.length} 次选择得出 · 娱乐测试</p>
      <div class="actions"><button id="edit">返回上一题</button><button class="primary" id="retry">再测一次</button></div>
    </article>`;
  document.querySelector("#edit").onclick = question;
  document.querySelector("#retry").onclick = () => {
    answers = [];
    position = 0;
    home();
    focusTitle();
  };
  focusTitle();
}
home();

