/* Opening hours, booking validation, persistence and FAQ controls. */
(() => {
    const {read: read, save: save} = window.Citra, form = document.querySelector("#booking-form");
    const prices = {
        "Studio visit": 0,
        "Pottery for two": 90,
        "Styling session": 35
    };
    const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
    const days = [ "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday" ];
    const now = new Date, today = now.getDay(), minutes = now.getHours() * 60 + now.getMinutes(), openDays = [ 0, 4, 5, 6 ], isOpen = openDays.includes(today) && minutes >= 600 && minutes < 1080;
    const badge = document.querySelector(".open-status");
    badge.textContent = isOpen ? "Open now" : "Closed";
    badge.classList.add(isOpen ? "is-open" : "is-closed");
    if (isOpen) document.querySelector(".next-opening").textContent = minutes >= 1050 ? "Closing soon · closes at 6pm" : "Closes at 6pm"; else {
        let offset = 1;
        while (offset <= 7 && !openDays.includes((today + offset) % 7)) offset++;
        const target = new Date(now);
        target.setDate(now.getDate() + offset);
        document.querySelector(".next-opening").textContent = `Opens ${offset === 1 ? "tomorrow" : days[target.getDay()]} at 10am`;
    }
    document.querySelectorAll(".hours-list [data-day]").forEach(row => {
        if (Number(row.dataset.day) === today) row.classList.add("today");
    });
    const dateField = form.elements.date, timeField = form.elements.time, nameField = form.elements.name, emailField = form.elements.email, phoneField = form.elements.phone, expField = form.elements.experience, guestField = form.elements.guests, noteField = form.elements.note;
    const isoToday = new Date(Date.now() - (new Date).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    dateField.min = isoToday;
    function validate() {
        let valid = true;
        const errors = new Map([ [ nameField, "" ], [ emailField, "" ], [ phoneField, "" ], [ expField, "" ], [ guestField, "" ], [ dateField, "" ], [ timeField, "" ] ]);
        const setError = (field, message) => {
            errors.set(field, message);
            valid = false;
        };
        if (!/^[\p{L}][\p{L} '\-]{1,}$/u.test(nameField.value.trim())) setError(nameField, "Name looks too short.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) setError(emailField, "That email address doesn’t look right.");
        const digits = phoneField.value.replace(/\D/g, "");
        if (phoneField.value.trim() && (digits.length < 9 || digits.length > 15)) setError(phoneField, "Phone must contain 9–15 digits.");
        if (!prices.hasOwnProperty(expField.value)) setError(expField, "Please choose an experience.");
        const guests = Number(guestField.value);
        if (!Number.isInteger(guests) || guests < 1 || guests > 6) setError(guestField, "Choose between 1 and 6 guests."); else if (expField.value === "Pottery for two" && guests !== 2) setError(guestField, "Pottery sessions are for exactly 2 people.");
        if (!dateField.value) setError(dateField, "Please choose a date."); else {
            const chosen = new Date(`${dateField.value}T12:00:00`);
            if (dateField.value < isoToday) setError(dateField, "Please choose a date that is not in the past."); else if (![ 0, 4, 5, 6 ].includes(chosen.getDay())) setError(dateField, `We’re closed on ${["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"][chosen.getDay()]} — choose Thu to Sun.`); else if (dateField.value === isoToday && timeField.value) {
                const [hourPart, minutePart] = timeTo24(timeField.value);
                if (hourPart * 60 + minutePart <= minutes) setError(timeField, "That time has already passed today.");
            }
            const bookings = read("citra-bookings", []);
            if (bookings.some(item => item.date === dateField.value)) setError(dateField, "You already have a booking on this day.");
        }
        if (!timeField.value) setError(timeField, "Please pick a time.");
        for (const [field, message] of errors) {
            const wrapper = field.closest(".field");
            wrapper.querySelector(".field-error").textContent = message;
            field.classList.toggle("invalid", Boolean(message));
        }
        return valid;
    }
    function timeTo24(value) {
        const match = value.match(/(\d+):(\d+)\s*(am|pm)/i);
        let hour = Number(match[1]);
        if (match[3].toLowerCase() === "pm" && hour !== 12) hour += 12;
        if (match[3].toLowerCase() === "am" && hour === 12) hour = 0;
        return [ hour, Number(match[2]) ];
    }
    function updateTotal() {
        const unit = prices[expField.value] || 0, guests = Number(guestField.value) || 0;
        document.querySelector(".booking-total").textContent = `$${expField.value === "Pottery for two" ? unit : unit * guests}`;
    }
    [ expField, guestField ].forEach(field => field.addEventListener("input", updateTotal));
    [ nameField, emailField, phoneField, expField, guestField, dateField, timeField ].forEach(field => field.addEventListener("blur", validate));
    expField.addEventListener("change", () => {
        guestField.value = expField.value === "Pottery for two" ? 2 : 1;
        updateTotal();
    });
    dateField.addEventListener("change", () => {
        const chosen = new Date(`${dateField.value}T12:00:00`);
        timeField.querySelectorAll("option").forEach(option => {
            if (!option.value) {
                option.disabled = false;
                return;
            }
            const [hour, min] = timeTo24(option.value);
            option.disabled = dateField.value === isoToday && hour * 60 + min <= minutes;
        });
        if (dateField.value && ![ 0, 4, 5, 6 ].includes(chosen.getDay())) timeField.value = "";
    });
    noteField.addEventListener("input", () => document.querySelector(".char-count").textContent = `${noteField.value.length} / 300`);
    form.addEventListener("submit", event => {
        event.preventDefault();
        if (!validate()) {
            const first = form.querySelector(".invalid");
            first?.focus();
            window.dispatchEvent(new CustomEvent("citra-toast", {
                detail: "Please fix the highlighted fields."
            }));
            return;
        }
        const experience = expField.value, guests = Number(guestField.value), booking = {
            id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
            name: nameField.value.trim(),
            email: emailField.value.trim(),
            experience: experience,
            guests: guests,
            date: dateField.value,
            time: timeField.value,
            note: noteField.value.trim(),
            total: experience === "Pottery for two" ? prices[experience] : prices[experience] * guests
        };
        const list = read("citra-bookings", []);
        list.push(booking);
        save("citra-bookings", list);
        form.reset();
        guestField.value = 1;
        document.querySelector(".char-count").textContent = "0 / 300";
        updateTotal();
        form.querySelectorAll(".field-error").forEach(el => el.textContent = "");
        form.querySelectorAll(".invalid").forEach(el => el.classList.remove("invalid"));
        renderBookings();
        window.dispatchEvent(new CustomEvent("citra-toast", {
            detail: `See you on ${formatDate(booking.date)}, ${booking.name}!`
        }));
    });
    function formatDate(value) {
        return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    }
    function renderBookings() {
        const list = read("citra-bookings", []).sort((a, b) => a.date.localeCompare(b.date)), target = document.querySelector(".booking-list");
        target.innerHTML = list.map(item => `<article class="saved-booking"><div><span>${escapeHtml(item.experience)}</span><b>$${item.total}</b></div><strong>${formatDate(item.date)}</strong><p>${escapeHtml(item.time)} · ${item.guests} ${item.guests === 1 ? "guest" : "guests"} · ${escapeHtml(item.name)}</p><button type="button" data-cancel="${item.id}">Cancel booking</button></article>`).join("");
        document.querySelector(".booking-empty").hidden = list.length > 0;
        document.querySelector(".booking-count").textContent = list.length;
    }
    document.addEventListener("click", event => {
        const cancel = event.target.closest("[data-cancel]");
        if (!cancel) return;
        save("citra-bookings", read("citra-bookings", []).filter(item => item.id !== cancel.dataset.cancel));
        renderBookings();
    });
    document.querySelectorAll(".experience-card").forEach(card => card.addEventListener("click", () => {
        expField.value = card.dataset.experience;
        guestField.value = expField.value === "Pottery for two" ? 2 : 1;
        updateTotal();
        document.querySelectorAll(".experience-card").forEach(item => item.classList.toggle("selected", item === card));
        document.querySelector("#booking").scrollIntoView({
            behavior: "smooth"
        });
    }));
    const faqItems = [ ...document.querySelectorAll(".faq-item") ], allButton = document.querySelector(".faq-toggle-all");
    function setFaq(item, open) {
        const button = item.querySelector("button"), answer = item.querySelector(".faq-answer");
        button.setAttribute("aria-expanded", String(open));
        button.querySelector("b").textContent = open ? "×" : "+";
        answer.hidden = !open;
    }
    faqItems.forEach(item => item.querySelector("button").addEventListener("click", () => {
        const opening = item.querySelector("button").getAttribute("aria-expanded") !== "true";
        faqItems.forEach(other => setFaq(other, opening && other === item));
        allButton.textContent = faqItems.every(row => row.querySelector("button").getAttribute("aria-expanded") === "true") ? "Close all" : "Open all";
    }));
    allButton.addEventListener("click", () => {
        const open = allButton.textContent === "Open all";
        faqItems.forEach(item => setFaq(item, open));
        allButton.textContent = open ? "Close all" : "Open all";
    });
    document.addEventListener("citra-toast", event => {
        const region = document.querySelector(".toast-region");
        const toast = document.createElement("div");
        toast.className = "toast";
        toast.textContent = event.detail;
        region.append(toast);
        setTimeout(() => toast.remove(), 3500);
    });
    updateTotal();
    renderBookings();
})();
