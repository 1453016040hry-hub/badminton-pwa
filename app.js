const STORAGE_KEY = "badminton-ledger-v1";

const seed = {
  games: [
    {
      id: crypto.randomUUID(),
      court: "星河羽毛球馆",
      date: new Date().toISOString().slice(0, 10),
      players: 8,
      courtFee: 120,
      shuttleFee: 48,
      shuttleCount: 3,
      result: "win",
      score: "21:17 / 18:21 / 21:16",
      partners: "阿强",
      note: "强度中等，第三局后半段连续得分。",
      createdAt: Date.now()
    }
  ],
  friends: [
    { id: crypto.randomUUID(), name: "阿强", tags: "稳定出勤、双打高手", level: "中上" },
    { id: crypto.randomUUID(), name: "老王", tags: "防守型、适合混双", level: "中等" }
  ]
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : seed;
  } catch {
    return seed;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(n) {
  return `¥${Math.round(Number(n) || 0)}`;
}

function thisMonthGames() {
  const now = new Date();
  return state.games.filter(g => {
    const d = new Date(g.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
}

function countBy(items, keyFn) {
  const map = new Map();
  items.forEach(item => {
    const key = keyFn(item);
    if (!key) return;
    map.set(key, (map.get(key) || 0) + 1);
  });
  return [...map.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "暂无";
}

function render() {
  const month = thisMonthGames();
  const totalCost = month.reduce((sum, g) => sum + Number(g.courtFee || 0) + Number(g.shuttleFee || 0), 0);
  const wins = month.filter(g => g.result === "win").length;
  const decisive = month.filter(g => g.result === "win" || g.result === "lose").length;
  const winRate = decisive ? Math.round(wins / decisive * 100) : 0;
  const shuttles = month.reduce((sum, g) => sum + Number(g.shuttleCount || 0), 0);
  const avg = month.length ? totalCost / month.length : 0;

  $("#monthGames").textContent = month.length;
  $("#monthCost").textContent = money(totalCost);
  $("#avgCost").textContent = money(avg);
  $("#shuttles").textContent = shuttles;
  $("#winRate").textContent = `胜率 ${winRate}%`;
  $("#favCourt").textContent = countBy(month, g => g.court);
  $("#bestPartner").textContent = countBy(month, g => (g.partners || "").split(/[、,，\s]+/).filter(Boolean)[0]);
  $("#aaTotal").textContent = money(totalCost);
  $("#maxCost").textContent = money(Math.max(0, ...month.map(g => Number(g.courtFee || 0) + Number(g.shuttleFee || 0))));
  $("#lastGame").textContent = state.games[0]?.date || "暂无";

  renderGames();
  renderFriends();
}

function renderGames() {
  const list = $("#gameList");
  if (!state.games.length) {
    list.innerHTML = `<div class="game-card"><div class="game-title">还没有球局</div><p class="game-note">点「记一场球局」开始记录。</p></div>`;
    return;
  }

  list.innerHTML = state.games
    .slice()
    .sort((a,b) => new Date(b.date) - new Date(a.date))
    .map(g => {
      const total = Number(g.courtFee || 0) + Number(g.shuttleFee || 0);
      const per = Number(g.players || 1) ? total / Number(g.players || 1) : total;
      const resultText = g.result === "win" ? "胜利" : g.result === "lose" ? "输了" : "随便打打";
      return `
        <article class="game-card" id="game-${g.id}">
          <div class="game-head">
            <div>
              <div class="game-title">${escapeHtml(g.court || "未知球馆")}</div>
              <div class="game-meta">${escapeHtml(g.date)} · ${escapeHtml(resultText)}</div>
            </div>
            <button class="delete-btn" data-delete-game="${g.id}">删除</button>
          </div>
          <div class="score">${escapeHtml(g.score || "未记录比分")}</div>
          <p class="game-note">搭档：${escapeHtml(g.partners || "暂无")}<br>${escapeHtml(g.note || "没有备注")}</p>
          <div class="game-bottom">
            <span>总计 ${money(total)}</span>
            <span>AA ${money(per)} / 人</span>
          </div>
        </article>
      `;
    }).join("");
}

function renderFriends() {
  const list = $("#friendList");
  if (!state.friends.length) {
    list.innerHTML = `<p class="game-note">还没有球友，先添加几个常打的人。</p>`;
    return;
  }
  list.innerHTML = state.friends.map(f => `
    <div class="friend-card">
      <div>
        <div class="friend-name">${escapeHtml(f.name)}</div>
        <div class="friend-tags">${escapeHtml(f.level)} · ${escapeHtml(f.tags || "暂无标签")}</div>
      </div>
      <button class="delete-btn" data-delete-friend="${f.id}">×</button>
    </div>
  `).join("");
}

function openRecordDialog() {
  const form = $("#recordForm");
  form.reset();
  form.elements.date.value = new Date().toISOString().slice(0, 10);
  form.elements.court.value = "星河羽毛球馆";
  $("#recordDialog").showModal();
}

function openFriendDialog() {
  $("#friendForm").reset();
  $("#friendDialog").showModal();
}

function saveGame(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  const game = {
    id: crypto.randomUUID(),
    court: data.court.trim(),
    date: data.date,
    players: Number(data.players || 1),
    courtFee: Number(data.courtFee || 0),
    shuttleFee: Number(data.shuttleFee || 0),
    shuttleCount: Number(data.shuttleCount || 0),
    result: data.result,
    score: data.score.trim(),
    partners: data.partners.trim(),
    note: data.note.trim(),
    createdAt: Date.now()
  };
  state.games.unshift(game);
  saveState();
  render();
  $("#recordDialog").close();
  toast("已保存球局，AA也算好了");
}

function saveFriend(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  state.friends.push({
    id: crypto.randomUUID(),
    name: data.name.trim(),
    tags: data.tags.trim(),
    level: data.level
  });
  saveState();
  render();
  $("#friendDialog").close();
  toast("球友已添加");
}

function reportText() {
  const month = thisMonthGames();
  const total = month.reduce((s,g) => s + Number(g.courtFee || 0) + Number(g.shuttleFee || 0), 0);
  const wins = month.filter(g => g.result === "win").length;
  const decisive = month.filter(g => g.result === "win" || g.result === "lose").length;
  const rate = decisive ? Math.round(wins / decisive * 100) : 0;
  return `🏸 羽局记本月报告
球局：${month.length} 场
胜率：${rate}%
总花费：${money(total)}
常去球馆：${countBy(month, g => g.court)}
最常搭档：${countBy(month, g => (g.partners || "").split(/[、,，\s]+/).filter(Boolean)[0])}

下次继续约球！`;
}

function inviteText() {
  const fav = $("#favCourt").textContent === "暂无" ? "附近球馆" : $("#favCourt").textContent;
  return `今晚有人打羽毛球吗？
地点：${fav}
强度：中等，AA制
差 2-4 人，双打为主
能来的群里扣 1 🏸`;
}

async function shareOrCopy(text, title) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
      return;
    } catch {}
  }
  await navigator.clipboard.writeText(text);
  toast("文案已复制，可以直接发群里");
}

function resetDemo() {
  if (!confirm("确定要重置成演示数据吗？你自己记录的数据会被覆盖。")) return;
  state = JSON.parse(JSON.stringify(seed));
  saveState();
  render();
  toast("已重置演示数据");
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[ch]));
}

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
}

