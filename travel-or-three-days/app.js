const panel = document.getElementById('panel');
const trial = document.body.dataset.edition === 'trial';
const quiz = trial ? [0, 1, 2, 4, 7, 9, 10, 16].map(index => questions[index]) : questions;
const edition = trial ? '试用版' : '完整版';
document.getElementById('edition').textContent = edition;

let current = 0;
let answers = [];

function showHome() {
  current = 0;
  answers = [];
  panel.innerHTML = `<article class="home">
    <div class="intro">
      <p class="eyebrow">旅行心理动机测试 · ${quiz.length} 题</p>
      <h1 tabindex="-1">你真的想去旅行，<br>还是想消失三天？</h1>
      <p>如果突然有三天可以自己安排，你会去哪里，又最想怎么过？按第一反应选择，看看你现在最想从假期里得到什么。</p>
      <button data-action="start">开始测试</button>
    </div>
    <div class="photo" role="img" aria-label="雨后的列车窗外，夕阳照着海岸"></div>
  </article>`;
}

function focusHeading() {
  panel.querySelector('h1, h2').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function showQuestion() {
  const [prompt, ...options] = quiz[current];
  const step = current + 1;
  panel.innerHTML = `<article class="card">
    <p class="count">第 ${step} 题 / 共 ${quiz.length} 题</p>
    <div class="track" role="progressbar" aria-label="答题进度" aria-valuemin="0" aria-valuemax="${quiz.length}" aria-valuenow="${step}"><span style="width:${step / quiz.length * 100}%"></span></div>
    <h2 id="prompt" tabindex="-1">${prompt}</h2>
    <fieldset class="options" aria-labelledby="prompt">
      ${options.map(option => `<label class="option"><input type="radio" name="choice" value="${option[0]}" ${answers[current] === option[0] ? 'checked' : ''}><span>${option.slice(1)}</span></label>`).join('')}
    </fieldset>
    <div class="actions">
      <button class="secondary" data-action="back">${current ? '上一题' : '返回首页'}</button>
      <button data-action="next" ${answers[current] ? '' : 'disabled'}>${step === quiz.length ? '查看结果' : '下一题'}</button>
    </div>
  </article>`;
  focusHeading();
}

function score(choices, rounds) {
  const keys = Object.keys(outcomes);
  const votes = Object.fromEntries(keys.map(key => [key, 0]));
  const opportunities = Object.fromEntries(keys.map(key => [key, 0]));
  rounds.forEach(([, ...options]) => options.forEach(option => opportunities[option[0]]++));
  choices.forEach(key => votes[key]++);
  // 用被选比例平衡每类选项的出现次数。平分时优先采用靠后的选择。
  return keys.sort((a, b) =>
    votes[b] * opportunities[a] - votes[a] * opportunities[b] ||
    choices.lastIndexOf(b) - choices.lastIndexOf(a)
  )[0];
}

function showResult() {
  const [name, lead, detail, plan] = outcomes[score(answers, quiz)];
  panel.innerHTML = `<article class="card result">
    <p class="eyebrow">你此刻的假期动机</p>
    <h2 tabindex="-1">${name}</h2>
    <p class="lead">${lead}</p>
    <section><h3>你想从这三天里得到什么</h3><p>${detail}</p></section>
    <section><h3>你的三天可以这样过</h3><p>${plan}</p></section>
    <div class="actions">
      <button class="secondary" data-action="edit">返回改答</button>
      <button data-action="restart">再测一次</button>
    </div>
  </article>`;
  focusHeading();
}

panel.addEventListener('change', event => {
  if (event.target.name !== 'choice') return;
  answers[current] = event.target.value;
  panel.querySelector('[data-action="next"]').disabled = false;
});

panel.addEventListener('click', event => {
  const action = event.target.closest('button')?.dataset.action;
  switch (action) {
    case 'start':
    case 'edit':
      showQuestion();
      break;
    case 'back':
      if (current > 0) {
        current--;
        showQuestion();
      } else {
        showHome();
        focusHeading();
      }
      break;
    case 'next':
      if (!answers[current]) break;
      if (current === quiz.length - 1) showResult();
      else {
        current++;
        showQuestion();
      }
      break;
    case 'restart':
      showHome();
      focusHeading();
      break;
  }
});

showHome();
