const options = ["0", "32", "15", "19", "4", "21", "2", "25", "17", "34", "6", "27", "13", "36", "11", "30", "8", "23", "10", "5", "24", "16", "33", "1", "20", "14", "31", "9", "22", "18", "29", "7", "28", "12", "35", "3", "26"];

const redNumbers = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

let startAngle = 0;
let arc = Math.PI / (options.length / 2);
let spinTimeout = null;
let spinArcStart = 10;
let spinTime = 0;
let spinTimeTotal = 0;
let ctx;

let saldo = 0;
let currentBet = null;

window.onload = async function() {
    drawRouletteWheel();
    await loadUserSaldo();
    updateSaldoDisplay();
};

async function loadUserSaldo() {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (!userData) return;

    try {
        const response = await fetch(`../api/v1/billetera/index.php/${userData.id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
            }
        });
        const data = await response.json();
        saldo = data.saldo;
    } catch (err) {
        console.error("Error al obtener saldo:", err);
        saldo = 0;
    }
}

async function updateSaldoBackend() {
    const userData = JSON.parse(localStorage.getItem('userData'));
    await fetch(`../api/v1/billetera/index.php`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({
            usuario_id: userData.id,
            saldo: saldo
        })
    });

    userData.saldo = saldo;
    localStorage.setItem('userData', JSON.stringify(userData));
}

function updateSaldoDisplay() {
    document.getElementById("saldoActual").innerText = saldo;
}


function drawRouletteWheel() {
    const canvas = document.getElementById("wheelCanvas");
    if (canvas.getContext) {
        const outsideRadius = 200;
        const textRadius = 160;
        const insideRadius = 125;

        ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, 500, 500);

        ctx.strokeStyle = "black";
        ctx.lineWidth = 2;
        ctx.font = 'bold 16px Helvetica, Arial';

        for (let i = 0; i < options.length; i++) {
            const angle = startAngle + i * arc;

          
            const num = parseInt(options[i]);
            let color = "";
            if (num === 0) {
                color = "green";
            } else if (redNumbers.includes(num)) {
                color = "#E74C3C"; 
            } else {
                color = "#2C3E50"; 
            }

            ctx.fillStyle = color;

          
            ctx.beginPath();
            ctx.arc(250, 250, outsideRadius, angle, angle + arc, false);
            ctx.arc(250, 250, insideRadius, angle + arc, angle, true);
            ctx.stroke();
            ctx.fill();

          
            ctx.save();
            ctx.fillStyle = "white";
            ctx.translate(250 + Math.cos(angle + arc / 2) * textRadius,
                250 + Math.sin(angle + arc / 2) * textRadius);
            ctx.rotate(angle + arc / 2 + Math.PI / 2);
            const text = options[i];
            ctx.fillText(text, -ctx.measureText(text).width / 2, 0);
            ctx.restore();
        }

       
        ctx.fillStyle = "#FFD700"; 
        ctx.beginPath();
        ctx.arc(250, 250, insideRadius - 10, 0, Math.PI * 2, true);
        ctx.fill();

        ctx.fillStyle = "black";
        ctx.beginPath();
        ctx.arc(250, 250, insideRadius - 20, 0, Math.PI * 2, true);
        ctx.fill();

       
        ctx.fillStyle = "white";
        ctx.font = "bold 20px Arial";
        const textCenter = "HERE WE GO";
        ctx.fillText(textCenter, 250 - ctx.measureText(textCenter).width / 2, 250 + 8);
    }
}


function spin() {
    spinArcStart = Math.random() * 10 + 10;
    spinTime = 0;
    spinTimeTotal = Math.random() * 3 + 4 * 1000;
    rotateWheel();
}

function rotateWheel() {
    spinTime += 30;
    if (spinTime >= spinTimeTotal) {
        stopRotateWheel();
        return;
    }
  
    const spinAngle = spinArcStart - easeOut(spinTime, 0, spinArcStart, spinTimeTotal);
    startAngle += (spinAngle * Math.PI / 180);
    drawRouletteWheel();
    spinTimeout = setTimeout(rotateWheel, 30);
}

function stopRotateWheel() {
    clearTimeout(spinTimeout);

   
    const degrees = startAngle * 180 / Math.PI + 90;
    const arcd = arc * 180 / Math.PI;
    const index = Math.floor((360 - degrees % 360) / arcd);

    ctx.save();
    const text = options[index];
    ctx.restore();

    processResult(text);
}

function easeOut(t, b, c, d) {
    const ts = (t /= d) * t;
    const tc = ts * t;
    return b + c * (tc + -3 * ts + 3 * t);
}



function toggleInputs() {
    const tipo = document.getElementById("tipoApuesta").value;
    const numInput = document.getElementById("containerNumero");
    const numField = document.getElementById("numeroElegido");

    if (tipo === "pleno") {
        numInput.classList.remove("hidden");
        numField.setAttribute("required", "true");
    } else {
        numInput.classList.add("hidden");
        numField.removeAttribute("required");
        numField.value = "";
    }
}


document.getElementById("betForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const monto = parseInt(document.getElementById("montoApuesta").value);
    const tipo = document.getElementById("tipoApuesta").value;
    const numero = document.getElementById("numeroElegido").value;

    if (monto > saldo) {
        alert("No tienes suficiente saldo.");
        return;
    }

    currentBet = {
        monto: monto,
        tipo: tipo,
        numero: numero ? parseInt(numero) : null
    };


    saldo -= monto;
    updateSaldoDisplay();
    await updateSaldoBackend();


    try {
        const modalEl = document.getElementById('staticBackdrop');
        if (typeof bootstrap !== 'undefined') {
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
        } else {
            
            const backdrop = document.querySelector('.modal-backdrop');
            if (backdrop) backdrop.remove();
            modalEl.classList.remove('show');
            modalEl.style.display = 'none';
            document.body.classList.remove('modal-open');
            document.body.style.overflow = '';
        }
    } catch (error) {
        console.error("Error cerrando modal:", error);
    }

    document.getElementById("statusMsg").className = "btn btn-warning";
    document.getElementById("statusMsg").innerText = "Estado: Girando...";
    document.getElementById("btnApostarModal").disabled = true;

    spin();
});


async function processResult(winningNumberStr) {
    const winningNumber = parseInt(winningNumberStr);
    const isRed = redNumbers.includes(winningNumber);
    const isBlack = !isRed && winningNumber !== 0;
    const isZero = winningNumber === 0;
    const isEven = (winningNumber !== 0 && winningNumber % 2 === 0);
    const isOdd = (winningNumber !== 0 && winningNumber % 2 !== 0);

    let ganancia = 0;
    let gano = false;

    if (currentBet) {
        switch (currentBet.tipo) {
            case "pleno":
                if (currentBet.numero === winningNumber) {
                    ganancia = currentBet.monto * 36;
                    gano = true;
                }
                break;
            case "par":
                if (isEven) {
                    ganancia = currentBet.monto * 2;
                    gano = true;
                }
                break;
            case "impar":
                if (isOdd) {
                    ganancia = currentBet.monto * 2;
                    gano = true;
                }
                break;
            case "rojo":
                if (isRed) {
                    ganancia = currentBet.monto * 2;
                    gano = true;
                }
                break;
            case "negro":
                if (isBlack) {
                    ganancia = currentBet.monto * 2;
                    gano = true;
                }
                break;
            case "verde":
                if (isZero) {
                    ganancia = currentBet.monto * 36;
                    gano = true;
                }
                break;
        }
    }

    if (gano) {
        saldo += ganancia;
        await updateSaldoBackend();
        document.getElementById("statusMsg").className = "btn btn-success";
        document.getElementById("statusMsg").innerText = `¡GANASTE! Salió el ${winningNumber}`;
        alert(`¡Ganaste $${ganancia}! Salió el número ${winningNumber}`);
    } else {
        await updateSaldoBackend();
        document.getElementById("statusMsg").className = "btn btn-danger";
        document.getElementById("statusMsg").innerText = `Perdiste. Salió el ${winningNumber}`;
    }

    updateSaldoDisplay();
    document.getElementById("btnApostarModal").disabled = false;

    updateHistory(winningNumber, isRed, isZero, gano, ganancia);
}

function updateHistory(number, isRed, isZero, gano, ganancia) {
    const container = document.getElementById("lastNumbers");
    const btn = document.createElement("button");
    btn.type = "button";

    let btnClass = "btn-dark";
    if (isRed) btnClass = "btn-danger";
    if (isZero) btnClass = "btn-success";

    btn.className = `btn ${btnClass}`;
    btn.innerText = number;

    container.prepend(btn);
    if (container.children.length > 10) {
        container.lastElementChild.remove();
    }

    const tbody = document.querySelector("#historyTable tbody");
    const row = document.createElement("tr");

    const colorGanancia = gano ? "green" : "red";
    const signo = gano ? "+" : "-";
    const valorMostrado = gano ? (ganancia - currentBet.monto) : currentBet.monto;

    row.innerHTML = `
    <td>${currentBet.tipo} ${currentBet.numero !== null ? `(${currentBet.numero})` : ''}</td>
    <td>$${currentBet.monto}</td>
    <td><strong>${number}</strong></td>
    <td style="color: ${colorGanancia}; font-weight: bold;">${signo}$${valorMostrado}</td>
  `;

    tbody.prepend(row);
}