function $(selector) {
  return document.querySelector(selector);
}

document.addEventListener("click", (event) => {
  const gameId = event.target.dataset?.deleteGame;
  const friendId = event.target.dataset?.deleteFriend;
  if (gameId) {
    state.games = state.games.filter(g => g.id !== gameId);
    saveState();
    render();
    toast("球局已删除");
  }
  if (friendId) {
    state.friends = state.friends.filter(f => f.id !== friendId);
    saveState();
    render();
    toast("球友已删除");
  }
});

$("#openRecordBtn").addEventListener("click", openRecordDialog);
$("#openFriendBtn").addEventListener("click", openFriendDialog);
$("#recordForm").addEventListener("submit", saveGame);
$("#friendForm").addEventListener("submit", saveFriend);
$("#clearDemoBtn").addEventListener("click", resetDemo);
$("#shareReportBtn").addEventListener("click", () => shareOrCopy(reportText(), "羽局记本月报告"));
$("#quickInviteBtn").addEventListener("click", () => shareOrCopy(inviteText(), "约球文案"));

document.querySelectorAll(".bottom-nav button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".bottom-nav button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.scroll;
    if (target === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    if (target === "games") $("#gameList").scrollIntoView({ behavior: "smooth" });
    if (target === "friends") $("#friendList").scrollIntoView({ behavior: "smooth" });
    if (target === "stats") $("#bestPartner").scrollIntoView({ behavior: "smooth" });
  });
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

render();
