/* Catalogue rendering, combined filters, wishlist and accessible quick view. */
(() => {
    const {catalog: catalog, read: read, save: save} = window.Citra;
    const grid = document.querySelector("#product-grid"), filterBox = document.querySelector(".category-filters"), search = document.querySelector("#shop-search"), sort = document.querySelector("#sort-products"), price = document.querySelector("#max-price"), wishlistOnly = document.querySelector("#wishlist-only");
    const categories = [ [ "all", "All" ], [ "vases", "Vases" ], [ "tableware", "Tableware" ], [ "candles", "Candles" ], [ "botanicals", "Botanicals" ], [ "sets", "Sets" ] ];
    let activeCategory = "all", activeProduct = null, quantity = 1;
    const wishlist = () => read("citra-wishlist", []);
    const money = n => `$${n}`;
    const query = new URLSearchParams(location.search), requestedCat = query.get("cat");
    if (categories.some(([id]) => id === requestedCat)) activeCategory = requestedCat;
    filterBox.innerHTML = categories.map(([id, label]) => `<button type="button" class="category-button ${id === activeCategory ? "active" : ""}" data-category="${id}">${label} <span>${id === "all" ? catalog.length : catalog.filter(p => p.category === id).length}</span></button>`).join("");
    const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
    const illustration = () => `<div class="product-illustration" aria-hidden="true"><span class="product-shadow"></span><span class="product-stems"><i><b></b><b></b></i><i><b></b><b></b></i><i><b></b><b></b></i></span><span class="product-vessel"></span><span class="product-fruits"><i></i><i></i><i></i><i></i></span><span class="product-garnish"></span></div>`;
    function highlighted(text, term) {
        const escaped = escapeHtml(text);
        if (!term) return escaped;
        return escaped.replace(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"), "<mark>$1</mark>");
    }
    function render() {
        const term = search.value.trim(), max = Number(price.value), wishes = wishlist();
        let items = catalog.filter(p => (activeCategory === "all" || p.category === activeCategory) && p.price <= max && (!wishlistOnly.checked || wishes.includes(p.id)) && (!term || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(term.toLowerCase())));
        switch (sort.value) {
          case "price-low":
            items.sort((a, b) => a.price - b.price);
            break;

          case "price-high":
            items.sort((a, b) => b.price - a.price);
            break;

          case "rating":
            items.sort((a, b) => b.rating - a.rating);
            break;

          case "name":
            items.sort((a, b) => a.name.localeCompare(b.name));
        }
        grid.innerHTML = items.map(p => `<article class="catalog-card"><div class="product-art ${p.art}">${p.badge ? `<span class="product-badge">${escapeHtml(p.badge)}</span>` : ""}<button class="wish-button ${wishes.includes(p.id) ? "is-wished" : ""}" type="button" data-wish="${p.id}" aria-label="${wishes.includes(p.id) ? "Remove from" : "Add to"} wishlist">${wishes.includes(p.id) ? "♥" : "♡"}</button>${illustration()}</div><div class="catalog-info"><div class="catalog-meta"><span>${escapeHtml(p.category)}</span><b>★ ${p.rating.toFixed(1)}</b></div><h2>${highlighted(p.name, term)}</h2><p>${highlighted(p.description, term)}</p><div class="catalog-bottom"><strong>${money(p.price)}</strong><div><button type="button" class="view-button" data-view="${p.id}">View</button><button type="button" class="add-button" data-add="${p.id}">Add</button></div></div></div></article>`).join("");
        document.querySelector(".result-count").textContent = `${items.length} of ${catalog.length} pieces`;
        document.querySelector(".empty-state").hidden = items.length > 0;
        document.querySelector(".wishlist-count").textContent = wishes.length;
    }
    filterBox.addEventListener("click", event => {
        const button = event.target.closest("[data-category]");
        if (!button) return;
        activeCategory = button.dataset.category;
        filterBox.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === button));
        render();
    });
    [ search, sort, price, wishlistOnly ].forEach(control => control.addEventListener(control === search ? "input" : "change", () => {
        if (control === price) document.querySelector('output[for="max-price"]').value = money(price.value);
        render();
    }));
    document.querySelector(".clear-filters").addEventListener("click", () => {
        activeCategory = "all";
        search.value = "";
        sort.value = "featured";
        price.value = 100;
        wishlistOnly.checked = false;
        document.querySelector('output[for="max-price"]').value = "$100";
        filterBox.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.category === "all"));
        render();
    });
    document.addEventListener("click", event => {
        const wish = event.target.closest("[data-wish]");
        if (wish) {
            const list = wishlist(), id = wish.dataset.wish, index = list.indexOf(id);
            if (index < 0) list.push(id); else list.splice(index, 1);
            save("citra-wishlist", list);
            render();
            return;
        }
        const add = event.target.closest("[data-add]");
        if (add) {
            const p = catalog.find(item => item.id === add.dataset.add);
            window.addToBag(p);
            return;
        }
        const view = event.target.closest("[data-view]");
        if (view) openQuick(view.dataset.view);
    });
    function openQuick(id) {
        activeProduct = catalog.find(item => item.id === id);
        if (!activeProduct) return;
        quantity = 1;
        const dialog = document.querySelector(".quick-view"), wished = wishlist().includes(id);
        dialog.querySelector(".quick-image").className = `quick-image product-art ${activeProduct.art}`;
        dialog.querySelector(".quick-image").innerHTML = illustration();
        dialog.querySelector(".quick-category").textContent = activeProduct.category;
        dialog.querySelector(".quick-rating").textContent = `★ ${activeProduct.rating.toFixed(1)}`;
        dialog.querySelector("#quick-title").textContent = activeProduct.name;
        dialog.querySelector(".quick-price").textContent = money(activeProduct.price);
        dialog.querySelector(".quick-description").textContent = activeProduct.description;
        dialog.querySelector(".quick-meta").innerHTML = `<span>Size <b>${activeProduct.size}</b></span><span>Material <b>${activeProduct.material}</b></span>`;
        dialog.querySelector(".quick-quantity").textContent = quantity;
        dialog.querySelector(".quick-add").textContent = `Add — ${money(activeProduct.price)}`;
        dialog.querySelector(".quick-wish").textContent = wished ? "♥" : "♡";
        dialog.querySelector(".quick-wish").classList.toggle("is-wished", wished);
        document.querySelector(".quick-backdrop").hidden = false;
        dialog.classList.add("open");
        dialog.setAttribute("aria-hidden", "false");
        document.body.classList.add("overlay-open");
        dialog.querySelector(".quick-close").focus();
    }
    function closeQuick() {
        const dialog = document.querySelector(".quick-view");
        if (!dialog) return;
        dialog.classList.remove("open");
        dialog.setAttribute("aria-hidden", "true");
        document.querySelector(".quick-backdrop").hidden = true;
        if (!document.querySelector(".bag-drawer.open")) document.body.classList.remove("overlay-open");
    }
    document.addEventListener("close-quick-view", closeQuick);
    document.querySelector(".quick-close").addEventListener("click", closeQuick);
    document.querySelector(".quick-backdrop").addEventListener("click", closeQuick);
    document.querySelector(".quick-view").addEventListener("click", event => {
        const button = event.target.closest("[data-quantity]");
        if (button) {
            quantity = Math.max(1, quantity + Number(button.dataset.quantity));
            document.querySelector(".quick-quantity").textContent = quantity;
            document.querySelector(".quick-add").textContent = `Add — ${money(activeProduct.price * quantity)}`;
        }
        if (event.target.closest(".quick-add")) {
            window.addToBag(activeProduct, quantity);
            closeQuick();
        }
        if (event.target.closest(".quick-wish")) {
            const list = wishlist(), index = list.indexOf(activeProduct.id);
            if (index < 0) list.push(activeProduct.id); else list.splice(index, 1);
            save("citra-wishlist", list);
            event.currentTarget.querySelector(".quick-wish").textContent = index < 0 ? "♥" : "♡";
            event.currentTarget.querySelector(".quick-wish").classList.toggle("is-wished", index < 0);
            render();
        }
    });
    document.querySelector('output[for="max-price"]').value = "$100";
    render();
    const deepLink = query.get("product");
    if (deepLink) openQuick(deepLink);
})();
