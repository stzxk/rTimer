import { randomScrambleForEvent } from "https://cdn.cubing.net/v0/js/cubing/scramble";

//html elements/ids
let scrambleE = document.getElementById("scramble"); //scrambleE = scramble element
let timerE = document.getElementById("timer"); //timerE = timer element
let solveListE = document.getElementById("solve-list"); //solveListE = solve list element
let solveHistorySectionE = document.getElementById("solve-history"); //solveHistorySectionE = solve history section element
let scramblePreviewE = document.getElementById('3dScramble');
let settingsE = document.getElementById('navSettingsLink');
let settingsMenuE = document.getElementById('settingsMenu');
let settingsCloseE = document.getElementById('settingsClose');
let inspectionModeToggleE = document.getElementById('inspectionToggle');
let solveHistoryToggleE = document.getElementById('solveHistoryToggle');
let scramble3dToggleE = document.getElementById('scramble3dToggle');


//vars
let isRunning = false;
let timer = null;
let inspectTimer = null;
let timerTime;
let startTime = 0;
let startTimeInspection = 0;
let elapsedTime = 0;
let elapsedTimeInspect = 0;
//must hold down then let go of space
//  to start the timer again after stopping it
//  true=can't start timer, false=can start timer
let keydownStop = false; 
//prevents the timer from starting
// if the spacebar is held down for too short of a time 
// (less than 1 second)
let preventStart = true;
let timeoutId = null;
let inspecting = false;
let inspectionMode = false;
let currentColor = "#ffffff"; //default color of timer text
let inspectDNF = false;
let inspectPlusTwo = false;

// Generate a random scramble
let generateScramble = async () => {
    const scramble = await randomScrambleForEvent("333");
    scrambleE.textContent = scramble;
    scramblePreviewE.setAttribute('scramble', scramble);
}

// Blurs/unblurs all elements during solve/inspection
let blurScreen = (isEnabled, elementNoBlur) => {
    if (isEnabled) {
        document.querySelectorAll("body *").forEach(element => {
            if (element.id !== elementNoBlur) {
                element.classList.add("blurred");
            }
        });
    }
    else {
        document.querySelectorAll("body *").forEach(element => {
            if (element.id !== elementNoBlur) {
                element.classList.remove("blurred");
            }
        });
    }
}

settingsE.addEventListener('click', (event) => {
    settingsMenuE.showModal();
});

settingsCloseE.addEventListener('click', (event) => {
    settingsMenuE.close();
});



inspectionModeToggleE.addEventListener('change', (event) => {
    inspectionMode = (inspectionModeToggleE.checked);
});

solveHistoryToggleE.addEventListener('change', (event) => {
    solveHistorySectionE.hidden = !(solveHistoryToggleE.checked);
});

scramble3dToggleE.addEventListener('change', (event) => {
    if (!(scramble3dToggleE.checked)) {
        scramblePreviewE.classList.add("hidden");
    }
    else {
        scramblePreviewE.classList.remove("hidden");
    }
    
    
});

generateScramble();



let start = () => {
    // Start the timer
    elapsedTimeInspect = 0;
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

let updateInspection = () => {
    const currentTime = Date.now();
    elapsedTimeInspect = (currentTime - startTimeInspection);
    timerTime = 15-(elapsedTimeInspect / 1000).toFixed(0);
    if(timerTime > 0) {
        timerE.textContent = timerTime;
    }
    else if(timerTime === 0 && !isRunning) {
        timerE.textContent = '+2';
        inspectPlusTwo = true;
    }
    else if(timerTime===-2 && !isRunning){
        timerE.textContent = 'DNF';
        inspectDNF = true;
        inspectPlusTwo = false;
    }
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
            elapsedTime = 0;
            keydownStop = true;
            preventStart = true;
            timerE.style.color = "#cd7f31";
            currentColor = timerE.style.color;
            scrambleE.hidden = false;
            solveHistorySectionE.hidden = false;
            scrambleE.textContent = 'Generating scramble...';
            generateScramble();
            blurScreen(false);
            inspecting=false;
            inspectPlusTwo = false;
            inspectDNF = false;
        }
        else if (!isRunning && !keydownStop && !event.repeat) {
            timerE.style.color = "#f63b3b";
            
            timeoutId = setTimeout(() => {
                //timerE.textContent = "0.0";
                timerE.style.color = "green";
                preventStart = false;
                //clearInterval(inspectTimer);
                elapsedTimeInspect = 0;
                
            }, 500); //.5 seconds to start the timer after holding down spacebar
            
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
            timerE.style.color = currentColor;
            clearTimeout(timeoutId);
            
        }
        else {
            if(inspectionMode && !inspecting) {
                startTimeInspection = Date.now() - elapsedTimeInspect;
                timerE.textContent = "15";
                timerE.style.color = "#f6c73b";
                currentColor = timerE.style.color;
                inspecting=true;
                inspectTimer=setInterval(updateInspection, 1000);
                preventStart = true;
                clearTimeout(timeoutId);
            blurScreen(true, 'timer');
                //scrambleE.hidden = true;
                //solveHistorySectionE.hidden = true;
                
            }
            else {
                timerE.style.color = "#ffffff";
                currentColor = timerE.style.color;
                clearInterval(inspectTimer);
                start();
                blurScreen(true, 'timer');
                //scrambleE.hidden = true;
                //solveHistorySectionE.hidden = true;
                
            }
        
            
        }
    }

});



