const game = {
  balance: 20.0,
  deposit: 0.0,
  energy: 100,
  day: 1,
  inventory: [],

  jobs: [
    {
      id: "berries",
      title: "Сбор черники",
      reward: 5,
      energyCost: 20,
      req: null,
      gameFile: "berryGame",
    },
    {
      id: "courier",
      title: "Курьер на веле",
      reward: 12,
      energyCost: 30,
      req: "Велосипед",
      gameFile: "courierGame",
    },
  ],

  shop: [
    {
      id: "bicycle",
      title: "Велосипед",
      price: 40,
      desc: "Открывает работу Курьера",
    },
    {
      id: "energy_drink",
      title: "Сновский квас",
      price: 5,
      desc: "Разово +30 энергии",
      type: "consumable",
    },
  ],

  events: [
    { text: "Забыл проездной, штраф! -10 BYN", effect: -10 },
    { text: "Нашел на улице 2 рубля!", effect: 2 },
  ],

  updateUI() {
    document.getElementById("balance").innerText = this.balance.toFixed(2);
    document.getElementById("deposit").innerText = this.deposit.toFixed(2);
    document.getElementById("day").innerText = this.day;
    document.getElementById("energy-text").innerText = this.energy;
    document.getElementById("energy-fill").style.width = this.energy + "%";
    this.renderJobs();
    this.renderShop();
  },

  showScreen(id) {
    document
      .querySelectorAll(".screen")
      .forEach((s) => s.classList.remove("active"));
    document.getElementById("screen-" + id).classList.add("active");
  },

  renderJobs() {
    const container = document.getElementById("job-list");
    container.innerHTML = "";
    this.jobs.forEach((job) => {
      const isLocked = job.req && !this.inventory.includes(job.req);
      container.innerHTML += `
                <div class="item-card" style="opacity: ${isLocked ? "0.5" : "1"}">
                    <div>
                        <strong>${job.title}</strong><br>
                        <small>💰 До +${job.reward} BYN | ⚡ -${job.energyCost}</small>
                    </div>
                    <button class="btn" style="width:80px" 
                        onclick="game.startJob('${job.id}')" 
                        ${isLocked || this.energy < job.energyCost ? "disabled" : ""}>Играть</button>
                </div>`;
    });
  },

  startJob(jobId) {
    const job = this.jobs.find((j) => j.id === jobId);
    if (this.energy >= job.energyCost) {
      // Запускаем движок мини-игры
      minigameEngine.start(job);
    }
  },

  // Вызывается движком игры при победе/завершении
  completeJob(jobId, performanceMultiplier) {
    const job = this.jobs.find((j) => j.id === jobId);
    const finalReward = job.reward * performanceMultiplier;

    this.energy -= job.energyCost;
    this.balance += finalReward;

    this.updateUI();
    this.showScreen("main");
    document.getElementById("event-log").innerHTML =
      `<div class="alert alert-success">Работа выполнена! Получено: ${finalReward.toFixed(2)} BYN</div>`;
  },

  // Остальные методы (buyItem, depositMoney, nextDay) остаются как в прошлом примере...
  buyItem(itemId) {
    const item = this.shop.find((i) => i.id === itemId);
    if (this.balance >= item.price) {
      this.balance -= item.price;
      if (item.type === "consumable") {
        this.energy = Math.min(100, this.energy + 30);
      } else {
        this.inventory.push(item.title);
      }
      this.updateUI();
    }
  },

  depositMoney() {
    const amount = 5;
    const totalWealth = this.balance + this.deposit;
    if (this.balance >= amount && this.deposit + amount <= totalWealth * 0.5) {
      this.balance -= amount;
      this.deposit += amount;
      this.updateUI();
    } else {
      alert("Лимит депозита: 50% от капитала!");
    }
  },

  nextDay() {
    this.day++;
    this.energy = 100;
    if (this.day % 3 === 0 && this.deposit > 0) this.deposit *= 1.05;
    this.updateUI();
  },
};

// Движок управления мини-играми
const minigameEngine = {
  currentJob: null,

  start(job) {
    this.currentJob = job;
    document.getElementById("minigame-overlay").classList.remove("hidden");

    // Здесь мы вызываем функцию из внешнего файла игры
    // Каждая игра должна иметь функцию init(container, onComplete)
    if (window[job.gameFile]) {
      window[job.gameFile].init(
        document.getElementById("minigame-content"),
        (score) => this.finish(score),
      );
    } else {
      // Заглушка, если файл игры не найден
      document.getElementById("minigame-content").innerHTML =
        `<h3>Игра "${job.title}" в разработке</h3><button class="btn" onclick="minigameEngine.finish(1)">Пропустить (начислить 100%)</button>`;
    }
  },

  finish(performanceMultiplier) {
    document.getElementById("minigame-overlay").classList.add("hidden");
    document.getElementById("minigame-content").innerHTML = "";
    game.completeJob(this.currentJob.id, performanceMultiplier);
  },

  stop() {
    if (
      confirm("Если прервать игру, ты получишь только 10% выручки. Сдаться?")
    ) {
      this.finish(0.1); // Засчитываем поражение
    }
  },
};

game.updateUI();
