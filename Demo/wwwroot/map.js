const byId = id => document.getElementById(id);
const map = byId("map");
const frame = byId("frame");
const play = byId("play");
const craft = byId("craft");
const editor = byId("editor");
const storageKey = "amber.demo.markers.v1";
const examples = [
    { name: "Маяк Лиора", latitude: -11.2, longitude: -71.5 },
    { name: "Порт Альверы", latitude: 24.7, longitude: 95.1 }
];

function project({ latitude, longitude }) {
    return [(longitude + 180) * 1000 / 360, (90 - latitude) * 500 / 180];
}

function place(element, point) {
    const [x, y] = project(point);
    element.style.left = x / 10 + "%";
    element.style.top = y / 5 + "%";
}

const degrees = value => value.toLocaleString("ru-RU", {
    minimumFractionDigits: 1, maximumFractionDigits: 2
}) + "°";

function validPoint(point) {
    return Number.isFinite(point?.latitude) && Math.abs(point.latitude) <= 90 &&
        Number.isFinite(point.longitude) && Math.abs(point.longitude) <= 180;
}

let track = [];
let timer;
function showFrame() {
    const index = Number(frame.value) - 1;
    const point = track[index];
    place(craft, point);
    byId("passed").setAttribute("points", track.slice(0, index + 1).map(project).join(" "));
    byId("lat").textContent = degrees(point.latitude);
    byId("lon").textContent = degrees(point.longitude);
    byId("number").textContent = frame.value.padStart(2, "0") + " / " + track.length;
}

function stop() {
    clearInterval(timer);
    timer = undefined;
    play.ariaLabel = "Воспроизвести";
    byId("playIcon").setAttribute("d", "M7 4l12 8-12 8z");
}

play.onclick = () => {
    if (timer) return stop();
    play.ariaLabel = "Пауза";
    byId("playIcon").setAttribute("d", "M6 4h4v16H6zM14 4h4v16h-4z");
    timer = setInterval(() => {
        frame.value = Number(frame.value) % track.length + 1;
        showFrame();
    }, 350);
};
frame.oninput = () => { stop(); showFrame(); };

async function loadTrack() {
    byId("failure").hidden = true;
    try {
        const response = await fetch("/api/track", { signal: AbortSignal.timeout(5000) });
        if (!response.ok) throw new Error();
        const points = await response.json();
        if (!Array.isArray(points) || points.length !== Number(frame.max) || !points.every(validPoint))
            throw new Error();

        track = points;
        byId("track").setAttribute("points", track.map(project).join(" "));
        for (let i = 4; i < track.length - 1; i += 4) {
            const [x, y] = project(track[i]);
            const tick = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            tick.setAttribute("cx", x);
            tick.setAttribute("cy", y);
            tick.setAttribute("r", 4);
            byId("ticks").append(tick);
        }
        showFrame();
        frame.disabled = play.disabled = craft.hidden = false;
    } catch {
        byId("failure").hidden = false;
    }
}
byId("retry").onclick = loadTrack;

function notice(text, success = false) {
    byId("notice").textContent = text;
    byId("notice").classList.toggle("success", success);
}

function validMarker(item) {
    return validPoint(item) && typeof item.name === "string" &&
        item.name.trim().length > 0 && item.name.length <= 40;
}

function readMarkers() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
        if (Array.isArray(saved) && saved.length <= 50 && saved.every(validMarker)) return saved;
    } catch {
        // Storage can be disabled or contain a broken record.
    }
    notice("Не удалось прочитать маркеры. При новом сохранении список будет заменён.");
    return [];
}

let markers = readMarkers();

function save(next) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
        return false;
    }
    markers = next;
    renderMarkers();
    return true;
}

function renderMarkers() {
    const list = byId("markers");
    list.replaceChildren();
    byId("pins").replaceChildren();
    byId("count").textContent = markers.length + examples.length;
    [...markers, ...examples].forEach((item, index) => {
        const own = index < markers.length;
        const pin = document.createElement("span");
        pin.className = own ? "pin own" : "pin";
        place(pin, item);
        byId("pins").append(pin);

        const row = document.createElement("li");
        const select = document.createElement("button");
        select.className = "quiet";
        const dot = document.createElement("i");
        dot.className = own ? "dot own" : "dot";
        const label = document.createElement("span");
        label.textContent = item.name;
        const coords = document.createElement("small");
        coords.textContent = degrees(item.latitude) + " · " + degrees(item.longitude);
        label.append(coords);
        select.append(dot, label);
        select.onclick = () => {
            document.querySelector(".pin.active")?.classList.remove("active");
            pin.classList.add("active");
            map.scrollIntoView({ block: "nearest" });
        };
        row.append(select);
        if (own) {
            const remove = document.createElement("button");
            remove.className = "quiet";
            remove.ariaLabel = "Удалить " + item.name;
            remove.textContent = "✕";
            remove.onclick = () => {
                if (save(markers.filter(m => m !== item))) notice("Маркер удалён.", true);
                else notice("Не удалось удалить маркер. Проверьте доступ к хранилищу браузера.");
            };
            row.append(remove);
        }
        list.append(row);
    });
}

function openEditor(latitude = "", longitude = "") {
    stop();
    byId("form").reset();
    byId("latitude").value = latitude;
    byId("longitude").value = longitude;
    byId("error").textContent = "";
    editor.showModal();
}

map.onclick = event => {
    const bounds = map.getBoundingClientRect();
    const lat = 90 - (event.clientY - bounds.top) / bounds.height * 180;
    const lon = (event.clientX - bounds.left) / bounds.width * 360 - 180;
    openEditor(lat.toFixed(2), lon.toFixed(2));
};
byId("add").onclick = () => openEditor();
byId("cancel").onclick = () => editor.close();

function coordinate(id) {
    const value = byId(id).value.trim().replace(",", ".");
    return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) ? Number(value) : NaN;
}

byId("form").onsubmit = event => {
    event.preventDefault();
    const error = byId("error");
    const marker = {
        name: byId("name").value.trim(),
        latitude: coordinate("latitude"),
        longitude: coordinate("longitude")
    };
    if (!validMarker(marker)) {
        error.textContent = "Введите название, широту от −90 до 90 и долготу от −180 до 180.";
    } else if (markers.length >= 50) {
        error.textContent = "Сохранено 50 маркеров. Удалите один, чтобы добавить новый.";
    } else if (!save([marker, ...markers])) {
        error.textContent = "Не удалось сохранить. Проверьте доступ и свободное место в хранилище браузера.";
    } else {
        editor.close();
        byId("markers").scrollTop = 0;
        notice("Маркер сохранён в этом браузере.", true);
    }
};
byId("info").onclick = byId("tle").onclick = () => {
    stop();
    byId("about").showModal();
};
byId("close").onclick = () => byId("about").close();
renderMarkers();
loadTrack();
