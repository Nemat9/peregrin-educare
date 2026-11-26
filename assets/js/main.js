document.documentElement.classList.add("js-ready");

document.addEventListener("DOMContentLoaded", initializeWebsite);


async function initializeWebsite() {

    await loadSharedComponents();

    setCurrentYear();

    initializeNavigation();

    initializeScrollEffects();

    initializeRevealAnimations();

    initializeCardSpotlight();

    initializeEnquiryPrefill();

    initializeFAQ();

}


/* =========================================
   1. SHARED COMPONENT LOADER
========================================= */

async function loadSharedComponents() {

    const components = [
        {
            selector: "[data-site-header]",
            file: "partials/header.html"
        },
        {
            selector: "[data-site-footer]",
            file: "partials/footer.html"
        }
    ];

    const results = await Promise.allSettled(
        components.map(async (component) => {

            const container = document.querySelector(component.selector);

            if (!container) {
                return;
            }

            const response = await fetch(component.file);

            if (!response.ok) {
                throw new Error(`Unable to load ${component.file}`);
            }

            container.innerHTML = await response.text();

        })
    );

    results.forEach((result) => {

        if (result.status === "rejected") {
            console.error("Website component error:", result.reason);
        }

    });

}


/* =========================================
   2. CURRENT FOOTER YEAR
========================================= */

function setCurrentYear() {

    const currentYear = new Date().getFullYear();

    document.querySelectorAll("[data-current-year]").forEach((element) => {
        element.textContent = currentYear;
    });

}


/* =========================================
   3. NAVIGATION
========================================= */

function initializeNavigation() {

    const menuButton = document.querySelector(".menu-toggle");

    const navigation = document.querySelector(".primary-navigation");

    const dropdowns = document.querySelectorAll(".nav-group");


    if (!menuButton || !navigation) {
        return;
    }


    function closeDropdowns() {

        dropdowns.forEach((dropdown) => {

            dropdown.classList.remove("is-open");

            const toggle = dropdown.querySelector(".dropdown-toggle");

            if (toggle) {
                toggle.setAttribute("aria-expanded", "false");
            }

        });

    }


    function closeMobileMenu() {

        navigation.classList.remove("is-open");

        menuButton.setAttribute("aria-expanded", "false");

        menuButton.setAttribute("aria-label", "Open navigation");

        closeDropdowns();

    }


    menuButton.addEventListener("click", () => {

        const isOpen = navigation.classList.toggle("is-open");

        menuButton.setAttribute("aria-expanded", String(isOpen));

        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );

    });


    dropdowns.forEach((dropdown) => {

        const toggle = dropdown.querySelector(".dropdown-toggle");

        if (!toggle) {
            return;
        }

        toggle.addEventListener("click", (event) => {

            event.preventDefault();
            event.stopPropagation();

            const wasOpen = dropdown.classList.contains("is-open");

            closeDropdowns();

            if (!wasOpen) {

                dropdown.classList.add("is-open");

                toggle.setAttribute("aria-expanded", "true");

            }

        });

    });


    navigation.querySelectorAll("a").forEach((link) => {

        link.addEventListener("click", closeMobileMenu);

    });


    document.addEventListener("click", (event) => {

        if (!event.target.closest(".site-header")) {
            closeDropdowns();
            closeMobileMenu();
        }

    });


    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {
            closeDropdowns();
            closeMobileMenu();
        }

    });


    window.addEventListener("resize", () => {

        if (window.innerWidth > 900) {
            closeMobileMenu();
        }

    });


    setActiveNavigation();

}


function setActiveNavigation() {

    const currentFile = window.location.pathname
        .split("/")
        .filter(Boolean)
        .pop() || "index.html";


    const pageGroups = {
        home: ["index.html"],
        about: ["about.html"],
        services: [
            "services.html",
            "school-management.html",
            "affiliation-support.html",
            "infrastructure-library.html",
            "skill-development.html",
            "olympiad-training.html"
        ],
        learning: [
            "dronakulam-coaching.html",
            "home-tutoring.html",
            "career-guidance.html"
        ],
        contact: ["contact.html"]
    };


    Object.entries(pageGroups).forEach(([group, pages]) => {

        const navigationLink = document.querySelector(
            `[data-nav="${group}"]`
        );

        if (!navigationLink) {
            return;
        }

        if (pages.includes(currentFile)) {

            navigationLink.classList.add("active");

            navigationLink.setAttribute("aria-current", "page");

        }

    });

}


