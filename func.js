let dealerCards = [];
let dealerTotal = 0;
let mainDeck = [];
const player = {
    chips: 100,          
    playerCards: [],     
    playerTotal: 0,       
    isAlive: false,       
    hasBlackjack: false   
};

const playerCardsEl = document.getElementById("playerCards");
const playerTotalEl = document.getElementById("playerSum");
const dealerCardsEl = document.getElementById("dealerCards");
const dealerTotalEl = document.getElementById("dealerSum");
const chipsEl = document.getElementById("chips");
const messageEl = document.getElementById("message");

const startBttn = document.getElementById("startBttn");
const continueBttn = document.getElementById("continueBttn");
const stopBttn = document.getElementById("stopBttn");
const restartBttn = document.getElementById("restartBttn");



// Event listeners
continueBttn.addEventListener("click", playerDrawCard);
stopBttn.addEventListener("click", playerStopDrawing);
startBttn.addEventListener("click", () => {
    startBttn.disabled = true;    
    restartBttn.disabled = true;
    startRound();
});
restartBttn.addEventListener("click", () => {
    resetGameState();
    startBttn.disabled = false; 
    restartBttn.disabled = true;   
});


// Starts a new round: resets cards, shuffles deck, deals initial cards
function startRound() {
    player.playerCards = [];
    dealerCards = [];
    mainDeck = createDeck(); 
    player.isAlive = true;
    player.hasBlackjack = false;
    messageEl.textContent = "";

    // Draw two cards each
    player.playerCards.push(drawRandomCard(), drawRandomCard());
    dealerCards.push(drawRandomCard(), drawRandomCard());

    player.playerTotal = calculateTotal(player.playerCards);
    dealerTotal = calculateTotal(dealerCards);

    // Check for instant blackjack 
    if (player.playerTotal === 21) {
        player.hasBlackjack = true;
        player.chips += 20; 
        showMessage("Blackjack! You win 20 chips!");
        finishRound();
    } else {
        updateUI();
        toggleButtons(true); // Enable continue/stop buttons if false :)
    }
}


// Creates a full deck of 52 cards with 4 suits and 13 ranks each
function createDeck() {
    const suits = ["♥", "♦", "♣", "♠"];
    const deck = [];
    for (let suit of suits) {
        for (let num = 1; num <= 13; num++) {
        deck.push({ num, suit });
        }
    }
    return deck;
}


// Draws a random card from the main deck and removes it from the deck
function drawRandomCard() {
    const index = Math.floor(Math.random() * mainDeck.length);
    return mainDeck.splice(index, 1)[0]; 
}


// Face cards count as 10, Ace counts as 11 or 1 depending on total, others as their number
function cardValue(card, currentTotal) {
    if (card.num > 10) {
        return 10; // Jack - 11, Queen - 12, King -13
    }
    if (card.num === 1) {
        // Ace counts as 11 if it doesn't bust the player, else 1
        if (currentTotal + 11 <= 21) {
        return 11;
        } else {
        return 1;
        }
    }
    return card.num;
}


// Calculates the total of cards, adjusting for Aces
function calculateTotal(cards) {
    let total = 0;
    for (let card of cards) {
        total += cardValue(card, total);
    }
    return total;
}


// Player chooses to draw a card
function playerDrawCard() {
    if (!player.isAlive) return;  // Ignore if round ended
    player.playerCards.push(drawRandomCard());
    player.playerTotal = calculateTotal(player.playerCards);
    updateUI();

    if (player.playerTotal > 21) {  // Player busts
        player.chips -= 10;   
        showMessage("Bust! You lose 10 chips.");
        finishRound();
    }
}


// Player chooses to stop drawing cards 
function playerStopDrawing() {
    if (!player.isAlive) return;
    player.isAlive = false;

    // Dealer draws until reaching 17 or more
    while (dealerTotal < 17) {
        dealerCards.push(drawRandomCard());
        dealerTotal = calculateTotal(dealerCards);
    }
    updateUI(true);  // Show dealer's total if stop

    // Determine outcome and update chips/message
    if (dealerTotal > 21 || player.playerTotal > dealerTotal) {
        player.chips += 20;
        showMessage("You win 20 chips!");
    } else if (player.playerTotal === dealerTotal) {
        showMessage("Tie game! No chips lost or gained.");
    } else {
        player.chips -= 10;
        showMessage("Dealer wins! You lose 10 chips.");
    }
    finishRound();
}


// Converts card object to readable string, ex: "A♥", "10♠", "J♦"
function formatCard(card) {
    const names = {1: "A", 11: "J", 12: "Q", 13: "K"};
    return `${names[card.num] || card.num}${card.suit}`;
}


// Updates the UI elements to show cards, totals, chips, and dealer total optionally
function updateUI(showDealerTotal = false) {
    playerCardsEl.textContent = player.playerCards.map(formatCard).join(" ");
    playerTotalEl.textContent = player.playerTotal;
    dealerCardsEl.textContent = dealerCards.map(formatCard).join(" ");
    dealerTotalEl.textContent = showDealerTotal ? dealerTotal : "?"; 
    chipsEl.textContent = `Chips: ${player.chips}`;
}


// Displays a message to the player
function showMessage(msg) {
    messageEl.textContent = msg;
}


// Ends the round, disables buttons and enables restart
function finishRound() {
    player.isAlive = false;
    toggleButtons(false);
    restartBttn.disabled = false;
    updateUI(true);
}


// Enables or disables the continue and stop buttons
function toggleButtons(enabled) {
    continueBttn.disabled = !enabled;
    stopBttn.disabled = !enabled;
}


// Resets the game UI and state for a fresh start
function resetGameState() {
    player.playerCards = [];
    dealerCards = [];
    player.playerTotal = 0;
    dealerTotal = 0;
    player.isAlive = false;
    player.hasBlackjack = false;
    messageEl.textContent = "";
    restartBttn.disabled = true;
    toggleButtons(false);
    updateUI();
}


// Start
resetGameState();
