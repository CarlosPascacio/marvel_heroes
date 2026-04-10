let imagenes = [];
imagenes["Iron Man"] = "img/iro.gif";
imagenes["Spider Man"] = "img/spi.gif";
imagenes["Captain America"] = "img/cap.gif";
imagenes["Cyclops"] = "img/cic.gif";
imagenes["Rogue"] = "img/rog.gif";
imagenes["Storm"] = "img/sto.gif";
imagenes["Cable"] = "img/cab.gif";
imagenes["Magneto"] = "img/mag.gif";
imagenes["Omega Red"] = "img/omg.gif";
imagenes["Wolverine"] = "img/wol.gif";
imagenes["War Machine"] = "img/war.gif";
imagenes["Psylocke"] = "img/psy.gif";
imagenes["Venom"] = "img/ven.gif";
imagenes["Hulk"] = "img/hul.gif";
imagenes["Juggernaut"] = "img/jug.gif";
imagenes["Colossus"] = "img/col.gif";

let repertorio = [];
repertorio.push(new Heroe("Iron Man", 100, 30, "• • •", "I'm Iron Man!", "Héroe"));
repertorio.push(new Heroe("Spider Man", 80, 20, "• • • • •", "Look Out! Here Comes The Spiderman", "Héroe"));
repertorio.push(new Heroe("Captain America", 100, 30, "• • • •", "Thumbs Up Soldier!", "Héroe"));
repertorio.push(new Heroe("Cyclops", 80, 40, "• • ", "Dreams, Don't Die!", "Héroe"));
repertorio.push(new Heroe("Rogue", 60, 50, "• • •", "Guess you more bark than bite.", "Héroe"));
repertorio.push(new Heroe("Storm", 80, 40, "• • •", "You now face Storm of the X-Men.", "Héroe"));
repertorio.push(new Heroe("Cable", 100, 30, "• •", "Keep Moving, Old Man!", "Antihéroe"));
repertorio.push(new Heroe("Magneto", 120, 50, "• • •", "The time for subtlety is passing. Now is the time for change.", "Villano"));
repertorio.push(new Heroe("Omega Red", 80, 30, "• • •", "My coils will drain your life!", "Villano"));
repertorio.push(new Heroe("Wolverine", 200, 40, "• • •", "Let's go bub!", "Antihéroe"));
repertorio.push(new Heroe("War Machine", 100, 40, "• •", "Proton Cannon!", "Héroe"));
repertorio.push(new Heroe("Psylocke", 50, 60, "• • • •", "Your skills don't compare to mine!", "Héroe"));
repertorio.push(new Heroe("Venom", 100, 50, "• • • •", "We Are Venom!", "Villano"));
repertorio.push(new Heroe("Hulk", 200, 80, "•", "Hulk Smash!!!", "Héroe"));
repertorio.push(new Heroe("Juggernaut", 180, 70, "•", "I'am The Juggernaut, Bitch!", "Villano"));
repertorio.push(new Heroe("Colossus", 160, 60, "• •", "Four or five moments — that's all it takes to be a hero.", "Héroe"));

const SLOT_MAX_MS = 2000;

let preselectedIndex = null;
let playerHero = null;
let enemyHero = null;
let currentView = "carousel";
let currentPhase = "selection";

let carouselFocusAbort = null;
let carouselFocusRaf = null;
let carouselScrollSettleTimer = null;