/* =========================================
   4. SCROLL EFFECTS
========================================= */

function initializeScrollEffects() {

    const header = document.querySelector(".site-header");


    const progressBar = document.createElement("div");

    progressBar.className = "reading-progress";

    progressBar.setAttribute("aria-hidden", "true");

    document.body.appendChild(progressBar);


    const backToTop = document.createElement("button");

    backToTop.type = "button";

    backToTop.className = "back-to-top";

    backToTop.innerHTML = "&uarr;";

    backToTop.setAttribute("aria-label", "Back to top");

    document.body.appendChild(backToTop);


    let updateScheduled = false;


    function updatePageState() {

        const scrollTop = window.scrollY;

        const scrollHeight =
            document.documentElement.scrollHeight - window.innerHeight;


        const progress = scrollHeight > 0
            ? Math.min(100, (scrollTop / scrollHeight) * 100)
            : 0;


        progressBar.style.width = `${progress}%`;


        if (header) {

            header.classList.toggle(
                "is-scrolled",
                scrollTop > 20
            );

        }


        backToTop.classList.toggle(
            "is-visible",
            scrollTop > 400
        );


        updateScheduled = false;

    }


    window.addEventListener("scroll", () => {

        if (updateScheduled) {
            return;
        }

        updateScheduled = true;

        window.requestAnimationFrame(updatePageState);

    }, { passive: true });


    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    updatePageState();

}


/* =========================================
   7. SCROLL REVEAL
========================================= */

function initializeRevealAnimations() {

    const elements = document.querySelectorAll(".reveal");

    if (!elements.length) {
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        reducedMotion ||
        !("IntersectionObserver" in window)
    ) {

        elements.forEach((element) => {
            element.classList.add("is-visible");
        });

        return;
    }


    const observer = new IntersectionObserver(

        (entries, observerInstance) => {

            entries.forEach((entry) => {

                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add("is-visible");

                observerInstance.unobserve(entry.target);

            });

        },

        {
            threshold: 0.12,
            rootMargin: "0px 0px -35px 0px"
        }

    );


    elements.forEach((element) => {
        observer.observe(element);
    });

}


/* =========================================
   6. FAQ ACCORDION
========================================= */

function initializeFAQ() {

    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach((item) => {

        const question = item.querySelector(".faq-question");

        const answer = item.querySelector(".faq-answer");

        if (!question || !answer) {
            return;
        }


        question.addEventListener("click", () => {

            const isOpen = item.classList.contains("is-open");


            faqItems.forEach((otherItem) => {

                otherItem.classList.remove("is-open");

                const otherQuestion =
                    otherItem.querySelector(".faq-question");

                if (otherQuestion) {
                    otherQuestion.setAttribute("aria-expanded", "false");
                }

            });


            if (!isOpen) {

                item.classList.add("is-open");

                question.setAttribute("aria-expanded", "true");

            }

        });

    });

}

/* =========================================
   INTERACTIVE CARD SPOTLIGHT
========================================= */

function initializeCardSpotlight() {

    const supportsHover = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!supportsHover || reducedMotion) {
        return;
    }


    const cards = document.querySelectorAll(
        ".service-card, .feature-card"
    );


    cards.forEach((card) => {

        card.addEventListener("pointermove", (event) => {

            const bounds = card.getBoundingClientRect();

            const positionX = event.clientX - bounds.left;

            const positionY = event.clientY - bounds.top;


            card.style.setProperty(
                "--pointer-x",
                `${positionX}px`
            );

            card.style.setProperty(
                "--pointer-y",
                `${positionY}px`
            );

        });


        card.addEventListener("pointerleave", () => {

            card.style.setProperty("--pointer-x", "50%");

            card.style.setProperty("--pointer-y", "50%");

        });

    });

}

/* =========================================
   SMART ENQUIRY PREFILL
========================================= */

function initializeEnquiryPrefill() {

    const serviceSelect = document.querySelector("#service-interest");

    if (!serviceSelect) {
        return;
    }

    const parameters = new URLSearchParams(window.location.search);

    const requestedService = parameters.get("service");

    if (!requestedService) {
        return;
    }


    const matchingOption = Array.from(serviceSelect.options).find(
        (option) =>
            option.value.toLowerCase() === requestedService.toLowerCase()
    );


    if (matchingOption) {

        serviceSelect.value = matchingOption.value;

        serviceSelect.dispatchEvent(
            new Event("change", { bubbles: true })
        );

    }

}