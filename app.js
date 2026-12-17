/* Shared state and interactions for every Citra & Co. page. */
(() => {
    const read = (key, fallback) => {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    };
    const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
    const catalog = [ {
        id: "amber-bud-vase",
        name: "Amber bud vase",
        price: 48,
        category: "vases",
        rating: 4.9,
        badge: "Studio pick",
        description: "Hand-glazed stoneware, 14cm. Perfect for a single stem or dried grass.",
        size: "14cm × 9cm",
        material: "Stoneware",
        art: "art-amber"
    }, {
        id: "chalk-moon-vase",
        name: "Chalk moon vase",
        price: 64,
        category: "vases",
        rating: 4.8,
        badge: "Bestseller",
        description: "A round, chalky white vessel with a matte mineral glaze. Made for olive branches.",
        size: "22cm × 22cm",
        material: "Stoneware",
        art: "art-moon"
    }, {
        id: "peach-column-vase",
        name: "Peach column vase",
        price: 42,
        category: "vases",
        rating: 4.6,
        badge: "",
        description: "Tall and slender in soft peach clay. Lovely in pairs or a shelf.",
        size: "20cm × 8cm",
        material: "Peach clay",
        art: "art-column"
    }, {
        id: "citrus-fruit-bowl",
        name: "Citrus fruit bowl",
        price: 56,
        category: "tableware",
        rating: 4.9,
        badge: "New",
        description: "A wide, deep bowl thrown for piles of seasonal fruit on the kitchen table.",
        size: "24cm × 8cm",
        material: "Stoneware",
        art: "art-bowl"
    }, {
        id: "morning-cup",
        name: "Morning cup",
        price: 18,
        category: "tableware",
        rating: 4.7,
        badge: "",
        description: "Holds a generous 300ml of tea or coffee. Glazed inside, raw clay outside.",
        size: "300ml",
        material: "Stoneware",
        art: "art-cup"
    }, {
        id: "trinket-dish",
        name: "Trinket dish",
        price: 14,
        category: "tableware",
        rating: 4.5,
        badge: "",
        description: "A small shallow dish for rings, keys or a slice of something sweet.",
        size: "12cm × 2cm",
        material: "Stoneware",
        art: "art-dish"
    }, {
        id: "garden-hour-candle",
        name: "Golden hour candle",
        price: 24,
        category: "candles",
        rating: 4.8,
        badge: "Bestseller",
        description: "Soy wax pillar scented with neroli, bergamot and warm amber.",
        size: "200g · 40 hours",
        material: "Soy wax / ceramic",
        art: "art-candle"
    }, {
        id: "orange-peel-tin",
        name: "Orange peel tin",
        price: 16,
        category: "candles",
        rating: 4.4,
        badge: "",
        description: "A travel tin candle that smells like peeling a fresh orange.",
        size: "100g · 20 hours",
        material: "Soy wax / tin",
        art: "art-tin"
    }, {
        id: "dried-grass-bundle",
        name: "Dried pampas bundle",
        price: 22,
        category: "botanicals",
        rating: 4.6,
        badge: "",
        description: "Fluffy, naturally dried pampas stems that last for years.",
        size: "5 stems · 45cm",
        material: "Dried botanicals",
        art: "art-grass"
    }, {
        id: "olive-stem-bunch",
        name: "Olive stem bunch",
        price: 28,
        category: "botanicals",
        rating: 4.7,
        badge: "New",
        description: "Preserved olive branches with silvery green leaves.",
        size: "6 stems · 40cm",
        material: "Dried botanicals",
        art: "art-olive"
    }, {
        id: "dried-citrus-garland",
        name: "Dried citrus garland",
        price: 19,
        category: "botanicals",
        rating: 4.5,
        badge: "",
        description: "Slow-dried orange slices strung on cotton twine. Smells like the holidays.",
        size: "1.2m",
        material: "Dried orange",
        art: "art-garland"
    }, {
        id: "morning-set",
        name: "Morning set",
        price: 96,
        category: "sets",
        rating: 5,
        badge: "Save 15%",
        description: "Two morning cups, a trinket dish and a candle — the full slow-morning ritual.",
        size: "3 pieces",
        material: "Handmade stoneware",
        art: "art-set"
    } ];
    window.Citra = {
        read: read,
        save: save,
        catalog: catalog
    };
    const bagKey = "citra-bag", wishKey = "citra-wishlist";
    let bag = read(bagKey, []);
    const toast = message => {
        const region = document.querySelector(".toast-region");
        if (!region) return;
        const item = document.createElement("div");
        item.className = "toast";
        item.textContent = message;
        region.append(item);
        setTimeout(() => item.remove(), 3200);
    };
    const countBag = () => bag.reduce((n, item) => n + item.quantity, 0);
    function renderBag() {
        bag = read(bagKey, []);
        document.querySelectorAll(".bag-count").forEach(el => el.textContent = countBag());
        const items = document.querySelector(".bag-items"), subtotal = bag.reduce((n, item) => n + item.price * item.quantity, 0);
        if (items) items.innerHTML = bag.length ? bag.map(item => `<article class="bag-item"><div class="bag-thumb product-art ${item.art || "art-amber"}"><div class="product-illustration" aria-hidden="true"><span class="product-shadow"></span><span class="product-stems"><i><b></b><b></b></i><i><b></b><b></b></i><i><b></b><b></b></i></span><span class="product-vessel"></span><span class="product-fruits"><i></i><i></i><i></i><i></i></span><span class="product-garnish"></span></div></div><div class="bag-item-copy"><div class="bag-item-title"><strong>${item.name}</strong><button data-bag="remove" data-id="${item.id}" aria-label="Remove ${item.name}">×</button></div><span class="bag-item-category">${item.category || ""}</span><div class="bag-item-footer"><div class="bag-quantity"><button data-bag="minus" data-id="${item.id}" aria-label="Decrease ${item.name}">−</button><span>${item.quantity}</span><button data-bag="plus" data-id="${item.id}" aria-label="Increase ${item.name}">+</button></div><strong class="bag-line-total">$${item.price * item.quantity}</strong></div></div></article>`).join("") : '<p class="bag-empty">Your bag is waiting for something lovely.</p>';
        const total = document.querySelector(".drawer-total strong");
        if (total) total.textContent = `$${subtotal}`;
        const shippingCopy = document.querySelector(".shipping-copy");
        if (shippingCopy) shippingCopy.innerHTML = subtotal >= 80 ? "<strong>Yay!</strong> Your order ships free." : `Add <strong>$${80 - subtotal}</strong> for free shipping.`;
        const track = document.querySelector(".shipping-track span");
        if (track) track.style.width = `${Math.min(100, subtotal / 80 * 100)}%`;
    }
    window.addToBag = (product, quantity = 1) => {
        const match = bag.find(item => item.id === product.id);
        if (match) match.quantity += quantity; else bag.push({
            ...product,
            quantity: quantity
        });
        save(bagKey, bag);
        renderBag();
        toast(`${product.name} added to your bag`);
    };
    function openBag() {
        const drawer = document.querySelector(".bag-drawer"), backdrop = document.querySelector(".drawer-backdrop");
        if (!drawer) return;
        drawer.classList.add("open");
        drawer.setAttribute("aria-hidden", "false");
        backdrop.hidden = false;
        document.body.classList.add("overlay-open");
    }
    function closeBag() {
        const drawer = document.querySelector(".bag-drawer"), backdrop = document.querySelector(".drawer-backdrop");
        if (!drawer) return;
        drawer.classList.remove("open");
        drawer.setAttribute("aria-hidden", "true");
        backdrop.hidden = true;
        document.body.classList.remove("overlay-open");
    }
    document.addEventListener("click", event => {
        if (event.target.closest(".bag-open")) openBag();
        if (event.target.closest(".bag-close")) closeBag();
        if (event.target.classList.contains("drawer-backdrop")) closeBag();
        const action = event.target.closest("[data-bag]");
        if (action) {
            const item = bag.find(row => row.id === action.dataset.id);
            if (!item) return;
            if (action.dataset.bag === "plus") item.quantity++;
            if (action.dataset.bag === "minus") item.quantity--;
            if (action.dataset.bag === "remove" || item.quantity < 1) bag = bag.filter(row => row.id !== item.id);
            save(bagKey, bag);
            renderBag();
        }
        if (event.target.closest(".checkout-button")) {
            if (!bag.length) {
                toast("Your bag is empty");
                return;
            }
            const order = Math.floor(1e5 + Math.random() * 9e5);
            bag = [];
            save(bagKey, bag);
            renderBag();
            closeBag();
            toast(`Thank you! Order #${order} confirmed`);
        }
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeBag();
            document.dispatchEvent(new CustomEvent("close-quick-view"));
            const openMenu = document.querySelector('.menu-toggle[aria-expanded="true"]');
            openMenu?.click();
        }
    });
    renderBag();
    document.querySelectorAll(".current-year").forEach(el => el.textContent = (new Date).getFullYear());
    const menu = document.querySelector(".menu-toggle"), nav = document.querySelector(".main-nav");
    if (menu && nav) {
        const setMenuOpen = isOpen => {
            menu.setAttribute("aria-expanded", String(isOpen));
            menu.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
            menu.textContent = isOpen ? "×" : "☰";
            nav.classList.toggle("menu-open", isOpen);
        };
        menu.addEventListener("click", () => {
            setMenuOpen(menu.getAttribute("aria-expanded") !== "true");
        });
        nav.addEventListener("click", event => {
            if (event.target.closest("a") && matchMedia("(max-width: 700px)").matches) {
                setMenuOpen(false);
            }
        });
    }
    const backTop = document.querySelector(".back-to-top");
    if (backTop) {
        addEventListener("scroll", () => backTop.classList.toggle("visible", scrollY > 400));
        backTop.addEventListener("click", () => scrollTo({
            top: 0,
            behavior: "smooth"
        }));
    }
    const newsletter = document.querySelector(".newsletter-form");
    if (newsletter) {
        const input = newsletter.querySelector("input"), message = document.querySelector(".newsletter-message");
        newsletter.addEventListener("submit", event => {
            event.preventDefault();
            const email = input.value.trim().toLowerCase(), emails = read("citra-newsletter", []);
            message.className = "newsletter-message";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                message.textContent = "Please enter a valid email address.";
                message.classList.add("error");
                input.classList.add("shake");
                setTimeout(() => input.classList.remove("shake"), 450);
                return;
            }
            if (emails.includes(email)) {
                message.textContent = "You’re already on the list.";
                message.classList.add("success");
                return;
            }
            emails.push(email);
            save("citra-newsletter", emails);
            message.textContent = "Welcome to the Citra letter!";
            message.classList.add("success");
            newsletter.reset();
        });
    }
    const greeting = document.querySelector(".greeting");
    if (greeting) {
        const hour = (new Date).getHours();
        greeting.textContent = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    }
    const finishes = [ "Amber", "Peach", "Chalk" ];
    document.querySelectorAll(".finish-dot").forEach((dot, index) => dot.addEventListener("click", () => {
        document.querySelectorAll(".finish-dot").forEach(el => el.classList.remove("selected"));
        dot.classList.add("selected");
        document.querySelector(".finish-label").textContent = `${finishes[index]} glaze · 3 finishes`;
        document.querySelector(".hero-small-vase")?.setAttribute("data-finish", finishes[index]);
        document.querySelector(".hero-jar")?.setAttribute("data-finish", finishes[index]);
    }));
    document.querySelector(".finish-dot.selected")?.click();
    const testimonials = [ [ "“The peach vase changed the whole mood of our living room. It feels like golden hour all day long.”", "— Amara L., Colombo" ], [ "“Beautifully wrapped, and the dried orange peel in the box smelled amazing. A gift that felt like a hug.”", "— Nimal P., Galle" ], [ "“The little cup has become part of my quiet morning ritual. Every detail feels thoughtful.”", "— Sachi R., Kandy" ] ];
    let current = 0;
    const tText = document.querySelector(".testimonial-text");
    if (tText) {
        const dots = document.querySelector(".testimonial-dots");
        testimonials.forEach((_, i) => {
            const b = document.createElement("button");
            b.type = "button";
            b.setAttribute("aria-label", `Testimonial ${i + 1}`);
            b.addEventListener("click", () => showTestimonial(i));
            dots.append(b);
        });
        function showTestimonial(index) {
            current = (index + testimonials.length) % testimonials.length;
            tText.textContent = testimonials[current][0];
            document.querySelector(".testimonial-author").textContent = testimonials[current][1];
            dots.querySelectorAll("button").forEach((d, i) => d.classList.toggle("selected", i === current));
        }
        document.querySelectorAll("[data-testimonial]").forEach(b => b.addEventListener("click", () => showTestimonial(current + (b.dataset.testimonial === "next" ? 1 : -1))));
        showTestimonial(0);
        let timer = setInterval(() => showTestimonial(current + 1), 5e3);
        const quote = document.querySelector(".proof-row blockquote");
        quote.addEventListener("mouseenter", () => clearInterval(timer));
        quote.addEventListener("mouseleave", () => timer = setInterval(() => showTestimonial(current + 1), 5e3));
    }
    const collections = [ [ "Small rituals", "Tableware, candles and trinket dishes for slow mornings.", "tableware" ], [ "Quiet botanicals", "Natural stems and thoughtful vessels for softer spaces.", "botanicals" ], [ "Glow & scent", "Warm candles and little rituals for evenings at home.", "candles" ] ];
    document.querySelectorAll(".slide-dots button").forEach((dot, index) => dot.addEventListener("click", () => {
        document.querySelectorAll(".slide-dots button").forEach(el => el.classList.remove("selected"));
        dot.classList.add("selected");
        document.querySelector(".collection-title").textContent = collections[index][0];
        document.querySelector(".collection-copy").textContent = collections[index][1];
        document.querySelector(".collection-shop-link").href = `shop.html?cat=${collections[index][2]}`;
    }));
    const oranges = [ [ "Valencia", "large", "#e98232" ], [ "Blood orange", "medium", "#d96d38" ], [ "Mandarin", "small", "#f39b42" ] ];
    let fresh = 0;
    document.querySelectorAll("[data-fresh]").forEach(b => b.addEventListener("click", () => {
        fresh = (fresh + (b.dataset.fresh === "next" ? 1 : 2)) % 3;
        const [name, size] = oranges[fresh], orange = document.querySelector(".hero-orange");
        document.querySelector(".fresh-name").textContent = `${name} · ${size}`;
        orange.dataset.size = size;
        orange.dataset.variety = name;
    }));
    document.querySelectorAll(".stats strong[data-count]").forEach(counter => {
        const target = Number(counter.dataset.count), suffix = counter.dataset.suffix || "";
        let started = false;
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && !started) {
                started = true;
                const start = performance.now();
                function step(now) {
                    const progress = Math.min(1, (now - start) / 1300);
                    const value = Math.floor(target * (1 - Math.pow(1 - progress, 3)));
                    counter.textContent = (target >= 1e4 ? `${Math.floor(value / 1e3)}k` : value.toLocaleString()) + suffix;
                    if (progress < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
                observer.disconnect();
            }
        }, {
            threshold: .3
        });
        observer.observe(counter);
    });
    const readMore = document.querySelector(".read-more");
    if (readMore) readMore.addEventListener("click", event => {
        event.preventDefault();
        const extra = document.querySelector(".extra-tips");
        extra.hidden = !extra.hidden;
        readMore.firstChild.textContent = extra.hidden ? "Read the journal " : "Show less ";
        document.querySelector(".reading-time").textContent = extra.hidden ? "05 min" : "08 min";
    });
    document.querySelector(".add-set")?.addEventListener("click", () => {
        const product = catalog.find(item => item.id === "morning-set");
        window.addToBag(product);
    });
    document.querySelector('.product-actions a[href="#"]')?.addEventListener("click", event => {
        event.preventDefault();
        location.href = "shop.html?product=amber-bud-vase";
    });
    document.querySelector(".product-actions a:last-child")?.addEventListener("click", event => {
        event.preventDefault();
        window.addToBag(catalog[0]);
    });
    document.querySelector(".bowl-add")?.addEventListener("click", () => window.addToBag(catalog[3]));
    document.querySelectorAll(".swatches i").forEach((swatch, index) => swatch.addEventListener("click", () => {
        document.querySelectorAll(".swatches i").forEach(el => el.classList.remove("selected"));
        swatch.classList.add("selected");
        const name = finishes[index % finishes.length];
        document.querySelector(".finish-current").textContent = `Finish: ${name}`;
        document.querySelector(".vase-swatch").dataset.finish = name;
    }));
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        }
    }), {
        threshold: .12
    });
    document.querySelectorAll("main section").forEach(section => {
        section.classList.add("reveal");
        observer.observe(section);
    });
})();
