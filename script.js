alert(
  "Welcome to First Person Boxing!\n\n" +
  "Tutorial:\n" +
  "Arrow Left / Right = Move\n" +
  "Arrow Up / Down = Step in / back\n" +
  "A = Left Hook\n" +
  "S = Right Hook\n" +
  "D = Uppercut\n" +
  "Q = Dodge\n" +
  "E = Block\n\n" +
  "Defeat the opponent!"
);

const enemy = document.getElementById("enemy");
const leftHand = document.getElementById("leftHand");
const rightHand = document.getElementById("rightHand");
const playerHealthBar = document.getElementById("playerHealth");
const enemyHealthBar = document.getElementById("enemyHealth");
const statusText = document.getElementById("statusText");
const roundText = document.getElementById("roundText");
const koText = document.getElementById("koText");
const arena = document.getElementById("arena");

const difficultyInput = prompt("Choose difficulty: easy, medium, hard");
let difficulty = difficultyInput ? difficultyInput.toLowerCase() : "medium";

const difficultySettings = {
  easy: { enemyHealth: 100, enemyDamageMin: 4, enemyDamageMax: 6, enemySpeed: 24, enemyAttackRate: 1300 },
  medium: { enemyHealth: 120, enemyDamageMin: 6, enemyDamageMax: 9, enemySpeed: 32, enemyAttackRate: 950 },
  hard: { enemyHealth: 170, enemyDamageMin: 8, enemyDamageMax: 12, enemySpeed: 42, enemyAttackRate: 700 }
};

if (!difficultySettings[difficulty]) {
  difficulty = "medium";
}

const settings = difficultySettings[difficulty];

let playerHealth = 100;
let enemyHealth = settings.enemyHealth;
let enemyX = 50;
let enemyY = 180;
let gameOver = false;
let isBlocking = false;
let isDodging = false;
let round = 1;

roundText.textContent = "ROUND " + round;

function updateHealth() {
  playerHealthBar.style.width = playerHealth + "%";
  enemyHealthBar.style.width = (enemyHealth / settings.enemyHealth) * 100 + "%";
}

function showMessage(text) {
  statusText.textContent = text;
}

function showKO(text) {
  koText.textContent = text;
  koText.style.display = "block";
}

function updateEnemyPosition() {
  enemy.style.left = enemyX + "%";
  enemy.style.top = enemyY + "px";
}

function animateTemp(element, className, duration = 180) {
  element.classList.add(className);
  setTimeout(() => {
    element.classList.remove(className);
  }, duration);
}

function randomEnemyDamage() {
  return Math.floor(Math.random() * (settings.enemyDamageMax - settings.enemyDamageMin + 1)) + settings.enemyDamageMin;
}

function enemyInRange() {
  return enemyY >= 150;
}

function damageEnemy(amount) {
  if (!enemyInRange()) {
    showMessage("Too far away. Step closer.");
    return;
  }

  enemyHealth -= amount;
  if (enemyHealth < 0) enemyHealth = 0;

  animateTemp(enemy, "enemy-hit", 180);
  updateHealth();

  if (enemyHealth === 0) {
    gameOver = true;
    enemy.classList.add("down");
    showKO("YOU WIN");
    showMessage("The opponent falls to the floor.");
    setTimeout(() => {
      alert("You win!");
    }, 900);
  }
}

function damagePlayer(amount) {
  if (isDodging) {
    showMessage("You dodged the punch!");
    return;
  }

  let finalDamage = amount;

  if (isBlocking) {
    finalDamage = Math.max(1, Math.floor(amount / 3));
    showMessage("You blocked most of the damage.");
  }

  playerHealth -= finalDamage;
  if (playerHealth < 0) playerHealth = 0;

  arena.classList.add("dodge-view");
  setTimeout(() => arena.classList.remove("dodge-view"), 120);

  updateHealth();

  if (playerHealth === 0) {
    gameOver = true;
    showKO("K.O.");
    showMessage("You got knocked out.");
    alert("You lost!");
  }
}

function leftPunch() {
  animateTemp(leftHand, "punch-left", 150);
  damageEnemy(8);
  showMessage("Left hook!");
}

function rightPunch() {
  animateTemp(rightHand, "punch-right", 150);
  damageEnemy(10);
  showMessage("Right hook!");
}

function uppercut() {
  animateTemp(leftHand, "uppercut-left", 180);
  animateTemp(rightHand, "uppercut-right", 180);
  damageEnemy(14);
  showMessage("Uppercut!");
}

function dodge() {
  if (isDodging || gameOver) return;
  isDodging = true;
  arena.classList.add("dodge-view");
  showMessage("You dodged!");

  setTimeout(() => {
    arena.classList.remove("dodge-view");
    isDodging = false;
  }, 280);
}

function block() {
  if (isBlocking || gameOver) return;
  isBlocking = true;
  leftHand.classList.add("block-left");
  rightHand.classList.add("block-right");
  showMessage("Blocking!");

  setTimeout(() => {
    leftHand.classList.remove("block-left");
    rightHand.classList.remove("block-right");
    isBlocking = false;
  }, 350);
}

document.addEventListener("keydown", function(event) {
  if (gameOver) return;

  if (event.key === "ArrowLeft") {
    enemyX += 3;
    if (enemyX > 65) enemyX = 65;
    showMessage("You move left.");
  } else if (event.key === "ArrowRight") {
    enemyX -= 3;
    if (enemyX < 35) enemyX = 35;
    showMessage("You move right.");
  } else if (event.key === "ArrowUp") {
    enemyY += 16;
    if (enemyY > 240) enemyY = 240;
    showMessage("You step closer.");
  } else if (event.key === "ArrowDown") {
    enemyY -= 16;
    if (enemyY < 120) enemyY = 120;
    showMessage("You step back.");
  } else if (event.key === "a" || event.key === "A") {
    leftPunch();
  } else if (event.key === "s" || event.key === "S") {
    rightPunch();
  } else if (event.key === "d" || event.key === "D") {
    uppercut();
  } else if (event.key === "q" || event.key === "Q") {
    dodge();
  } else if (event.key === "e" || event.key === "E") {
    block();
  }

  updateEnemyPosition();
});

function enemyAI() {
  if (gameOver) return;

  const action = Math.random();

  if (enemyY < 160) {
    enemyY += 10;
    showMessage("Opponent steps closer.");
  } else {
    if (action < 0.25) {
      enemyX += Math.random() < 0.5 ? -2 : 2;
      if (enemyX < 35) enemyX = 35;
      if (enemyX > 65) enemyX = 65;
      showMessage("Opponent looks for an opening.");
    } else if (action < 0.55) {
      animateTemp(enemy, "enemy-punch-left", 180);
      damagePlayer(randomEnemyDamage());
      showMessage("Opponent throws a left hook.");
    } else if (action < 0.85) {
      animateTemp(enemy, "enemy-punch-right", 180);
      damagePlayer(randomEnemyDamage() + 1);
      showMessage("Opponent throws a right hook.");
    } else {
      enemyY -= 18;
      if (enemyY < 130) enemyY = 130;
      showMessage("Opponent steps back.");
    }
  }

  updateEnemyPosition();
}

updateEnemyPosition();
updateHealth();
showMessage("Fight started!");

setInterval(enemyAI, settings.enemyAttackRate);