const el = {
    phaseSelection: () => document.getElementById("phase-selection"),
    phaseRival: () => document.getElementById("phase-rival"),
    phaseCombat: () => document.getElementById("phase-combat"),
    carouselHost: () => document.getElementById("carousel-host"),
    previewPanel: () => document.getElementById("preview-panel"),
    previewContent: () => document.getElementById("preview-content"),
    previewHint: () => document.querySelector("#preview-panel .preview-panel__hint"),
    btnConfirm: () => document.getElementById("btn-confirm-player"),
    btnRandomEnemy: () => document.getElementById("btn-random-enemy"),
    slotReel: () => document.getElementById("slot-reel"),
    slotImg: () => document.getElementById("slot-img"),
    slotName: () => document.getElementById("slot-name"),
    slotStatus: () => document.getElementById("slot-status"),
    combatPlayerSprite: () => document.getElementById("combat-player-sprite"),
    combatEnemySprite: () => document.getElementById("combat-enemy-sprite"),
    combatPlayerName: () => document.getElementById("combat-player-name"),
    combatEnemyName: () => document.getElementById("combat-enemy-name"),
    combatPlayerHp: () => document.getElementById("combat-player-hp"),
    combatEnemyHp: () => document.getElementById("combat-enemy-hp"),
    combatMessage: () => document.getElementById("combat-message"),
};

function phaseEl(which) {
    if (which === "selection") return el.phaseSelection();
    if (which === "rival") return el.phaseRival();
    return el.phaseCombat();
}

function showPhaseImmediate(which) {
    el.phaseSelection().hidden = which !== "selection";
    el.phaseRival().hidden = which !== "rival";
    el.phaseCombat().hidden = which !== "combat";
    currentPhase = which;
}

function showPhase(which) {
    if (which === currentPhase) return;

    const from = phaseEl(currentPhase);
    const to = phaseEl(which);

    // Prepare target
    to.hidden = false;
    to.classList.remove("phase-enter", "phase-enter-active", "phase-leave", "phase-leave-active");
    to.classList.add("phase-enter");

    // Start leaving current
    from.classList.remove("phase-enter", "phase-enter-active", "phase-leave", "phase-leave-active");
    from.classList.add("phase-leave");

    requestAnimationFrame(() => {
        from.classList.add("phase-leave-active");
        to.classList.add("phase-enter-active");
    });

    window.setTimeout(() => {
        from.hidden = true;
        from.classList.remove("phase-leave", "phase-leave-active");
        to.classList.remove("phase-enter", "phase-enter-active");
        currentPhase = which;
    }, 280);
}

function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
}

function renderPreview(heroe) {
    const panel = el.previewPanel();
    const content = el.previewContent();
    const hint = el.previewHint();
    if (!heroe) {
        panel.classList.add("preview-panel--empty");
        content.classList.add("hidden");
        hint.classList.remove("hidden");
        return;
    }
    panel.classList.remove("preview-panel--empty");
    hint.classList.add("hidden");
    content.classList.remove("hidden");
    panel.classList.remove("preview-panel--animate");
    void panel.offsetWidth;
    panel.classList.add("preview-panel--animate");
    const quoteShort =
        heroe.frase.length > 120 ? heroe.frase.slice(0, 117).trim() + "…" : heroe.frase;
    const imgSrc = escapeHtml(heroe.imagen.src);
    const catClass =
        heroe.categoria === "Villano"
            ? "preview-panel__ribbon--villain"
            : heroe.categoria === "Antihéroe"
              ? "preview-panel__ribbon--antihero"
              : "preview-panel__ribbon--hero";
    content.innerHTML =
        `<div class="preview-panel__layout">` +
        `<div class="preview-panel__portrait" aria-hidden="true">` +
        `<span class="preview-panel__ribbon ${catClass}">${escapeHtml(heroe.categoria)}</span>` +
        `<img class="preview-panel__portrait-img" src="${imgSrc}" alt="${escapeHtml(heroe.nombre)}" width="120" height="140" loading="lazy" />` +
        `</div>` +
        `<div class="preview-panel__body">` +
        `<h2 class="preview-panel__title">${escapeHtml(heroe.nombre)}</h2>` +
        `<div class="preview-panel__stats-grid" role="list">` +
        `<div class="preview-panel__stat" role="listitem"><span class="preview-panel__stat-label">Salud</span><span class="preview-panel__stat-value">${heroe.salud}</span></div>` +
        `<div class="preview-panel__stat" role="listitem"><span class="preview-panel__stat-label">Ataque</span><span class="preview-panel__stat-value">${heroe.ataque}</span></div>` +
        `<div class="preview-panel__stat preview-panel__stat--wide" role="listitem"><span class="preview-panel__stat-label">Velocidad</span><span class="preview-panel__stat-value preview-panel__stat-dots">${escapeHtml(heroe.velocidad)}</span></div>` +
        `<div class="preview-panel__stat" role="listitem"><span class="preview-panel__stat-label">Tipo</span><span class="preview-panel__stat-value">${escapeHtml(heroe.categoria)}</span></div>` +
        `</div>` +
        `<p class="preview-panel__quote">${escapeHtml(quoteShort)}</p>` +
        `</div></div>`;
}

