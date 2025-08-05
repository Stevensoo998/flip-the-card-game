const icons = ["💆", "👀", "💨", "🧴", "🦶", "😌", "🧘", "🌿", "💊", "🛏️", "🕯️", "🧖"];

// ---------- DOM CACHE ----------
const gameBoard       = document.getElementById("game-board");
const message         = document.getElementById("message");
const timerDisplay    = document.getElementById("timer");
const restartBtn      = document.getElementById("restart");
const submitModal     = document.getElementById("submitModal");
const yesBtn          = document.getElementById("yesBtn");
const noBtn           = document.getElementById("noBtn");
const nextLevelPrompt = document.getElementById("nextLevelPrompt");
const nextLevelNumber = document.getElementById("next-level-number");
const frontPage       = document.querySelector(".front-page");
const startScreen     = document.getElementById("startScreen");
const startGameBtn    = document.getElementById("startGameBtn");
const countdownEl     = document.getElementById("countdown");
const failOverlay     = document.getElementById("failOverlay");
const retryBtn        = document.getElementById("retryBtn");
const getRewardBtn    = document.getElementById("getRewardBtn");
const loadingOverlay  = document.getElementById("loadingOverlay");
const loadingDots     = document.getElementById("loadingDots");
const leaderboardEl   = document.getElementById("leaderboard");
const closeResultBtn= document.getElementById("closeResultBtn");

// ---------- GAME STATE ----------
let currentLevel = 1;
let timeLeft     = 30;
let timerInterval;
let startTime    = 0;
let timeTaken    = 0;
let finalLevel   = 1;
let loadingDotsInterval;

const iconSets = {
  1: icons.slice(0, 6),   // 3x4 = 12 cards (6 pairs)
  2: icons.slice(0, 8),   // 4x4 = 16 cards (8 pairs)
  3: icons.slice(0,10),   // 5x4 = 20 cards (10 pairs)
  4: icons.slice(0,12)    // 6x4 = 24 cards (12 pairs)
};

let cards = [];
let flipped = [];
let matched = [];

// ---------- HELPERS ----------
function shuffle(arr){ for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()* (i+1));[arr[i],arr[j]]=[arr[j],arr[i]];} }
function formatSeconds(s){ return s.toFixed(2).padStart(5,'0'); }

function loadLeaderboard(){
  fetch("get-leaderboard.php")
    .then(r=>r.json())
    .then(data=>{
      leaderboardEl.innerHTML="";
      data.sort((a,b)=>{
        if(parseInt(b.level)!==parseInt(a.level)) return parseInt(b.level)-parseInt(a.level);
        return parseFloat(a.score)-parseFloat(b.score); // lower time better
      });
      data.slice(0,10).forEach((e,i)=>{
        const li=document.createElement("li");
        li.textContent=`${i+1}. ${e.name} - Level ${e.level} - ${e.score}s`;
        leaderboardEl.appendChild(li);
      });
    })
    .catch(err=>console.error("Leaderboard load error:",err));
}

// ---------- GAME FLOW ----------
startGameBtn.addEventListener("click", () => {
  startScreen.classList.add("hidden");
  countdownEl.classList.remove("hidden");

  let count = 3;
  const countdownText = document.getElementById("countdownText");
  countdownText.textContent = count;

  const ci = setInterval(() => {
    count--;
    if (count === 0) {
      clearInterval(ci);
      countdownEl.classList.add("hidden");
      countdownText.textContent = ""; // clean reset
      document.getElementById("timer").classList.remove("hidden");
      gameBoard.classList.remove("hidden");
      document.querySelector(".header.top").classList.remove("hidden");
      startNewLevel();
    } else {
      countdownText.textContent = count;
    }
  }, 1000);
});


function startTimer(){
  clearInterval(timerInterval);
  let tenths=timeLeft*100;
  timerInterval=setInterval(()=>{
    tenths--; timerDisplay.textContent=`Time Left: ${(tenths/100).toFixed(2)}s`;
    if(tenths<=0){ clearInterval(timerInterval); timerDisplay.textContent="Time Left: 0.00s"; endGame(); }
  },10);
}

function renderCards(){
  gameBoard.className=""; gameBoard.classList.add(`level-${currentLevel}`);
  cards.forEach((icon,i)=>{
    const card=document.createElement("div");
    card.classList.add("card");
    card.dataset.icon=icon; card.dataset.index=i;
    card.addEventListener("click",handleFlip);
    gameBoard.appendChild(card);
  });
}

function handleFlip(e){
  const card=e.currentTarget; const icon=card.dataset.icon; const idx=card.dataset.index;
  if(card.classList.contains("flipped")||card.classList.contains("matched")||flipped.length===2) return;
  card.textContent=icon; card.classList.add("flipped"); flipped.push({card,icon,idx});
  if(flipped.length===2){
    const [a,b]=flipped;
    if(a.icon===b.icon && a.idx!==b.idx){ a.card.classList.add("matched"); b.card.classList.add("matched"); matched.push(a.icon);} else {
      setTimeout(()=>{ [a,b].forEach(o=>{o.card.textContent=""; o.card.classList.remove("flipped");}); },500);
    }
    flipped=[];
    if(matched.length===iconSets[currentLevel].length) endGame();
  }
}

