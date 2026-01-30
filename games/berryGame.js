window.berryGame = {
  init: function (container, onComplete) {
    // Настройки сложности (случайные для каждой сессии)
    const difficulty = 0.5 + Math.random(); // множитель скорости от 0.5 до 1.5
    const spawnRate = 800 / difficulty; // частота появления

    container.innerHTML = `
            <div id="osu-game-wrapper" style="width: 100%; max-width: 480px; height: 100%; position: relative; background: #1a1a1a; overflow: hidden;">
                <div style="position: absolute; top: 10px; left: 10px; color: white; z-index: 10;">
                    Здоровье: <span id="hp-val">100</span>%
                </div>
                <canvas id="berryCanvas"></canvas>
            </div>
        `;

    const canvas = document.getElementById("berryCanvas");
    const ctx = canvas.getContext("2d");
    const wrapper = document.getElementById("osu-game-wrapper");

    // Установка размеров канваса под размер "экрана телефона"
    canvas.width = wrapper.clientWidth;
    canvas.height = wrapper.clientHeight;

    let hp = 100;
    let caught = 0;
    let missed = 0;
    const totalBerries = 15 + Math.floor(Math.random() * 10); // 15-25 ягод за сессию
    let spawnedBerries = 0;
    let isGameOver = false;

    // Игрок (корзинка)
    const basket = {
      width: 60,
      height: 20,
      x: canvas.width / 2 - 30,
      y: canvas.height - 40,
      speed: 7,
    };

    const fruits = [];

    // Управление (мышь/тач)
    const moveHandler = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      basket.x = clientX - rect.left - basket.width / 2;

      // Ограничения
      if (basket.x < 0) basket.x = 0;
      if (basket.x > canvas.width - basket.width)
        basket.x = canvas.width - basket.width;
    };

    wrapper.addEventListener("mousemove", moveHandler);
    wrapper.addEventListener("touchmove", moveHandler);

    function spawnFruit() {
      if (spawnedBerries < totalBerries && !isGameOver) {
        fruits.push({
          x: Math.random() * (canvas.width - 20),
          y: -20,
          size: 15,
          speed: (3 + Math.random() * 2) * difficulty,
        });
        spawnedBerries++;
        setTimeout(spawnFruit, spawnRate);
      }
    }

    function update() {
      if (isGameOver) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Отрисовка корзинки
      ctx.fillStyle = "#facc15";
      ctx.fillRect(basket.x, basket.y, basket.width, basket.height);

      // Отрисовка и логика фруктов
      for (let i = fruits.length - 1; i >= 0; i--) {
        const f = fruits[i];
        f.y += f.speed;

        // Отрисовка ягоды (черника)
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fillStyle = "#3b82f6";
        ctx.fill();
        ctx.closePath();

        // Проверка столкновения
        if (
          f.y + f.size > basket.y &&
          f.x > basket.x &&
          f.x < basket.x + basket.width
        ) {
          caught++;
          hp = Math.min(100, hp + 5); // Лечение при поимке
          fruits.splice(i, 1);
        }
        // Пропуск ягоды
        else if (f.y > canvas.height) {
          missed++;
          hp -= 15; // Урон при пропуске
          fruits.splice(i, 1);
        }

        document.getElementById("hp-val").innerText = Math.max(0, hp);
      }

      // Проверка условий окончания
      if (hp <= 0) {
        endGame(0.1); // Поражение (10% прибыли)
      } else if (spawnedBerries >= totalBerries && fruits.length === 0) {
        const performance = caught / totalBerries;
        endGame(performance); // Успех (множитель зависит от качества сбора)
      } else {
        requestAnimationFrame(update);
      }
    }

    function endGame(multiplier) {
      isGameOver = true;
      wrapper.removeEventListener("mousemove", moveHandler);
      wrapper.removeEventListener("touchmove", moveHandler);

      const message =
        multiplier <= 0.1 ? "Ты устал! Здоровье на нуле." : "Сбор окончен!";
      container.innerHTML = `
                <div style="text-align:center; color: white">
                    <h3>${message}</h3>
                    <p>Собрано: ${caught} из ${totalBerries}</p>
                    <p>Результат: ${(multiplier * 100).toFixed(0)}% выручки</p>
                    <button class="btn" id="finish-game-btn">Забрать деньги</button>
                </div>
            `;

      document.getElementById("finish-game-btn").onclick = () =>
        onComplete(multiplier);
    }

    spawnFruit();
    update();
  },
};