/** Rejilla: clic elige carta. Carrusel: la selección la marca la carta centrada (ver applyCenterSelection). */
function setPreselected(index) {
    preselectedIndex = index;
    document.querySelectorAll(".hero-card").forEach((card, i) => {
        card.classList.toggle("is-preselected", i === index);
    });
    renderPreview(index !== null ? repertorio[index] : null);
    el.btnConfirm().disabled = index === null;
}

/** Carrusel: la carta más cercana al centro del carril es la seleccionada. */
function applyCenterSelection(index) {
    if (index < 0 || index >= repertorio.length) return;
    if (preselectedIndex === index) return;
    preselectedIndex = index;
    document.querySelectorAll(".hero-card").forEach((card, i) => {
        card.classList.toggle("is-preselected", i === index);
    });
    renderPreview(repertorio[index]);
    el.btnConfirm().disabled = false;
}

function scrollCardToCenter(index, instant) {
    const track = document.getElementById("hero-track");
    if (!track || currentView !== "carousel") return;
    const cards = track.querySelectorAll(".hero-card");
    const card = cards[index];
    if (!card) return;
    const behavior =
        instant === true || prefersReducedMotion() ? "auto" : "smooth";
    const targetLeft = card.offsetLeft - track.clientWidth / 2 + card.offsetWidth / 2;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const left = Math.max(0, Math.min(maxScroll, targetLeft));
    track.scrollTo({ left, behavior });
}

function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scheduleCarouselDeckFocus() {
    const track = document.getElementById("hero-track");
    if (!track || currentView !== "carousel") return;
    if (carouselFocusRaf != null) cancelAnimationFrame(carouselFocusRaf);
    carouselFocusRaf = requestAnimationFrame(() => {
        carouselFocusRaf = null;
        updateCarouselDeckFocus(track);
    });
}

function updateCarouselDeckFocus(track) {
    if (!track || currentView !== "carousel") return;
    const cards = track.querySelectorAll(".hero-card");
    if (!cards.length) return;

    const reduce = prefersReducedMotion();
    const trackRect = track.getBoundingClientRect();
    const centerX = trackRect.left + trackRect.width / 2;
    const halfW = trackRect.width * 0.5;
    const falloff = Math.max(halfW * 0.72, (cards[0].getBoundingClientRect().width || 120) * 1.35);

    let bestI = 0;
    let bestT = -1;

    cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const dist = Math.abs(cx - centerX);
        const t = Math.max(0, 1 - dist / falloff);
        const tSmooth = Math.pow(t, 0.82);
        if (tSmooth > bestT) {
            bestT = tSmooth;
            bestI = i;
        }
    });

    if (preselectedIndex !== bestI) {
        applyCenterSelection(bestI);
    }

    cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const dist = Math.abs(cx - centerX);
        const t = Math.max(0, 1 - dist / falloff);
        const tSmooth = Math.pow(t, 0.82);
        const normRaw = (cx - centerX) / Math.max(halfW, 1);
        const norm = Math.max(-1, Math.min(1, normRaw * 1.15));

        const scaleBase = reduce ? 0.88 + 0.14 * tSmooth : 0.76 + 0.32 * tSmooth;
        const preNudge = i === bestI ? 1.035 : 1;
        const scale = scaleBase * preNudge;
        const rotateY = reduce ? 0 : norm * -16;
        /* Sin translateY: el desplazamiento vertical por carta generaba una "escalera"; el coverflow debe mantener la fila alineada. */
        const translateY = 0;
        const opacity = reduce ? 0.82 + 0.18 * tSmooth : 0.62 + 0.38 * tSmooth;
        const z = Math.round(8 + Math.floor(92 * tSmooth));

        const bright = 0.9 + 0.14 * tSmooth;
        const sat = 0.92 + 0.14 * tSmooth;

        card.style.zIndex = String(z);
        card.style.opacity = String(opacity);
        card.style.transform = `translateY(${translateY}px) scale(${scale.toFixed(4)}) rotateY(${rotateY.toFixed(2)}deg)`;
        card.style.filter = `brightness(${bright.toFixed(3)}) saturate(${sat.toFixed(3)})`;
        card.classList.toggle("is-deck-focus", i === bestI && tSmooth > 0.45);
    });

    const stage = track.closest(".carousel-stage");
    if (stage) {
        stage.classList.toggle("has-deck-focus", bestT > 0.35);
    }
}

