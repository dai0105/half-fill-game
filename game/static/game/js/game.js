const titleScreen =
    document.getElementById("title-screen");

const gameScreen =
    document.getElementById("game-screen");

const resultScreen =
    document.getElementById("result-screen");

const gameStartButton =
    document.getElementById("game-start-button");

const retryButton =
    document.getElementById("retry-button");

const backTitleButton =
    document.getElementById("back-title-button");

const pourButton =
    document.getElementById("pour-button");

const liquid =
    document.getElementById("liquid");

const roundResult =
    document.getElementById("round-result");

const roundTarget =
    document.getElementById("round-target");

const roundActual =
    document.getElementById("round-actual");

const roundError =
    document.getElementById("round-error");

const roundEvaluation =
    document.getElementById("round-evaluation");

const nextRoundButton =
    document.getElementById("next-round-button");

const totalErrorDisplay =
    document.getElementById("total-error");

const averageErrorDisplay =
    document.getElementById("average-error");

const resultHistory =
    document.getElementById("result-history");

const resultScore =
    document.getElementById("result-score");

const resultRank =
    document.getElementById("result-rank");

const rankMessage =
    document.getElementById("rank-message");

const bestScoreDisplay =
    document.getElementById("best-score");

let roundResults = [];

// =========================
// 注ぐ状態
// =========================

let fillHeight = 0;
let pourTimer = null;
let isPouring = false;
let roundFinished = false;

// =========================
// 液体表示
// =========================

function updateLiquidDisplay() {

    const displayHeight =
        Math.min(Math.max(fillHeight, 0), 1);

    liquid.style.height =
        `${displayHeight * 100}%`;
}

// =========================
// 注ぎ始める
// =========================

function startPouring() {

    if (isPouring || roundFinished) {
        return;
    }

    isPouring = true;

    pourTimer = setInterval(() => {

        fillHeight += 0.005;

        if (fillHeight >= 1) {

            fillHeight = 1;

            updateLiquidDisplay();

            stopPouring();

            judgeRound();

            return;
        }

        updateLiquidDisplay();

    }, 20);
}

// =========================
// 注ぐのを止める
// =========================

function stopPouring() {

    if (!isPouring) {
        return;
    }

    isPouring = false;

    if (pourTimer !== null) {

        clearInterval(pourTimer);

        pourTimer = null;
    }
}

// =========================
// 注ぐボタン
// =========================

pourButton.addEventListener(
    "pointerdown",
    (event) => {

        event.preventDefault();

        pourButton.setPointerCapture(
            event.pointerId
        );

        startPouring();
    }
);


pourButton.addEventListener(
    "pointerup",
    (event) => {

        event.preventDefault();

        stopPouring();

        judgeRound();
    }
);


pourButton.addEventListener(
    "pointercancel",
    () => {

        stopPouring();
    }
);

// =========================
// 画面切り替え
// =========================

function showScreen(screen) {

    titleScreen.hidden = true;
    gameScreen.hidden = true;
    resultScreen.hidden = true;

    screen.hidden = false;
}

// =========================
// ROUND設定
// =========================

const rounds = [
    { shape: "straight" },
    { shape: "wide-top" },
    { shape: "wide-bottom" },
    { shape: "round" },
    { shape: "waist" }
];

// =========================
// TARGET生成
// =========================

function generateTarget() {

    let target;

    do {
        target =
            Math.floor(
                Math.random() * 61
            ) + 20;

    } while (
        target % 5 === 0
    );

    return target;
}

function generateRoundTargets() {

    rounds.forEach((round) => {

        round.target =
            generateTarget();

    });
}

let currentRound = 0;

const roundDisplay =
    document.getElementById("round-display");

const targetDisplay =
    document.getElementById("target-display");

const targetMessage =
    document.getElementById("target-message");

const glass =
    document.getElementById("glass");

// =========================
// ROUND準備
// =========================

