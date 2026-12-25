
const cursor = document.querySelector(".cursor");
const trail = document.querySelector(".cursor-trail");

let mouseX = 0;
let mouseY = 0;

let trailX = 0;
let trailY = 0;

document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
});

function animateTrail() {
    trailX += (mouseX - trailX) * 0.15;
    trailY += (mouseY - trailY) * 0.15;

    trail.style.left = trailX + "px";
    trail.style.top = trailY + "px";

    requestAnimationFrame(animateTrail);
}

animateTrail();


/* MOBILE MENU */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", isOpen);
});

document.querySelectorAll("#navLinks a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

const revealElements = document.querySelectorAll(
    ".section-heading, .about-text, .skills h3, .skill-card, .project-card, .doc-card, .timeline-item, .contact-card"
);

revealElements.forEach(element => {
    element.classList.add("reveal");
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        } else if (entry.boundingClientRect.top > 0) {
            entry.target.classList.remove("show"); // muncul lagi saat scroll turun
        }
    });
}, {
    threshold: 0.1
});

revealElements.forEach(element => {
    observer.observe(element);
});

/* ===== TAMBAHAN EFEK ===== */
const hasMouse = matchMedia("(pointer: fine)").matches;

// sticky header + back to top
const header = document.querySelector("header");
const toTop = document.getElementById("toTop");
function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 20);
    toTop.classList.toggle("show", window.scrollY > 500);
}
window.addEventListener("scroll", onScroll);
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// dropdown
const dropdown = document.querySelector(".dropdown");
const dropToggle = dropdown.querySelector(".dropdown-toggle");
function setDrop(open) {
    dropdown.classList.toggle("open", open);
    dropToggle.setAttribute("aria-expanded", open);
}
document.addEventListener("click", (e) => {
    setDrop(e.target === dropToggle && !dropdown.classList.contains("open"));
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrop(false); });

// spotlight
document.querySelectorAll(".skill-card, .contact-card, .project-card, .doc-card, .timeline-card").forEach(card => {
    card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--x", e.clientX - r.left + "px");
        card.style.setProperty("--y", e.clientY - r.top + "px");
    });
});

// tilt card
if (hasMouse) {
    document.querySelectorAll(".project-card, .doc-card, .timeline-card, .skill-card").forEach(el => {
        const sudut = el.classList.contains("timeline-card") ? 6 : 16; // besar kemiringan
        el.addEventListener("pointermove", (e) => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            el.style.transform = `perspective(700px) rotateX(${-y * sudut}deg) rotateY(${x * sudut}deg) scale(1.02)`;
        });
        el.addEventListener("pointerleave", () => el.style.transform = "");
    });

    // magnetic button: hanya tombol terdekat yang tertarik
    const tombol = document.querySelectorAll(".hero-buttons .btn");
    const jarak = 60;  // mulai tertarik sejauh ini (px)
    const batas = 10;  // geser maksimal (px), harus lebih kecil dari gap
    const jepit = (v) => Math.max(-batas, Math.min(batas, v));
    document.addEventListener("pointermove", (e) => {
        let dekat = null, terkecil = jarak;
        tombol.forEach(btn => {
            const r = btn.getBoundingClientRect();
            const jx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
            const jy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
            const d = Math.hypot(jx, jy);
            if (d < terkecil) { terkecil = d; dekat = btn; }
        });
        tombol.forEach(btn => {
            if (btn !== dekat) { btn.style.transform = ""; return; }
            const r = btn.getBoundingClientRect();
            const geser = new DOMMatrix(getComputedStyle(btn).transform);
            const dx = e.clientX - (r.left - geser.m41 + r.width / 2);
            const dy = e.clientY - (r.top - geser.m42 + r.height / 2);
            btn.style.transform = `translate(${jepit(dx * 0.25)}px, ${jepit(dy * 0.4)}px)`;
        });
    });
}

// cursor membesar di atas link/tombol
document.addEventListener("pointerover", (e) => {
    trail.classList.toggle("big", !!e.target.closest("a, button, .project-card, .skill-card"));
});

// klik foto dokumentasi untuk memperbesar
const lightbox = document.getElementById("lightbox");
document.querySelectorAll(".doc-card").forEach(card => {
    card.addEventListener("click", () => {
        const img = card.querySelector("img");
        if (!img) return;
        lightbox.querySelector("img").src = img.src;
        lightbox.showModal();
    });
});
lightbox.addEventListener("click", () => lightbox.close());