function teardownCarouselDeckFocus() {
    if (carouselScrollSettleTimer) {
        window.clearTimeout(carouselScrollSettleTimer);
        carouselScrollSettleTimer = null;
    }
    if (carouselFocusAbort) {
        carouselFocusAbort.abort();
        carouselFocusAbort = null;
    }
    if (carouselFocusRaf != null) {
        cancelAnimationFrame(carouselFocusRaf);
        carouselFocusRaf = null;
    }
}

function bindCarouselDeckFocus(track) {
    teardownCarouselDeckFocus();
    const ac = new AbortController();
    carouselFocusAbort = ac;
    const { signal } = ac;

    const onScroll = () => {
        track.classList.add("is-scrolling");
        if (carouselScrollSettleTimer) window.clearTimeout(carouselScrollSettleTimer);
        carouselScrollSettleTimer = window.setTimeout(() => {
            carouselScrollSettleTimer = null;
            track.classList.remove("is-scrolling");
            scheduleCarouselDeckFocus();
        }, 70);
        scheduleCarouselDeckFocus();
    };

    track.addEventListener("scroll", onScroll, { passive: true, signal });
    window.addEventListener("resize", () => scheduleCarouselDeckFocus(), { signal });

    if ("onscrollend" in window) {
        track.addEventListener(
            "scrollend",
            () => {
                track.classList.remove("is-scrolling");
                scheduleCarouselDeckFocus();
            },
            { passive: true, signal }
        );
    }

    updateCarouselDeckFocus(track);
    scheduleCarouselDeckFocus();
}

/**
 * @param {number | undefined} scrollToIndexBeforeFocus Si hay carrusel, centra esta carta (instantáneo) antes de medir el foco — evita parpadeos al cambiar de vista.
 */
