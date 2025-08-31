document.addEventListener("DOMContentLoaded", () => {
    initFoodGrid();
    initCarousel();
    initQuantityControls();
    initVideoPlayer();
    initContactForm();
    initSmoothScroll();
    initAddToCart();
    initSearch();
    initHeaderScroll();
    initRequestDish();
    initScrollAnimations();
    initAccessibility();
});

/* ---------------- FOOD GRID ---------------- */
async function initFoodGrid() {
    const foodGrid = document.getElementById("foodGrid");
    if (!foodGrid) return;

    try {
        const res = await fetch("./data/foodData.json");
        const items = await res.json();

        items.forEach(item => {
            const article = document.createElement("article");
            article.className = "food-card";

            article.innerHTML = `
              <div class="food-image">
                <figure>
                  <img src="${item.image}" alt="${item.alt}" loading="lazy">
                </figure>
                ${item.discount ? `<span class="discount-badge">${item.discount}</span>` : ""}
              </div>
              <div class="food-info">
                <div class="food-header">
                  <h3>${item.name}</h3>
                  <span class="price">${formatPrice(item)}</span>
                </div>
                <div class="food-meta">
                  <div class="rating">⭐ <span>${item.rating}</span></div>
                  <div class="delivery-time"><span>${item.deliveryTime}</span></div>
                  <button class="add-to-cart" aria-label="Add ${item.name} to cart">🛒</button>
                </div>
              </div>
            `;
            foodGrid.appendChild(article);
        });
    } catch (err) {
        console.error("Error loading food items:", err);
        foodGrid.innerHTML = `<p class="error">⚠️ Unable to load menu right now. Please try again later.</p>`;
    }
}

function formatPrice(item) {
    return item.currency === "USD" ? `$${item.price}` : `₹${item.price}`;
}

/* ---------------- CAROUSEL ---------------- */
function initCarousel() {
    const track = document.querySelector(".carousel-track");
    const slides = document.querySelectorAll(".popular-card");
    const prevBtn = document.querySelector(".prev-btn");
    const nextBtn = document.querySelector(".next-btn");
    if (!track || !slides.length) return;

    let currentSlide = 0;
    const totalSlides = slides.length;
    const slideWidth = 328; // card width + gap
    let autoPlayInterval;

    function updateCarousel() {
        track.style.transform = `translateX(-${currentSlide * slideWidth}px)`;
    }
    function nextSlide() {
        currentSlide = (currentSlide + 1) % totalSlides;
        updateCarousel();
    }
    function prevSlide() {
        currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
        updateCarousel();
    }
    function startAutoPlay() {
        autoPlayInterval = setInterval(nextSlide, 5000);
    }
    function stopAutoPlay() {
        clearInterval(autoPlayInterval);
    }

    nextBtn?.addEventListener("click", () => { stopAutoPlay(); nextSlide(); startAutoPlay(); });
    prevBtn?.addEventListener("click", () => { stopAutoPlay(); prevSlide(); startAutoPlay(); });

    document.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") { stopAutoPlay(); prevSlide(); startAutoPlay(); }
        if (e.key === "ArrowRight") { stopAutoPlay(); nextSlide(); startAutoPlay(); }
    });

    // Touch support
    let startX = 0;
    track.addEventListener("touchstart", e => { startX = e.touches[0].clientX; stopAutoPlay(); });
    track.addEventListener("touchend", e => {
        const diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) diff > 0 ? nextSlide() : prevSlide();
        startAutoPlay();
    });

    startAutoPlay();
}

/* ---------------- QUANTITY ---------------- */
function initQuantityControls() {
    document.querySelectorAll(".quantity-controls").forEach(control => {
        const minusBtn = control.querySelector(".minus");
        const plusBtn = control.querySelector(".plus");
        const quantitySpan = control.querySelector(".quantity");
        let quantity = parseInt(quantitySpan.textContent);

        minusBtn?.addEventListener("click", () => {
            if (quantity > 0) quantitySpan.textContent = --quantity;
        });
        plusBtn?.addEventListener("click", () => {
            quantitySpan.textContent = ++quantity;
        });
    });
}

