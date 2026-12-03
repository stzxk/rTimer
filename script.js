import { randomScrambleForEvent } from "https://cdn.cubing.net/v0/js/cubing/scramble";

//html elements/ids
let scrambleE = document.getElementById("scramble"); //scrambleE = scramble element
let timerE = document.getElementById("timer"); //timerE = timer element
let solveListE = document.getElementById("solve-list"); //solveListE = solve list element

//vars
let isRunning = false;
let timer = null;
let startTime = 0;
let elapsedTime = 0;
//must hold down then let go of space
//  to start the timer again after stopping it
//  true=can't start timer, false=can start timer
let keydownStop = false; 
//prevents the timer from starting
// if the spacebar is held down for too short of a time 
// (less than 1 second)
let preventStart = true;
let timeoutId = null;

// Generate a random scramble
let generateScramble = async () => {
    const scramble = await randomScrambleForEvent("333");
    scrambleE.textContent = scramble;
}

generateScramble();


let start = () => {
    // Start the timer
    if(!isRunning) {
        isRunning = true;
        startTime = Date.now() - elapsedTime;
        timer=setInterval(update, 10);
        
    }
};

let update = () => {
    // Update the timer display
    const currentTime = Date.now();
    elapsedTime = currentTime - startTime;
    timerE.textContent = (elapsedTime / 1000).toFixed(1);
    
}

document.body.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
        event.preventDefault();
        
        if (isRunning) {
            // Stop the timer
            isRunning = false;
            clearInterval(timer);
            timerE.textContent = (elapsedTime / 1000).toFixed(2);
            // Add the elapsed time to the solve history
            const li = document.createElement("li");
            li.textContent = (elapsedTime / 1000).toFixed(2);
            solveListE.appendChild(li);
            // Reset elapsed time for the next solve
            elapsedTime = 0;
            keydownStop = true;
            preventStart = true;
            timerE.style.color = "#cd7f31";
            scrambleE.textContent = 'Generating scramble...';
            generateScramble();
        }
        else if (!isRunning && !keydownStop && !event.repeat) {
            timerE.style.color = "#f6d43b";
            timeoutId = setTimeout(() => {
                timerE.textContent = "0.0";
                timerE.style.color = "green";
                preventStart = false;
                
            }, 1000);
            
        }
    }
});

document.body.addEventListener("keyup", (event) => {
    if (event.code === "Space") {
        event.preventDefault();
        if (!isRunning && keydownStop) {
            keydownStop = false;
            
        }
        else if (preventStart) {
            timerE.style.color = "#cd7f31";
            clearTimeout(timeoutId);
            return;
        }
        else {
            timerE.style.color = "#CD4631";
            start();
            scrambleE.textContent = '';
        }
    }
});