function buildPickerUI(scrollToIndexBeforeFocus) {
    const host = el.carouselHost();
    host.innerHTML = "";
    host.classList.remove("carousel-host--carousel", "carousel-host--grid");
    host.classList.add(currentView === "carousel" ? "carousel-host--carousel" : "carousel-host--grid");

    const track = document.createElement("div");
    track.className = "carousel-track";
    track.id = "hero-track";

    repertorio.forEach((heroe, index) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "hero-card";
        card.dataset.index = String(index);
        card.dataset.category = heroe.categoria;
        card.setAttribute(
            "aria-label",
            currentView === "carousel" ? `Centrar mazo en ${heroe.nombre}` : `Seleccionar ${heroe.nombre}`
        );
        card.style.animationDelay = `${Math.min(18, index) * 18}ms`;

        const badge = document.createElement("span");
        badge.className = "hero-card__badge";
        badge.textContent = heroe.categoria;

        const wrap = document.createElement("div");
        wrap.className = "hero-card__img-wrap";
        const img = heroe.imagen.cloneNode(true);
        img.alt = heroe.nombre;
        wrap.appendChild(img);

        const name = document.createElement("span");
        name.className = "hero-card__name";
        name.textContent = heroe.nombre;

        card.appendChild(badge);
        card.appendChild(wrap);
        card.appendChild(name);
        card.addEventListener("click", () => {
            if (currentView === "carousel") {
                scrollCardToCenter(index);
            } else {
                setPreselected(index);
            }
        });
        track.appendChild(card);
    });

    if (currentView === "carousel") {
        const prev = document.createElement("button");
        prev.type = "button";
        prev.className = "carousel-nav carousel-nav--prev";
        prev.setAttribute("aria-label", "Anterior");
        prev.textContent = "‹";
        prev.addEventListener("click", () => scrollTrack(-1));

        const next = document.createElement("button");
        next.type = "button";
        next.className = "carousel-nav carousel-nav--next";
        next.setAttribute("aria-label", "Siguiente");
        next.textContent = "›";
        next.addEventListener("click", () => scrollTrack(1));

        const stage = document.createElement("div");
        stage.className = "carousel-stage";

        const ring = document.createElement("div");
        ring.className = "carousel-stage__focus-ring";
        ring.setAttribute("aria-hidden", "true");

        const vignette = document.createElement("div");
        vignette.className = "carousel-stage__vignette";
        vignette.setAttribute("aria-hidden", "true");

        const floor = document.createElement("div");
        floor.className = "carousel-stage__floor";
        floor.setAttribute("aria-hidden", "true");

        stage.appendChild(floor);
        stage.appendChild(vignette);
        stage.appendChild(ring);
        stage.appendChild(track);

        host.appendChild(prev);
        host.appendChild(stage);
        host.appendChild(next);

        if (scrollToIndexBeforeFocus != null) {
            scrollCardToCenter(scrollToIndexBeforeFocus, true);
        }
        bindCarouselDeckFocus(track);
    } else {
        teardownCarouselDeckFocus();
        host.appendChild(track);
    }
}

function scrollTrack(dir) {
    const track = document.getElementById("hero-track");
    if (!track) return;
    const card = track.querySelector(".hero-card");
    const gap = 16;
    const delta = card ? card.offsetWidth + gap : 200;
    track.scrollBy({ left: dir * delta, behavior: "smooth" });
    window.setTimeout(() => scheduleCarouselDeckFocus(), 380);
}

