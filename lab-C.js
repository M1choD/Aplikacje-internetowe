let map, userMarker;
const GRID = 4;
const SIZE = 520;

const board = document.getElementById("board");
const tray = document.getElementById("tray");
const coordsLabel = document.getElementById("coordsLabel");

let placedCount = 0;
let puzzleActive = false;

init();

function init() {
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }

    map = L.map("map").setView([52.2297, 21.0122], 16);

    L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 19, crossOrigin: true }
    ).addTo(map);

    document.getElementById("btnLocate").onclick = onLocate;
    document.getElementById("btnExport").onclick = onExport;
    document.getElementById("btnPuzzle").onclick = generatePuzzle;

    buildBoard();
}

function buildBoard(){
    board.innerHTML = "";
    for (let i = 0; i < GRID * GRID; i++) {
        const cell = document.createElement("div");
        cell.className = "drop-cell";
        cell.dataset.index = i;
        cell.addEventListener("dragover", e => e.preventDefault());
        cell.addEventListener("drop", onDropPiece);
        board.appendChild(cell);
    }
}

function onLocate() {
    navigator.geolocation.getCurrentPosition(pos => {
        const { latitude, longitude } = pos.coords;
        coordsLabel.textContent = `Współrzędne: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

        if (!userMarker) {
            userMarker = L.marker([latitude, longitude]).addTo(map);
        } else {
            userMarker.setLatLng([latitude, longitude]);
        }
        map.setView([latitude, longitude], 17);
    });
}

function onExport() {
    leafletImage(map, (err, canvas) => {
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = "mapa.png";
        a.click();
    });
}

function generatePuzzle() {
    placedCount = 0;
    tray.innerHTML = "";
    buildBoard();

    leafletImage(map, (err, canvas) => {
        const imgUrl = canvas.toDataURL();

        const pieces = [];
        const w = SIZE / GRID, h = SIZE / GRID;

        for (let r = 0; r < GRID; r++) {
            for (let c = 0; c < GRID; c++) {
                const idx = r * GRID + c;
                pieces.push({
                    index: idx,
                    bg: imgUrl,
                    x: -c * w,
                    y: -r * h
                });
            }
        }

        shuffle(pieces);
        pieces.forEach(p => tray.appendChild(makePiece(p)));

        tray.addEventListener("dragover", e => e.preventDefault());
        tray.addEventListener("drop", onTrayDrop);

        puzzleActive = true;
    });
}

function makePiece(p) {
    const div = document.createElement("div");
    div.className = "piece";
    div.draggable = true;
    div.dataset.index = p.index;
    div.style.backgroundImage = `url(${p.bg})`;
    div.style.backgroundPosition = `${p.x}px ${p.y}px`;
    div.addEventListener("dragstart", e => {
        e.dataTransfer.setData("text/plain", p.index);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.dropEffect = "move";
    });
    return div;
}

function onDropPiece(e) {
    if (!puzzleActive) return;
    e.preventDefault();

    const correct = Number(e.currentTarget.dataset.index);
    const drag = Number(e.dataTransfer.getData("text/plain"));

    const piece = document.querySelector(`.piece[data-index="${drag}"]`);
    if (!piece) return;

    if (drag === correct) {
        e.currentTarget.innerHTML = "";
        e.currentTarget.classList.add("correct");
        e.currentTarget.appendChild(piece);
        piece.draggable = false;
        placedCount++;

        if (placedCount === GRID * GRID) {
            notifyWin();
        }
    } else {
        tray.appendChild(piece);
    }
}

function onTrayDrop(e) {
    e.preventDefault();
    const idx = Number(e.dataTransfer.getData("text/plain"));
    const piece = document.querySelector(`.piece[data-index="${idx}"]`);
    if (piece) tray.appendChild(piece);
}

function notifyWin() {
    if (Notification.permission === "granted") {
        new Notification("✅ Poprawnie ułożono puzzle!");
    }
    alert("✅ Poprawnie ułożono puzzle!");
    console.log("Układ poprawny");
}

function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.random() * (i + 1) | 0;
        [a[i], a[j]] = [a[j], a[i]];
    }
}