function startNewLevel(){
  gameBoard.innerHTML=""; message.classList.add("hidden"); restartBtn.classList.add("hidden");
  document.getElementById("countdownText").textContent = ""; // Clear countdown text
 matched = [];
flipped = [];
timeLeft = (currentLevel === 4) ? 40 : 30;
startTime = Date.now();
  cards=[...iconSets[currentLevel],...iconSets[currentLevel]]; shuffle(cards);
  renderCards(); startTimer(); timerDisplay.textContent=`Time Left: ${timeLeft.toFixed(2)}s`;
}

function endGame() {
  document.querySelectorAll('.card:not(.matched)').forEach(c => {
    c.removeEventListener("click", handleFlip);
    c.style.cursor = "default";
  });

  if (matched.length === iconSets[currentLevel].length) {
    clearInterval(timerInterval);
    timeTaken = (Date.now() - startTime) / 1000;
    finalLevel = currentLevel;

    if (currentLevel < 4) {
      nextLevelNumber.textContent = currentLevel + 1;
      nextLevelPrompt.classList.remove("hidden");
    } else {
      frontPage.classList.add("hidden");
      showSubmitModal();
    }
  } else {
    failOverlay.classList.remove("hidden");
  }
}


restartBtn.addEventListener("click",()=>{ currentLevel=1; startNewLevel(); });

yesBtn.addEventListener("click", () => {
  nextLevelPrompt.classList.add("hidden");

  const countdown = document.getElementById("countdown");
  const countdownText = document.getElementById("countdownText");

  countdown.classList.remove("hidden");
  countdownText.textContent = "3";
  countdownText.style.fontSize = "4rem";
  countdownText.style.fontWeight = "bold";
  countdownText.style.textAlign = "center";
  countdownText.style.marginTop = "20vh";

  let count = 3;
  const interval = setInterval(() => {
    count--;
    if (count > 0) {
      countdownText.textContent = count;
    } else {
      clearInterval(interval);
      countdown.classList.add("hidden");
      countdownText.textContent = ""; // clear after hide
      currentLevel++;
      startNewLevel();
    }
  }, 1000);
});


noBtn.addEventListener("click",()=>{ nextLevelPrompt.classList.add("hidden"); frontPage.classList.add("hidden"); showSubmitModal(); });
retryBtn.addEventListener("click",()=>{ failOverlay.classList.add("hidden"); startNewLevel(); });
getRewardBtn.addEventListener("click",()=>{ failOverlay.classList.add("hidden"); frontPage.classList.add("hidden"); showSubmitModal(); });

function showSubmitModal() {
  document.getElementById("finalScoreText").textContent = finalLevel;
  document.getElementById("seconds").textContent = `${formatSeconds(timeTaken)} seconds`;
  submitModal.style.display = "block";
}


// ---------- SCORE SUBMISSION ----------
document.getElementById("submitScoreBtn").addEventListener("click",()=>{
  const name=document.getElementById("finalName").value.trim();
  const phone=document.getElementById("finalPhone").value.trim();
  const pdpaChecked=document.getElementById("pdpaCheck").checked;
  if(!name||!phone){ alert("Please enter name & phone"); return; }
  if(!pdpaChecked){ alert("Please agree to the PDPA terms and conditions."); return; }

  // Show loading overlay (moved here instead of inside showSubmitModal)
  submitModal.style.display="none"; loadingOverlay.style.display="flex";
  let dotCount=1; loadingDots.textContent=".";
  loadingDotsInterval=setInterval(()=>{ dotCount=(dotCount%3)+1; loadingDots.textContent=".".repeat(dotCount); },400);

  document.getElementById("submitScoreBtn").disabled=true;

  const body=new URLSearchParams({name,phone,score:timeTaken.toString(),level:finalLevel.toString()}).toString();

  fetch("submit-score.php",{
    method:"POST",
    headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},
    body
  })
  .then(r=>r.json())
  .then(resp=>{
    if(resp.success){
      clearInterval(loadingDotsInterval); loadingOverlay.style.display="none";
      loadLeaderboard();
      showResultPanel();
      document.getElementById("finalName").value=""; document.getElementById("finalPhone").value="";
      document.getElementById("submitScoreBtn").disabled=false;
    } else {
      throw new Error(JSON.stringify(resp));
    }
  })
  .catch(err=>{
    clearInterval(loadingDotsInterval); loadingOverlay.style.display="none";
    alert("Submission failed: "+err.message);
    document.getElementById("submitScoreBtn").disabled=false;
  });
});


// ---------- RESULT PANEL ----------
function showResultPanel(){
  const rewardTextEl = document.getElementById("rewardText");
  const luckyDrawTextEl = document.getElementById("luckyDrawText");
  const positionTextEl = document.getElementById("positionText");

  let reward = "";
  let luckyDraw = "";

  switch(finalLevel) {
    case 1:
      reward = "$10 voucher";
      break;
    case 2:
      reward = "$20 voucher";
      break;
    case 3:
      reward = "$30 voucher";
      break;
    case 4:
      reward = "$30 voucher";
      luckyDraw = "✅ You are entered into a bi-weekly lucky draw for Eye Touch Pro & Q.Lumi!";
      break;
    default:
      reward = "Thank you for playing!";
  }

  rewardTextEl.textContent = `Reward: ${reward}`;
  luckyDrawTextEl.textContent = luckyDraw;
  positionTextEl.textContent = `You completed up to level ${finalLevel}`;

  document.getElementById("resultPanel").style.display = "flex";
}

// ---------- CLOSE RESULT / RESTART GAME ----------
document.getElementById("closeResultBtn").addEventListener("click", () => {
  location.reload();
});

// ---------- INITIAL BOOT ----------
loadLeaderboard();