function setViewMode(view) {
    currentView = view;
    document.querySelectorAll(".view-switch__btn").forEach((btn) => {
        const active = btn.dataset.view === view;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const prev = preselectedIndex;
    if (currentView === "carousel") {
        buildPickerUI(prev != null ? prev : undefined);
    } else {
        buildPickerUI();
        if (prev !== null) setPreselected(prev);
    }
}

function pickRandomEnemyExcludingPlayer() {
    const pool = repertorio.filter((h) => !playerHero || h.nombre !== playerHero.nombre);
    if (pool.length === 0) return repertorio[Math.floor(Math.random() * repertorio.length)];
    return pool[Math.floor(Math.random() * pool.length)];
}

function runSlotAnimation(finalHero, onComplete) {
    const reel = el.slotReel();
    const img = el.slotImg();
    const nameEl = el.slotName();
    const status = el.slotStatus();

    reel.classList.remove("is-done", "is-slowing");
    reel.classList.add("is-spinning");
    status.textContent = "Girando…";
    img.hidden = false;

    const start = performance.now();
    let lastFlip = start;
    let delay = 32;

    function randomFlash() {
        const r = repertorio[Math.floor(Math.random() * repertorio.length)];
        img.src = r.imagen.src;
        img.alt = r.nombre;
        nameEl.textContent = r.nombre;
    }

    function finish() {
        img.hidden = false;
        img.src = finalHero.imagen.src;
        img.alt = finalHero.nombre;
        nameEl.textContent = finalHero.nombre;
        reel.classList.remove("is-spinning", "is-slowing");
        reel.classList.add("is-done");
        status.textContent = `¡${finalHero.nombre} entra en combate!`;
        if (typeof onComplete === "function") onComplete();
    }

    function frame(now) {
        const elapsed = now - start;
        const remaining = SLOT_MAX_MS - elapsed;

        if (remaining <= 0) {
            finish();
            return;
        }

        if (remaining < 550) {
            reel.classList.remove("is-spinning");
            reel.classList.add("is-slowing");
            delay = Math.min(220, delay + 14);
        } else {
            delay = Math.min(140, delay * 1.035);
        }

        if (now - lastFlip >= delay) {
            lastFlip = now;
            if (remaining < 70) {
                img.src = finalHero.imagen.src;
                img.alt = finalHero.nombre;
                nameEl.textContent = finalHero.nombre;
            } else {
                randomFlash();
            }
        }

        requestAnimationFrame(frame);
    }

    randomFlash();
    requestAnimationFrame(frame);
}

function enterCombat() {
    el.btnRandomEnemy().disabled = true;
    el.combatPlayerName().textContent = playerHero.nombre;
    el.combatEnemyName().textContent = enemyHero.nombre;
    el.combatPlayerSprite().src = playerHero.imagen.src;
    el.combatPlayerSprite().alt = playerHero.nombre;
    el.combatEnemySprite().src = enemyHero.imagen.src;
    el.combatEnemySprite().alt = enemyHero.nombre;
    el.combatPlayerHp().style.width = "100%";
    el.combatEnemyHp().style.width = "100%";
    el.combatMessage().textContent =
        `¡Un combate salvaje entre ${playerHero.nombre} y ${enemyHero.nombre}! (Turnos tipo Pokémon, próximamente.)`;
    showPhase("combat");
    const battlefield = document.querySelector(".battlefield");
    if (battlefield) {
        battlefield.classList.remove("battlefield--enter");
        void battlefield.offsetWidth;
        battlefield.classList.add("battlefield--enter");
    }
}

function wireEvents() {
    document.querySelectorAll(".view-switch__btn").forEach((btn) => {
        btn.addEventListener("click", () => setViewMode(btn.dataset.view));
    });

    document.addEventListener("keydown", (e) => {
        if (currentPhase !== "selection" || currentView !== "carousel") return;
        const t = e.target;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
        if (e.key === "ArrowLeft") {
            e.preventDefault();
            scrollTrack(-1);
        } else if (e.key === "ArrowRight") {
            e.preventDefault();
            scrollTrack(1);
        }
    });

    el.btnConfirm().addEventListener("click", () => {
        if (preselectedIndex === null) return;
        playerHero = repertorio[preselectedIndex];
        document.querySelectorAll(".hero-card").forEach((card) => {
            card.classList.add("is-locked");
        });
        el.btnConfirm().disabled = true;
        showPhase("rival");
        el.slotStatus().textContent = "Pulsa el botón para sortear rival.";
        el.slotImg().removeAttribute("src");
        el.slotImg().hidden = true;
        el.slotName().textContent = "???";
        el.slotReel().classList.remove("is-spinning", "is-slowing", "is-done");
        el.btnRandomEnemy().disabled = false;
    });

    el.btnRandomEnemy().addEventListener("click", () => {
        enemyHero = pickRandomEnemyExcludingPlayer();
        el.btnRandomEnemy().disabled = true;
        runSlotAnimation(enemyHero, () => {
            window.setTimeout(enterCombat, 650);
        });
    });
}

function init() {
    buildPickerUI();
    if (currentView === "grid") {
        renderPreview(null);
    }
    wireEvents();
    showPhaseImmediate("selection");
}

init();