function setupRound() {

    const round = rounds[currentRound];

    fillHeight = 0;
    roundFinished = false;

    stopPouring();

    updateLiquidDisplay();

    roundResult.hidden = true;

    // ROUND表示
    roundDisplay.textContent =
        `${currentRound + 1} / ${rounds.length}`;

    // TARGET表示
    targetDisplay.textContent =
        `${round.target}%`;

    targetMessage.textContent =
        `${round.target}%`;

    // 前の容器クラスを削除
    glass.className = "";

    // 今回の容器を設定
    glass.classList.add(
        "glass",
        `glass-${round.shape}`
    );

    // 最終ROUNDだけボタン表示を変更
    if (currentRound === rounds.length - 1) {

        nextRoundButton.textContent =
            "RESULT →";

    } else {

        nextRoundButton.textContent =
            "NEXT ROUND →";
    }
}

// =========================
// GAME START
// =========================

gameStartButton.addEventListener("click", () => {

    currentRound = 0;

    roundResults = [];

    generateRoundTargets();

    setupRound();

    showScreen(gameScreen);

});

// =========================
// 容量計算
// =========================

// ① STRAIGHT
function straightCapacity(h) {

    return h;
}


// ② WIDE TOP
function wideTopCapacity(h) {

    const volume =
        0.3025 * h
        + 0.2475 * h ** 2
        + 0.0675 * h ** 3;

    return volume / 0.6175;
}


// ③ WIDE BOTTOM
function wideBottomCapacity(h) {

    const volume =
        h
        - 0.45 * h ** 2
        + 0.0675 * h ** 3;

    return volume / 0.6175;
}


// ④ ROUND
function roundCapacity(h) {

    const volume =
        0.55 * h
        + 1.8 * h ** 2
        - 1.2 * h ** 3;

    return volume / 1.15;
}


// ⑤ WAIST
function waistCapacity(h) {

    const volume =
        h
        - 1.3 * h ** 2
        + (13 / 15) * h ** 3;

    return volume / (17 / 30);
}

function calculateCapacity(shape, height) {

    const h =
        Math.min(
            Math.max(height, 0),
            1
        );

    switch (shape) {

        case "straight":
            return straightCapacity(h);

        case "wide-top":
            return wideTopCapacity(h);

        case "wide-bottom":
            return wideBottomCapacity(h);

        case "round":
            return roundCapacity(h);

        case "waist":
            return waistCapacity(h);

        default:
            return h;
    }
}

// =========================
// ROUND判定
// =========================

function judgeRound() {

    if (roundFinished) {
        return;
    }

    roundFinished = true;

    const round =
        rounds[currentRound];

    // 液面高さから実際の容量率を計算
    const capacityRatio =
        calculateCapacity(
            round.shape,
            fillHeight
        );

    const actualPercent =
        capacityRatio * 100;

    // TARGETとの差
    const error =
        Math.abs(
            actualPercent - round.target
        );

    // ROUND結果を保存
    roundResults.push({
        round: currentRound + 1,
        shape: round.shape,
        target: round.target,
        actual: actualPercent,
        error: error
    });


    // 結果表示
    roundTarget.textContent =
        `${round.target.toFixed(1)}%`;

    roundActual.textContent =
        `${actualPercent.toFixed(1)}%`;

    roundError.textContent =
        `${error.toFixed(1)}%`;


    // 評価
    if (error <= 1) {

        roundEvaluation.textContent =
            "PERFECT!";

    } else if (error <= 3) {

        roundEvaluation.textContent =
            "EXCELLENT!";

    } else if (error <= 5) {

        roundEvaluation.textContent =
            "GREAT!";

    } else if (error <= 10) {

        roundEvaluation.textContent =
            "GOOD!";

    } else {

        roundEvaluation.textContent =
            "TOO FAR!";
    }


    // ROUND結果を表示
    roundResult.hidden = false;
}

// =========================
// NEXT ROUND
// =========================

nextRoundButton.addEventListener("click", () => {

    // まだ次のROUNDがある
    if (currentRound < rounds.length - 1) {

        currentRound++;

        setupRound();

        return;
    }


    // ROUND 5まで終了
    showFinalResult();
});