/* ---------------- VIDEO PLAYER ---------------- */
function initVideoPlayer() {
    const video = document.getElementById("serviceVideo");
    const overlay = document.getElementById("videoOverlay");
    const playButton = document.getElementById("playButton");

    if (!video || !overlay || !playButton) return;

    // Play/Pause functionality
    function toggleVideo() {
        if (video.paused) {
            video.play();
            overlay.classList.add("hidden");
        } else {
            video.pause();
            overlay.classList.remove("hidden");
        }
    }

    // Event listeners
    playButton.addEventListener("click", toggleVideo);
    video.addEventListener("click", toggleVideo);

    // Show overlay when video ends
    video.addEventListener("ended", () => {
        overlay.classList.remove("hidden");
    });

    // Keyboard support
    video.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            toggleVideo();
        }
    });

    // Make video focusable
    video.setAttribute("tabindex", "0");
}


/* ---------------- CONTACT FORM ---------------- */
function initContactForm() {
    const form = document.getElementById("contactForm");
    const modal = document.getElementById("modal");
    const modalClose = document.querySelector(".modal-close");
    if (!form) return;

    form.addEventListener("submit", e => {
        e.preventDefault();
        const name = form.querySelector('input[type="text"]').value.trim();
        const email = form.querySelector('input[type="email"]').value.trim();
        const message = form.querySelector("textarea").value.trim();

        if (!name || !email || !message) return alert("Please fill in all fields");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return alert("Invalid email");

        showModal();
        form.reset();
    });

    function showModal() {
        modal?.classList.add("show");
        modal?.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        modalClose?.focus();
    }
    function hideModal() {
        modal?.classList.remove("show");
        modal?.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "auto";
    }

    modalClose?.addEventListener("click", hideModal);
    modal?.addEventListener("click", e => { if (e.target === modal) hideModal(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && modal?.classList.contains("show")) hideModal(); });
}

/* ---------------- SMOOTH SCROLL ---------------- */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", e => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute("href"));
            if (!target) return;
            const headerHeight = document.querySelector(".header")?.offsetHeight || 0;
            window.scrollTo({ top: target.offsetTop - headerHeight, behavior: "smooth" });
        });
    });
}

/* ---------------- ADD TO CART ---------------- */
function initAddToCart() {
    document.body.addEventListener("click", e => {
        if (!e.target.classList.contains("add-to-cart")) return;
        const btn = e.target;
        btn.style.transform = "scale(0.95)";
        setTimeout(() => btn.style.transform = "scale(1)", 100);
        btn.style.color = "#1ac073";
        setTimeout(() => btn.style.color = "", 200);
        console.log("Item added to cart");
    });
}

/* ---------------- SEARCH ---------------- */
function initSearch() {
    const searchInput = document.querySelector(".search-input");
    const searchBtn = document.querySelector(".search-btn");
    searchBtn?.addEventListener("click", () => {
        const term = searchInput?.value.trim();
        if (term) alert(`Searching for: ${term}`);
    });
    searchInput?.addEventListener("keypress", e => { if (e.key === "Enter") searchBtn?.click(); });
}

/* ---------------- HEADER SCROLL ---------------- */
function initHeaderScroll() {
    const header = document.querySelector(".header");
    if (!header) return;
    let lastScrollTop = 0;
    window.addEventListener("scroll", () => {
        const scrollTop = window.scrollY;
        header.style.transform = (scrollTop > lastScrollTop && scrollTop > 100) ? "translateY(-100%)" : "translateY(0)";
        lastScrollTop = scrollTop;
    });
}

/* ---------------- REQUEST DISH ---------------- */
function initRequestDish() {
    document.querySelector(".request-btn")?.addEventListener("click", () =>
        alert("Thank you! We’ll contact you soon about custom dish requests.")
    );
}

/* ---------------- SCROLL ANIMATIONS ---------------- */
function initScrollAnimations() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = "1";
                entry.target.style.transform = "translateY(0)";
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    document.querySelectorAll(".contact-form-wrapper, .contact-image")
        .forEach(el => observer.observe(el));
}

/* ---------------- ACCESSIBILITY ---------------- */
function initAccessibility() {
    // Image fallback
    document.addEventListener("error", e => {
        if (e.target.tagName === "IMG") e.target.style.display = "none";
    }, true);

    // Focus styles
    document.querySelectorAll("button, a, input, textarea").forEach(el => {
        el.addEventListener("focus", () => {
            el.style.outline = "2px solid #1ac073";
            el.style.outlineOffset = "2px";
        });
        el.addEventListener("blur", () => el.style.outline = "none");
    });

    // Skip to main content
    document.addEventListener("keydown", e => {
        if (e.key === "Tab" && document.activeElement === document.body) {
            const main = document.querySelector("main");
            if (main) { main.focus(); e.preventDefault(); }
        }
    });
}