// =========================
// FINAL RESULT
// =========================

function showFinalResult() {

    // =========================
    // TOTAL ERROR
    // =========================

    const totalError =
        roundResults.reduce(
            (total, result) => {
                return total + result.error;
            },
            0
        );


    // =========================
    // AVERAGE ERROR
    // =========================

    const averageError =
        totalError / roundResults.length;

    // =========================
    // SCORE
    // =========================

    const score =
        calculateScore(averageError);

    saveBestScore(score);

    // RANK
    const rankResult =
        calculateRank(score);


    // 結果表示
    totalErrorDisplay.textContent =
        `${totalError.toFixed(1)}%`;

    averageErrorDisplay.textContent =
        `${averageError.toFixed(1)}%`;

    resultScore.textContent =
        score.toLocaleString("ja-JP");

    resultRank.textContent =
        rankResult.rank;

    rankMessage.textContent =
        rankResult.message;


    // =========================
    // ROUND RESULTS
    // =========================

    resultHistory.innerHTML = "";

    roundResults.forEach((result) => {

        const row =
            document.createElement("div");

        row.classList.add(
            "result-history-item"
        );

        row.innerHTML = `
            <p>
                <strong>
                    ROUND ${result.round}
                </strong>
            </p>

            <p>
                TARGET
                ${result.target.toFixed(1)}%
            </p>

            <p>
                YOU
                ${result.actual.toFixed(1)}%
            </p>

            <p>
                ERROR
                ${result.error.toFixed(1)}%
            </p>
        `;

        resultHistory.appendChild(row);
    });


    // =========================
    // 結果画面を表示
    // =========================

    showScreen(resultScreen);
}

// =========================
// SCORE計算
// =========================

function calculateScore(averageError) {

    const score =
        10000 - (averageError * 500);

    return Math.max(
        Math.round(score),
        0
    );
}

// =========================
// RANK判定
// =========================

function calculateRank(score) {

    if (score >= 9500) {

        return {
            rank: "S+",
            message: "目分量マスター！"
        };
    }

    if (score >= 9000) {

        return {
            rank: "S",
            message: "ほぼ完璧な目分量！"
        };
    }

    if (score >= 8000) {

        return {
            rank: "A",
            message: "かなり正確！"
        };
    }

    if (score >= 6500) {

        return {
            rank: "B",
            message: "いい感覚です！"
        };
    }

    if (score >= 5000) {

        return {
            rank: "C",
            message: "まずまずの目分量！"
        };
    }

    return {
        rank: "D",
        message: "もう一度挑戦してみよう！"
    };
}

// =========================
// ゲームリセット
// =========================

function resetGame() {

    stopPouring();

    currentRound = 0;

    roundResults = [];

    fillHeight = 0;

    roundFinished = false;

    generateRoundTargets();

    updateLiquidDisplay();

    setupRound();
}

// =========================
// PLAY AGAIN
// =========================

retryButton.addEventListener("click", () => {

    resetGame();

    showScreen(gameScreen);
});

// =========================
// TITLE
// =========================

backTitleButton.addEventListener("click", () => {

    stopPouring();

    fillHeight = 0;

    updateLiquidDisplay();

    showScreen(titleScreen);
});

// =========================
// BEST SCORE
// =========================

function getBestScore() {

    const savedScore =
        localStorage.getItem(
            "halfFillBestScore"
        );

    if (savedScore === null) {
        return 0;
    }

    return Number(savedScore);
}

function updateBestScoreDisplay() {

    const bestScore =
        getBestScore();

    if (bestScore === 0) {

        bestScoreDisplay.textContent =
            "🏆 ---";

        return;
    }

    bestScoreDisplay.textContent =
        `🏆 ${bestScore.toLocaleString("ja-JP")}`;
}

function saveBestScore(score) {

    const bestScore =
        getBestScore();

    if (score > bestScore) {

        localStorage.setItem(
            "halfFillBestScore",
            String(score)
        );

        updateBestScoreDisplay();
    }
}

// =========================
// 初期表示
// =========================

updateBestScoreDisplay();