/* Hide the floating Safe to Drive car on every Toolbox and Community Resources page.
   Template markup already skips the launcher; this removes a cached copy if one is still in the HTML. */
(function () {
  var HIDE_FILES = {
    "toolbox.html": 1,
    "toolbox": 1,
    "code-lookup.html": 1,
    "code-lookup": 1,
    "obd2-code-lookup.html": 1,
    "obd2-code-lookup": 1,
    "warning-lights.html": 1,
    "warning-lights": 1,
    "vin-validator.html": 1,
    "vin-validator": 1,
    "sample-inspection.html": 1,
    "sample-inspection": 1,
    "fluid-check-guide.html": 1,
    "fluid-check-guide": 1,
    "fluid-color-checker.html": 1,
    "fluid-color-checker": 1,
    "whats-due.html": 1,
    "whats-due": 1,
    "recall-checker.html": 1,
    "recall-checker": 1,
    "is-it-safe-to-drive.html": 1,
    "is-it-safe-to-drive": 1,
    "jump-start-a-car.html": 1,
    "jump-start-a-car": 1,
    "changing-a-flat-tire.html": 1,
    "changing-a-flat-tire": 1,
    "checking-engine-oil.html": 1,
    "checking-engine-oil": 1,
    "checking-tire-pressure.html": 1,
    "checking-tire-pressure": 1,
    "checking-coolant.html": 1,
    "checking-coolant": 1,
    "replacing-wiper-blades.html": 1,
    "replacing-wiper-blades": 1,
    "first-car-checklist.html": 1,
    "first-car-checklist": 1,
    "replacing-engine-air-filter.html": 1,
    "replacing-engine-air-filter": 1,
    "replacing-cabin-air-filter.html": 1,
    "replacing-cabin-air-filter": 1,
    "topping-off-washer-fluid.html": 1,
    "topping-off-washer-fluid": 1,
    "checking-brake-fluid.html": 1,
    "checking-brake-fluid": 1,
    "cleaning-battery-corrosion.html": 1,
    "cleaning-battery-corrosion": 1,
    "fleet-auto-repair-colorado-springs.html": 1,
    "fleet-auto-repair-colorado-springs": 1
  };
  var HIDE_IDS = {
    "tfa-toolbox": 1,
    "tfa-codes": 1,
    "tfa-lights": 1,
    "tfa-vin": 1,
    "tfa-sample": 1,
    "tfa-fluids": 1,
    "tfa-due": 1,
    "tfa-recall": 1,
    "tfa-safe": 1,
    "tfa-jump": 1,
    "tfa-guide": 1
  };

  function fileOf(path) {
    var clean = String(path || "").split("?")[0].split("#")[0].replace(/\/+$/, "");
    var parts = clean.split("/");
    return (parts[parts.length - 1] || "").toLowerCase();
  }

  function shouldHide() {
    var body = document.body;
    if (body) {
      if (body.classList.contains("tfa-hide-drive")) return true;
      if (body.id && HIDE_IDS[body.id]) return true;
    }
    var file = fileOf(location.pathname);
    if (!file || file === "index.html") {
      var path = String(location.pathname || "").replace(/\/+$/, "").toLowerCase();
      if (path === "/toolbox" || path.slice(-8) === "/toolbox") return true;
    }
    return !!HIDE_FILES[file];
  }

  function stripDrive() {
    if (!shouldHide()) return;
    var nodes = document.querySelectorAll("#tfa-drive, .tfa-drive, .tfa-drive-launch");
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var root = node.id === "tfa-drive" ? node : (node.closest ? node.closest("#tfa-drive, .tfa-drive") : node);
      if (root && root.parentNode) root.parentNode.removeChild(root);
    }
  }

  stripDrive();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", stripDrive);
  window.addEventListener("pageshow", stripDrive);
})();

/* TrueFix Auto owner settings.
   Change the values below. You do not need to edit the page layout.
   Hours: winter close is 5:00 PM. When daylight saving time returns in spring,
   change hoursClose to "6:00 PM". Also update the matching hours text in each
   HTML page if you want the no-JavaScript fallback to match. */
var SETTINGS = {
  phoneDisplay: "(719) 877-3191",
  phoneHref: "tel:+17198773191",
  email: "service@truefixauto.co",
  street: "3826 E Pikes Peak Ave",
  cityLine: "Colorado Springs, CO 80909",
  hoursDays: "Monday to Saturday",
  hoursOpen: "9:00 AM",
  hoursClose: "5:00 PM",
  sunday: "Sunday closed",
  reviewUrl: "https://share.google/cd39ug82nThUmrA51",
  tekmetricShopId: "3cb3215a-6490-4fc7-a79a-b58e09e67d48",
  deposit: 0,
  /* Promo end date is a placeholder. Replace it when the owner sets the real end date. */
  promo: {
    text: "Full synthetic oil change $74.99, up to 5 quarts of full synthetic. Alignment $99.99.",
    href: "specials.html",
    end: "2027-12-31"
  },
  /* Add a video later: { provider: "youtube", id: "VIDEO_ID" } or { provider: "vimeo", id: "123" }. */
  videos: [],
  /* Financing partners. logo is a path such as "img/affirm-logo.webp".
     url is the official page. The card link opens that url in a new tab.
     Do not add rates that the provider has not given us. */
  financingPartners: [
    {
      name: "Affirm",
      logo: "img/affirm-logo.webp",
      alt: "Affirm",
      headline: "Pay over time with Affirm.",
      lines: [
        "A plan can show with your estimate.",
        "Read the terms before you accept.",
        "Skip it and pay the shop instead."
      ],
      url: "https://www.affirm.com",
      link: "Explore Affirm"
    },
    {
      name: "Klarna",
      logo: "img/klarna-logo.webp",
      alt: "Klarna",
      headline: "Pay flexibly with Klarna.",
      lines: [
        "Klarna may offer a way to split the bill.",
        "The offer is for this visit.",
        "Say yes only after you read it."
      ],
      url: "https://www.klarna.com/us/",
      link: "Explore Klarna"
    },
    {
      name: "Sunbit",
      logo: "img/sunbit-logo.webp",
      alt: "Sunbit",
      headline: "Service now, pay over time.",
      lines: [
        "Get the repair, then pay on Sunbit's schedule.",
        "The details live on their page.",
        "Nothing starts until you accept."
      ],
      url: "https://sunbit.com",
      link: "Explore Sunbit"
    },
    {
      name: "TechNet",
      logo: "img/synchrony-car-care.svg",
      alt: "Synchrony Car Care",
      headline: "12 months promotional financing.",
      lines: [
        "On purchases of $750 or more with your Synchrony Car Care credit card."
      ],
      fine: "Subject to credit approval. Minimum monthly payments required.",
      url: "https://www.synchrony.com/mmc/CR220919605",
      link: "Explore Synchrony"
    }
  ]
};

/* Edit reviews here. The page reprints this list. Source for all: Google.
   Do not fix customer spelling. */
var REVIEWS = [
  {
    name: "Iris Mendoza",
    stars: 5,
    when: "a month ago",
    topic: "inspection",
    quote: "The staff is super friendly! I brought my car in for an inspection, and they were incredibly attentive to all my needs. I would definitely come back to this shop, and I highly recommend everyone give them a visit!"
  },
  {
    name: "mayerli perea",
    stars: 5,
    when: "a month ago",
    topic: "general",
    quote: "True Fix Auto exceeded my expectations! As someone new to the area, finding an honest, trustworthy mechanic was stressful, but he made the entire process painless from beginning to end. He was responsive, accommodating, and got my car fixed the very next day. He's transparent about pricing, provides itemized costs, takes photos, and thoroughly explains what's going on and why each repair is needed. The entire team was helpful, and you can tell they genuinely care about their customers and community. All the great reviews are absolutely true! I would 100% recommend True Fix Auto to friends and family and encourage everyone to support this local business. It's hard to find this level of honesty and customer service. Thank you for making a stressful situation so much easier!"
  },
  {
    name: "Kristina Robertson",
    stars: 5,
    when: "a month ago",
    topic: "exhaust + Bluetooth radio",
    quote: "We have taken my jeep wrangler here for numerous things, they always do an amazing job! They fixed my exhaust leak, and always have the best customer service! The most recent addition is the Bluetooth radio!"
  },
  {
    name: "Serena Delamare",
    stars: 5,
    when: "recently",
    topic: "alignment",
    quote: "Truefix was quick, professional, and a fraction of the price compared to Firestone for an alignment. I felt like my car was actually being taken care of instead of just being another customer they were trying to get out the door as fast as possible. I will absolutely be back."
  },
  {
    name: "James Curry",
    stars: 5,
    when: "a month ago",
    topic: "brakes",
    quote: "The service at this place is top-notch. And even more so the honesty. ... I've honestly never experienced such honest group of mechanics. I definitely know where I'm coming back to you for further work on my truck without a doubt, you'd be nuts not to bring your automobile here. Super impressed!"
  },
  {
    name: "Ariel Everaldo",
    stars: 5,
    when: "2 weeks ago",
    topic: "diagnostics",
    quote: "Paid for a diagnostic on my Mazda 6 and little did I know it would be a complex diag, I'm very impressed with this team. They took pictures of what was found and it was easy going forward with their suggested repairs. 100% recommend!"
  },
  {
    name: "void_sinister",
    stars: 5,
    when: "a month ago",
    topic: "engine replacement",
    quote: "These gentlemen had me back in my day to day car right away ! I needed a new engine replacement for my Scion-frs , they got me the best quality and best price on labor and on the engine itself!! BEST PART these guys are fast and reliable, my car is back in the best condition and sounds even better now than before.\nThese guys are very good at what they do they are very trustworthy people who get the job done and get you all the information you need to keep you updated about your car progress , appreciate you fellas again so much!!! I recommend anyone to this place for any car problems !"
  },
  {
    name: "Dani Castro",
    stars: 5,
    when: "2 months ago",
    topic: "general",
    quote: "want to thank the entire TrueFix Auto team for the excellent job they did on my car. They were very professional, friendly, and reliable. They repaired my car perfectly, and I'm very happy with the results.\n\nYou can tell they truly care about their work and their customers. I highly recommend TrueFix Auto 100%! \uD83D\uDE97\u2764\uFE0F\n\nThank you so much for the great service!"
  },
  {
    name: "Rodrigo Martinez",
    stars: 5,
    when: "a week ago",
    topic: "suspension",
    quote: "They do phenomenal work, they always work on our cars. Very honest group of guys. They worked on our suspension last. 100% recommend truefix auto to anyone looking for an honest mechanic shop."
  },
  {
    name: "Sa\u00e2d Konstantinov",
    stars: 5,
    when: "3 weeks ago",
    topic: "general",
    quote: "Excellent service! Very professional, honest, and helpful. They did a great job fixing my vehicle, and I couldn't be happier with the experience. Highly recommend this shop to anyone looking for reliable and quality service. Thank you!"
  }
];

function tfaHoursLine() {
  return SETTINGS.hoursDays + ", " + SETTINGS.hoursOpen + " to " + SETTINGS.hoursClose + ". " + SETTINGS.sunday + ".";
}

function tfaReady(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn);
  } else {
    fn();
  }
}

tfaReady(function () {
  var copyYear = document.querySelector("[data-copy-year]");
  if (copyYear) {
    var year = String(new Date().getFullYear());
    if (copyYear.textContent !== year) copyYear.textContent = year;
  }

  var hours = tfaHoursLine();
  document.querySelectorAll("[data-hours]").forEach(function (node) {
    node.textContent = hours;
  });

  var drops = Array.prototype.slice.call(document.querySelectorAll(".nav-drop"));
  var closeTimer = null;
  var sawMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.addEventListener("pointerover", function (event) {
    if (event.pointerType === "mouse") sawMouse = true;
  }, true);
  document.addEventListener("mouseover", function () {
    sawMouse = true;
  }, true);

  function desktopHover() {
    return sawMouse && window.matchMedia("(min-width: 901px)").matches;
  }

  function setOpen(drop, open) {
    var toggle = drop.querySelector(".nav-drop-btn");
    drop.classList.toggle("is-open", open);
    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function closeAll() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    drops.forEach(function (drop) { setOpen(drop, false); });
  }

  var swallowClick = false;
  var phoneNavQuery = window.matchMedia("(max-width: 900px)");

  function placeMega(drop) {
    if (!phoneNavQuery.matches) return;
    var nav = document.querySelector(".nav");
    var mega = drop.querySelector(".nav-mega");
    if (!nav || !mega) return;
    mega.style.setProperty("--tfa-mega-top", Math.round(nav.getBoundingClientRect().bottom) + "px");
  }

  function openOne(drop) {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    placeMega(drop);
    drops.forEach(function (other) { setOpen(other, other === drop); });
  }

  function anyOpen() {
    return drops.some(function (drop) { return drop.classList.contains("is-open"); });
  }

  drops.forEach(function (drop) {
    var toggle = drop.querySelector(".nav-drop-btn");
    if (!toggle) return;
    var blockHover = false;
    var fromHover = false;

    function toggleMenu(event) {
      if (toggle.tagName === "A" && toggle.getAttribute("href") && desktopHover()) return;
      event.preventDefault();
      event.stopPropagation();
      if (!drop.classList.contains("is-open")) {
        fromHover = false;
        openOne(drop);
        return;
      }
      if (fromHover) {
        fromHover = false;
        return;
      }
      blockHover = true;
      setOpen(drop, false);
    }

    toggle.addEventListener("pointerup", function (event) {
      if (event.pointerType === "mouse") return;
      swallowClick = true;
      window.setTimeout(function () { swallowClick = false; }, 500);
      toggleMenu(event);
    });

    toggle.addEventListener("click", function (event) {
      if (swallowClick) {
        swallowClick = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      toggleMenu(event);
    });

    drop.querySelectorAll("a").forEach(function (link) {
      if (link.classList.contains("nav-drop-btn")) return;
      link.addEventListener("click", function () { closeAll(); });
    });

    drop.addEventListener("mouseenter", function () {
      if (!desktopHover() || blockHover) return;
      fromHover = true;
      openOne(drop);
    });

    drop.addEventListener("mouseleave", function () {
      if (!desktopHover()) return;
      blockHover = false;
      fromHover = false;
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        closeTimer = null;
        setOpen(drop, false);
      }, 250);
    });
  });

  document.addEventListener("click", function (event) {
    if (swallowClick) {
      swallowClick = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    var inside = drops.some(function (drop) { return drop.contains(event.target); });
    if (!inside) closeAll();
  }, true);

  function placeOpen() {
    drops.forEach(function (drop) {
      if (drop.classList.contains("is-open")) placeMega(drop);
    });
  }
  window.addEventListener("scroll", placeOpen, { passive: true });
  window.addEventListener("resize", placeOpen);

  var navRow = document.querySelector(".nav-links");
  var navWrap = document.querySelector(".nav .wrap");
  function syncNavFade() {
    if (!navRow || !navWrap) return;
    if (!phoneNavQuery.matches) {
      navWrap.classList.remove("is-nav-end", "is-nav-scrolled");
      return;
    }
    var atEnd = navRow.scrollLeft + navRow.clientWidth >= navRow.scrollWidth - 2;
    navWrap.classList.toggle("is-nav-end", atEnd);
    navWrap.classList.toggle("is-nav-scrolled", navRow.scrollLeft > 2);
  }
  if (navRow) {
    navRow.addEventListener("scroll", function () {
      syncNavFade();
      if (anyOpen()) closeAll();
    }, { passive: true });
    syncNavFade();
  }
  window.addEventListener("resize", syncNavFade);

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    var openDrop = null;
    drops.forEach(function (drop) {
      if (drop.classList.contains("is-open")) openDrop = drop;
    });
    if (!openDrop) return;
    var btn = openDrop.querySelector(".nav-drop-btn");
    closeAll();
    if (btn) btn.focus();
    event.preventDefault();
    event.stopPropagation();
  });

  function happyToggleCopy(expanded) {
    var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (expanded) return fine ? "Show less \u25b4" : "Hide details \u25b4";
    return fine ? "Read more \u25be" : "Tap for details \u25be";
  }
  function armHappyQuotes(root) {
    var cards = Array.prototype.slice.call(root.querySelectorAll(".happy-card"));
    function syncCard(card) {
      var quote = card.querySelector(".happy-quote");
      var text = quote && quote.querySelector("p");
      var btn = card.querySelector(".happy-toggle");
      if (!quote || !text) return;
      var expanded = btn && btn.getAttribute("aria-expanded") === "true";
      quote.classList.add("is-clamped");
      var overflows = text.scrollHeight > text.clientHeight + 1;
      if (expanded) quote.classList.remove("is-clamped");
      if (!overflows && !expanded) {
        quote.classList.remove("is-clamped");
        if (btn) btn.remove();
        return;
      }
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "happy-toggle";
        btn.setAttribute("aria-controls", text.id);
        btn.setAttribute("aria-expanded", "false");
        quote.insertAdjacentElement("afterend", btn);
        btn.addEventListener("click", function () {
          var open = btn.getAttribute("aria-expanded") === "true";
          btn.setAttribute("aria-expanded", open ? "false" : "true");
          quote.classList.toggle("is-clamped", open);
          btn.textContent = happyToggleCopy(!open);
        });
      }
      btn.textContent = happyToggleCopy(btn.getAttribute("aria-expanded") === "true");
    }
    function equalizeCards() {
      cards.forEach(function (card) { card.style.minHeight = ""; });
      var max = 0;
      cards.forEach(function (card) {
        var btn = card.querySelector(".happy-toggle");
        if (btn && btn.getAttribute("aria-expanded") === "true") return;
        max = Math.max(max, Math.ceil(card.getBoundingClientRect().height));
      });
      if (!max) return;
      cards.forEach(function (card) {
        var btn = card.querySelector(".happy-toggle");
        if (btn && btn.getAttribute("aria-expanded") === "true") return;
        card.style.minHeight = max + "px";
      });
    }
    function refreshCards() {
      cards.forEach(syncCard);
      equalizeCards();
    }
    refreshCards();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshCards);
    }
    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(refreshCards, 120);
    });
    root.addEventListener("click", function (event) {
      if (event.target && event.target.classList.contains("happy-toggle")) {
        requestAnimationFrame(equalizeCards);
      }
    });
  }

  var happyRoot = document.querySelector("[data-happy-reviews]");
  if (happyRoot && typeof REVIEWS !== "undefined") {
    var happyNames = ["Iris Mendoza", "Serena Delamare", "James Curry", "mayerli perea", "Ariel Everaldo", "Rodrigo Martinez"];
    var happyPicked = [];
    happyNames.forEach(function (name) {
      REVIEWS.forEach(function (review) {
        if (review.name === name) happyPicked.push(review);
      });
    });
    if (happyPicked.length) {
      happyRoot.textContent = "";
      happyPicked.forEach(function (review, index) {
        var card = document.createElement("article");
        card.className = "happy-card";
        var stars = document.createElement("p");
        stars.className = "happy-stars";
        stars.setAttribute("aria-label", review.stars + " stars");
        stars.textContent = "\u2605\u2605\u2605\u2605\u2605";
        var quote = document.createElement("blockquote");
        quote.className = "happy-quote";
        var quoteText = document.createElement("p");
        quoteText.id = "happy-quote-" + index;
        quoteText.textContent = review.quote;
        quote.appendChild(quoteText);
        var name = document.createElement("p");
        name.className = "happy-name";
        name.textContent = review.name;
        var src = document.createElement("p");
        src.className = "happy-src";
        src.textContent = "Google review";
        card.appendChild(stars);
        card.appendChild(quote);
        card.appendChild(name);
        card.appendChild(src);
        happyRoot.appendChild(card);
      });
      armHappyQuotes(happyRoot);
    }
  }

  var reviewRoot = document.querySelector("[data-reviews]");
  if (reviewRoot && typeof REVIEWS !== "undefined" && !reviewRoot.querySelector(".rev")) {
    reviewRoot.textContent = "";
    /* Grid shows the first 9 of the 10 real reviews so every row is full. The full list stays above. */
    REVIEWS.slice(0, 9).forEach(function (review) {
      var card = document.createElement("article");
      card.className = "rev";
      var stars = document.createElement("p");
      stars.className = "stars";
      stars.setAttribute("aria-label", review.stars + " stars");
      stars.textContent = "\u2605\u2605\u2605\u2605\u2605";
      var quote = document.createElement("p");
      quote.className = "quote";
      quote.textContent = review.quote.replace(/\s+/g, " ").trim();
      var who = document.createElement("p");
      who.className = "who";
      who.textContent = review.name + " \u00b7 Google review";
      card.appendChild(stars);
      card.appendChild(quote);
      card.appendChild(who);
      reviewRoot.appendChild(card);
    });
  }

  var financeRoot = document.querySelector("[data-financing]");
  if (financeRoot && SETTINGS.financingPartners && SETTINGS.financingPartners.length) {
    financeRoot.textContent = "";
    SETTINGS.financingPartners.forEach(function (partner) {
      var card = document.createElement("article");
      card.className = "partner";
      if (partner.logo) {
        var img = document.createElement("img");
        img.src = partner.logo;
        img.alt = partner.alt || partner.name;
        img.loading = "lazy";
        img.decoding = "async";
        var logoSize = {
          "img/affirm-logo.webp": [250, 100],
          "img/klarna-logo.webp": [250, 122],
          "img/sunbit-logo.webp": [352, 100],
          "img/synchrony-car-care.svg": [378, 237]
        };
        var size = logoSize[partner.logo];
        if (size) {
          img.width = size[0];
          img.height = size[1];
        }
        card.appendChild(img);
      }
      var headline = document.createElement("h3");
      headline.className = "partner-headline";
      headline.textContent = partner.headline || partner.name;
      card.appendChild(headline);
      (partner.lines || []).forEach(function (line) {
        var copy = document.createElement("p");
        copy.className = "partner-line";
        copy.textContent = line;
        card.appendChild(copy);
      });
      if (partner.fine) {
        var fine = document.createElement("p");
        fine.className = "partner-fine";
        fine.textContent = partner.fine;
        card.appendChild(fine);
      }
      var link = document.createElement("a");
      link.className = "partner-link";
      link.href = partner.url || "#";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = partner.link || ("Explore " + partner.name);
      card.appendChild(link);
      financeRoot.appendChild(card);
    });
  }

  var videoRoot = document.querySelector("[data-videos]");
  var videoBand = document.querySelector("[data-videos-band]");
  if (videoRoot && SETTINGS.videos && SETTINGS.videos.length) {
    if (videoBand) videoBand.hidden = false;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    SETTINGS.videos.forEach(function (video) {
      var src = "";
      if (video.provider === "youtube" && video.id) {
        src = "https://www.youtube-nocookie.com/embed/" + video.id + "?mute=1&playsinline=1";
      }
      if (video.provider === "vimeo" && video.id) {
        src = "https://player.vimeo.com/video/" + video.id + "?muted=1";
      }
      if (!src) return;
      var frame = document.createElement("iframe");
      frame.title = "Shop video";
      frame.dataset.src = src + (reduce ? "" : "&autoplay=1");
      frame.allow = "autoplay; fullscreen";
      frame.loading = "lazy";
      videoRoot.appendChild(frame);
    });
    if (!reduce && "IntersectionObserver" in window) {
      var watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var frame = entry.target;
          if (entry.isIntersecting && frame.dataset.src && !frame.src) frame.src = frame.dataset.src;
          if (!entry.isIntersecting && frame.src) frame.src = "";
        });
      }, { threshold: 0.4 });
      videoRoot.querySelectorAll("iframe").forEach(function (frame) { watcher.observe(frame); });
    }
  }
});

/* Click tracking. One delegated listener. Safe to load twice. */
(function () {
  if (window.__tfaClickTracking) return;
  window.__tfaClickTracking = true;

  function trimmedText(el) {
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  function socialPlatform(href) {
    var value = href.toLowerCase();
    if (value.indexOf("facebook.com") !== -1 || value.indexOf("fb.com") !== -1) return "facebook";
    if (value.indexOf("instagram.com") !== -1) return "instagram";
    if (value.indexOf("tiktok.com") !== -1) return "tiktok";
    if (value.indexOf("youtube.com") !== -1 || value.indexOf("youtu.be") !== -1) return "youtube";
    if (value.indexOf("linkedin.com") !== -1) return "linkedin";
    return "";
  }

  function isDirectionsLink(href) {
    var value = href.toLowerCase();
    return value.indexOf("google.com/maps/dir") !== -1 || value.indexOf("google.com/maps/search") !== -1;
  }

  function isMapsListingLink(href) {
    var value = href.toLowerCase();
    return /maps\.google\.[^/?#]+\/\?cid=/.test(value);
  }

  function isReviewLink(href) {
    var value = href.toLowerCase();
    if (isDirectionsLink(value)) return false;
    if (value.indexOf("search.google.com/local/writereview") !== -1) return true;
    if (value.indexOf("g.page/r/") !== -1) return true;
    if (isMapsListingLink(value)) return false;
    if (value.indexOf("maps.google.") !== -1) return true;
    if (value.indexOf("google.com/maps") !== -1) return true;
    if (value.indexOf("share.google/") !== -1) return true;
    if (value.indexOf("yelp.com") !== -1) return true;
    if ((value.indexOf("facebook.com") !== -1 || value.indexOf("fb.com") !== -1) && value.indexOf("review") !== -1) return true;
    return false;
  }

  function financingProvider(href) {
    var value = href.toLowerCase();
    if (value.indexOf("affirm.") !== -1 || value.indexOf("affirm.com") !== -1) return "affirm";
    if (value.indexOf("klarna.") !== -1 || value.indexOf("klarna.com") !== -1) return "klarna";
    if (value.indexOf("sunbit.") !== -1 || value.indexOf("sunbit.com") !== -1) return "sunbit";
    if (value.indexOf("synchrony.") !== -1 || value.indexOf("synchrony.com") !== -1) return "synchrony";
    return "";
  }

  function liveSite() {
    var host = location.hostname;
    return host === "truefixauto.co" || host === "www.truefixauto.co";
  }

  function scrubVin(value) {
    return String(value || "").replace(/([?&]vin=)[^&]*/gi, "$1").replace(/\b[A-HJ-NPR-Z0-9]{17}\b/g, "[vin]");
  }

  function sendEvent(name, linkUrl, linkText, platform, provider) {
    if (!liveSite()) return;
    var params = {
      link_url: scrubVin(linkUrl || ""),
      page_path: location.pathname,
      link_text: scrubVin(linkText || "")
    };
    if (platform) params.platform = platform;
    if (provider) params.provider = provider;
    window.dataLayer = window.dataLayer || [];
    var queued = { event: name };
    var key;
    for (key in params) {
      if (Object.prototype.hasOwnProperty.call(params, key)) queued[key] = params[key];
    }
    window.dataLayer.push(queued);
    if (typeof gtag === "function") {
      params.transport_type = "beacon";
      gtag("event", name, params);
    }
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var link = target.closest("a");
    var button = target.closest("button");
    if (link) {
      var href = link.getAttribute("href") || "";
      var text = trimmedText(link);
      var lower = href.toLowerCase();
      if (lower.indexOf("tel:") === 0) {
        sendEvent("phone_call", href, text);
        return;
      }
      var provider = financingProvider(href);
      if (provider) {
        sendEvent("financing_click", href, text, "", provider);
        return;
      }
      if (lower.indexOf("mobile-service-colorado-springs") !== -1) {
        sendEvent("mobile_service_click", href, text);
        return;
      }
      if (isDirectionsLink(lower)) {
        sendEvent("directions_click", href, text);
        return;
      }
      if (isReviewLink(lower)) {
        sendEvent("review_click", href, text);
        return;
      }
      if (isMapsListingLink(lower)) {
        sendEvent("maps_click", href, text);
        return;
      }
      if (lower.indexOf("tekmetric") !== -1 && link.closest && link.closest("#tfa-book-fail")) {
        sendEvent("booking_fallback_click", href, text);
        return;
      }
      var platform = socialPlatform(href);
      if (platform) {
        sendEvent("social_click", href, text, platform);
        return;
      }
      if (lower.indexOf("tekmetric") !== -1) {
        sendEvent("schedule_service", href, text);
        return;
      }
    }
    /* Any element that opens the Tekmetric scheduler (Schedule Service buttons,
       hours badges, discount page scheduling buttons, brake inspection buttons). */
    var trigger = target.closest("[onclick]");
    if (trigger && (trigger.getAttribute("onclick") || "").indexOf("onShowBooking") !== -1) {
      sendEvent("schedule_service", "", trimmedText(trigger) || trigger.getAttribute("aria-label") || "Schedule Service");
      return;
    }
    if (button && trimmedText(button) === "Schedule Service") {
      sendEvent("schedule_service", "", "Schedule Service");
    }
  });

  /* Tekmetric pushes {event:"bookingTool:success"} when a booking finishes.
     Turn that into one GA4 booking_complete. Ignore our own follow-up pushes. */
  if (!window.__tfaBookingWatch) {
    window.__tfaBookingWatch = true;
    window.dataLayer = window.dataLayer || [];
    var rawPush = window.dataLayer.push;
    var sendingBooking = false;
    function reportBooking(entry) {
      if (sendingBooking || !entry || typeof entry !== "object") return;
      if (entry.event !== "bookingTool:success") return;
      sendingBooking = true;
      try {
        sendEvent("booking_complete", "", "Booking complete");
      } finally {
        sendingBooking = false;
      }
    }
    window.dataLayer.push = function () {
      var result = rawPush.apply(this, arguments);
      if (!sendingBooking) {
        for (var i = 0; i < arguments.length; i++) reportBooking(arguments[i]);
      }
      return result;
    };
    for (var j = 0; j < window.dataLayer.length; j++) reportBooking(window.dataLayer[j]);
  }
})();

/* Wave 4 events. No names, phones, emails, or VINs are sent. */
(function () {
  function track(name, text) {
    if (typeof window.gtag !== "function" && !(window.dataLayer && window.dataLayer.push)) return;
    var host = location.hostname;
    if (host !== "truefixauto.co" && host !== "www.truefixauto.co") return;
    if (navigator.webdriver) return;
    if (location.search.indexOf("no_analytics=1") !== -1) return;
    var params = { page_path: location.pathname, link_text: text || "" };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: name, page_path: params.page_path, link_text: params.link_text });
    if (typeof gtag === "function") gtag("event", name, params);
  }

  function reportForm(formName) {
    if (formName === "contact") track("contact_form_submit", "Contact form");
    if (formName === "fleet") track("fleet_form_submit", "Fleet form");
    if (formName === "careers") track("careers_form_submit", "Careers form");
  }
  document.addEventListener("tfa:form-success", function (event) {
    reportForm(event && event.detail && event.detail.form);
  });
  if (window.__tfaPendingFormSuccess) {
    reportForm(window.__tfaPendingFormSuccess);
    window.__tfaPendingFormSuccess = "";
  }
  document.addEventListener("tfa:promo-copy", function () {
    track("promo_code_copy", "TRUEFIX27");
  });
  document.addEventListener("tfa:referral-share", function () {
    track("referral_share", "Referral copy");
  });
  document.addEventListener("click", function (event) {
    var details = event.target && event.target.closest && event.target.closest("a.nye-details");
    if (details) track("promo_details_click", "Details");
  });
  function revealActivePromo() {
    if ((location.hash || "") !== "#active-promo") return;
    var promo = document.getElementById("active-promo");
    if (!promo) return;
    promo.hidden = false;
    var fold = promo.querySelector("details");
    if (fold) fold.open = true;
    var card = promo.querySelector(".card");
    if (card) {
      card.classList.add("is-open");
      card.setAttribute("aria-expanded", "true");
    }
    if (promo.scrollIntoView) promo.scrollIntoView({ block: "start", inline: "nearest" });
  }
  function schedulePromoReveal() {
    revealActivePromo();
    window.setTimeout(revealActivePromo, 0);
    window.setTimeout(revealActivePromo, 250);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedulePromoReveal);
  else schedulePromoReveal();
  window.addEventListener("hashchange", schedulePromoReveal);
  window.addEventListener("load", schedulePromoReveal);

  var tools = {
    "code-lookup.html": "code_lookup",
    "vin-validator.html": "vin_decoder",
    "whats-due.html": "whats_due",
    "recall-checker.html": "recall_checker",
    "fluid-check-guide.html": "fluid_check_guide",
    "sample-inspection.html": "sample_inspection"
  };
  var file = (location.pathname.split("/").pop() || "").toLowerCase();
  var tool = tools[file];
  if (!tool) return;
  var key = "tfa-tool-use-" + tool;
  function markUse() {
    try {
      if (sessionStorage.getItem(key) === "1") return;
      sessionStorage.setItem(key, "1");
    } catch (err) {}
    track("tool_use", tool);
  }
  if (file === "sample-inspection.html") {
    markUse();
    return;
  }
  document.addEventListener("submit", markUse, true);
  document.addEventListener("click", function (event) {
    var btn = event.target && event.target.closest && event.target.closest("button, .wd-go, .rc-go, #cl-go");
    if (btn) markUse();
  }, true);
})();

/* Booking dialog: label it, keep focus inside, and offer a way to book if the iframe stays blank. */
(function () {
  var SHOP = "3cb3215a-6490-4fc7-a79a-b58e09e67d48";
  var BOOK_URL = "https://booking.tekmetric.com/?shop=" + SHOP;
  var opener = null;
  var waitTimer = null;

  function storageBlocked() {
    try {
      localStorage.setItem("tfa_t", "1");
      localStorage.removeItem("tfa_t");
      return false;
    } catch (err) {
      return true;
    }
  }

  function modalEls() {
    return {
      modal: document.getElementById("tekmetricBookingModal"),
      iframe: document.getElementById("tekmetricBookingIframe")
    };
  }

  function decorate(modal, iframe) {
    if (!modal) return;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Schedule service");
    if (iframe && !iframe.getAttribute("title")) {
      iframe.setAttribute("title", "Schedule service with TrueFix Auto");
    }
    if (!modal.querySelector(".tfa-book-sentinel")) {
      var start = document.createElement("span");
      var end = document.createElement("span");
      start.className = "tfa-book-sentinel";
      end.className = "tfa-book-sentinel";
      start.tabIndex = 0;
      end.tabIndex = 0;
      modal.insertBefore(start, modal.firstChild);
      modal.appendChild(end);
    }
    if (!modal.querySelector(".tfa-book-fallback")) {
      var box = modal.querySelector(".tekmetric-booking-modal") || modal;
      var panel = document.createElement("div");
      panel.className = "tfa-book-fallback";
      panel.hidden = true;
      var note = document.createElement("p");
      note.textContent = "Booking did not load here. You can still book on Tekmetric or call the shop.";
      var actions = document.createElement("div");
      actions.className = "btns";
      var book = document.createElement("a");
      book.className = "btn btn-book";
      book.href = BOOK_URL;
      book.target = "_blank";
      book.rel = "noopener";
      book.textContent = "Book on Tekmetric";
      var call = document.createElement("a");
      call.className = "btn btn-call";
      call.href = "tel:+17198773191";
      call.textContent = "Call TrueFix: (719) 877-3191";
      actions.appendChild(book);
      actions.appendChild(call);
      panel.appendChild(note);
      panel.appendChild(actions);
      box.appendChild(panel);
    }
  }

  function showFallback(modal) {
    decorate(modal, document.getElementById("tekmetricBookingIframe"));
    var panel = modal.querySelector(".tfa-book-fallback");
    var iframe = document.getElementById("tekmetricBookingIframe");
    var loader = document.getElementById("tekmetricBookingLoader");
    if (panel) panel.hidden = false;
    if (iframe) {
      iframe.style.visibility = "hidden";
      iframe.tabIndex = -1;
    }
    if (loader) loader.style.display = "none";
    var book = panel && panel.querySelector("a");
    if (book) book.focus();
  }

  function hideFallback(modal) {
    var panel = modal.querySelector(".tfa-book-fallback");
    var iframe = document.getElementById("tekmetricBookingIframe");
    if (panel) panel.hidden = true;
    if (iframe) iframe.tabIndex = 0;
  }

  function focusables(modal) {
    return Array.prototype.slice.call(modal.querySelectorAll("a[href], button, iframe, [tabindex]")).filter(function (el) {
      if (el.hidden || el.closest("[hidden]")) return false;
      return el.tabIndex >= 0 || el.tagName === "IFRAME" || el.tagName === "A" || el.tagName === "BUTTON";
    });
  }

  function closeBooking() {
    var modal = document.getElementById("tekmetricBookingModal");
    if (!modal || modal.style.display === "none") return;
    if (typeof modal.onclick === "function") {
      modal.onclick("message");
    } else {
      modal.style.display = "none";
    }
    var back = opener;
    opener = null;
    if (back && back.focus) back.focus();
  }

  function armWait(modal) {
    if (waitTimer) clearTimeout(waitTimer);
    if (storageBlocked()) {
      showFallback(modal);
      return;
    }
    hideFallback(modal);
    waitTimer = setTimeout(function () {
      waitTimer = null;
      if (modal.style.display === "none") return;
      showFallback(modal);
    }, 6000);
  }

  function onIframeLoad() {
    var modal = document.getElementById("tekmetricBookingModal");
    if (!modal || storageBlocked()) return;
    if (waitTimer) {
      clearTimeout(waitTimer);
      waitTimer = null;
    }
  }

  function watchModal() {
    var els = modalEls();
    if (!els.modal) return;
    decorate(els.modal, els.iframe);
    if (els.iframe && !els.iframe.__tfaLoad) {
      els.iframe.__tfaLoad = true;
      els.iframe.addEventListener("load", onIframeLoad);
    }
  }

  function wrapBooking(fn) {
    if (typeof fn !== "function" || fn.__tfaPatched) return fn;
    function wrapped(shopId, orgId) {
      var existing = document.getElementById("tekmetricBookingModal");
      if (existing && existing.style.display && existing.style.display !== "none") return;
      opener = document.activeElement;
      var loading = document.getElementById("tfa-book-loading");
      if (loading) loading.hidden = true;
      var result = fn.apply(this, arguments);
      watchModal();
      var els = modalEls();
      if (els.modal) {
        els.modal.tabIndex = -1;
        armWait(els.modal);
        var focusTries = 0;
        var focusTimer = setInterval(function () {
          focusTries += 1;
          var current = document.getElementById("tekmetricBookingModal");
          if (!current || current.style.display === "none" || current.style.display === "") {
            if (focusTries > 40) clearInterval(focusTimer);
            return;
          }
          clearInterval(focusTimer);
          if (storageBlocked()) {
            var book = current.querySelector(".tfa-book-fallback a");
            if (book) book.focus();
            return;
          }
          current.tabIndex = -1;
          current.focus();
        }, 50);
      }
      return result;
    }
    wrapped.__tfaPatched = true;
    return wrapped;
  }

  function patchBooking() {
    if (typeof window.onShowBooking === "function" && !window.onShowBooking.__tfaPatched) {
      window.onShowBooking = wrapBooking(window.onShowBooking);
    }
  }

  var tries = 0;
  var patchTimer = setInterval(function () {
    tries += 1;
    patchBooking();
    if ((window.onShowBooking && window.onShowBooking.__tfaPatched) || tries > 50) clearInterval(patchTimer);
  }, 100);

  var observer = new MutationObserver(function () {
    watchModal();
    patchBooking();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener("keydown", function (event) {
    var modal = document.getElementById("tekmetricBookingModal");
    if (!modal || modal.style.display === "none" || modal.style.display === "") return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeBooking();
      return;
    }
    if (event.key !== "Tab") return;
    var items = focusables(modal);
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === modal)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }, true);
})();

/* Inline errors for the shop forms. Native checks still run if this script does not. */
(function () {
  function messageFor(field) {
    var name = (field.getAttribute("name") || "").toLowerCase();
    if (field.type === "email") return "Please enter a valid email.";
    if (name === "name" || name === "contact") return "Please enter your name.";
    if (name === "company") return "Please enter your company name.";
    if (name === "phone") return "Please enter your phone number.";
    if (field.tagName === "TEXTAREA") return "Please enter the work you do.";
    return "Please fill in this field.";
  }

  function clearField(field) {
    field.removeAttribute("aria-invalid");
    var id = field.getAttribute("aria-describedby");
    if (!id) return;
    var note = document.getElementById(id);
    if (note && note.classList.contains("field-error")) note.remove();
    field.removeAttribute("aria-describedby");
  }

  function showField(field) {
    clearField(field);
    var note = document.createElement("p");
    note.className = "field-error";
    note.id = "tfa-err-" + Math.random().toString(36).slice(2, 8);
    note.textContent = messageFor(field);
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", note.id);
    if (field.parentNode) field.parentNode.appendChild(note);
  }

  tfaReady(function () {
    document.querySelectorAll('form[action*="api.web3forms.com"]').forEach(function (form) {
      form.noValidate = true;
      form.addEventListener("submit", function (event) {
        var bad = [];
        Array.prototype.forEach.call(form.querySelectorAll("input, textarea, select"), function (field) {
          if (field.type === "hidden" || field.name === "_honey") return;
          if (!field.willValidate) return;
          if (field.checkValidity()) clearField(field);
          else bad.push(field);
        });
        if (!bad.length) return;
        event.preventDefault();
        bad.forEach(showField);
        bad[0].focus();
      });
      form.addEventListener("input", function (event) {
        var field = event.target;
        if (!field || !field.checkValidity) return;
        if (field.checkValidity()) clearField(field);
      });
    });
  });
})();

(function () {
  function prefix() {
    var path = window.location.pathname || "";
    if (/\/(blog|vehicles|diesel|en|es)\//.test(path)) return "../";
    return "";
  }
  function needsExperience() {
    if (document.getElementById("tfa-home") || document.getElementById("tfa-sample")) return true;
    var crumbs = document.querySelector("main .crumbs, main .hero .crumbs");
    return Boolean(crumbs && /Services/i.test(crumbs.textContent || ""));
  }
  function loadExperience() {
    if (!needsExperience()) return;
    var root = prefix();
    if (!document.querySelector('link[data-tfa-progress-css]')) {
      var css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = root + "css/page-progress.css?v=12";
      css.setAttribute("data-tfa-progress-css", "1");
      document.head.appendChild(css);
    }
    if (document.querySelector('script[data-tfa-progress-js]')) return;
    var script = document.createElement("script");
    script.src = root + "js/page-progress.js?v=14";
    script.defer = true;
    script.setAttribute("data-tfa-progress-js", "1");
    document.body.appendChild(script);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", loadExperience);
  else loadExperience();
})();

/* Phase 3 interactive upgrades. Tiny vanilla JS, no libraries. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var es = document.documentElement.lang === "es";
  var SHOP = "3cb3215a-6490-4fc7-a79a-b58e09e67d48";

  function book() {
    if (typeof onShowBooking === "function") onShowBooking(SHOP);
    else location.href = "https://booking.tekmetric.com/?shop=" + SHOP;
  }

  var homeReviews = !!document.getElementById("reviews");
  var STAR_STAGGER_MS = homeReviews ? 50 : 240;
  var REVIEW_ROOT_MARGIN = homeReviews ? "250px 0px" : "0px";

  function fillStars(root) {
    var stars = Array.prototype.slice.call(root.querySelectorAll(".tfa-review-stars span"));
    var timers = [];
    stars.forEach(function (star, i) {
      if (reduce) {
        star.classList.add("is-on");
        return;
      }
      timers.push(window.setTimeout(function () { star.classList.add("is-on"); }, STAR_STAGGER_MS * (i + 1)));
    });
    return function () {
      timers.forEach(function (id) { window.clearTimeout(id); });
      timers = [];
      stars.forEach(function (star) { star.classList.remove("is-on"); });
    };
  }

  function armReviewTrust() {
    document.querySelectorAll("[data-review-trust]").forEach(function (block) {
      var num = block.querySelector("[data-review-count]");
      var end = parseInt(num && num.getAttribute("data-review-count"), 10) || 154;
      var playing = false;
      var resetStars = function () {};
      function reset() {
        resetStars();
        resetStars = function () {};
        playing = false;
        if (num) num.textContent = String(end);
        if (reduce) {
          block.querySelectorAll(".tfa-review-stars span").forEach(function (star) {
            star.classList.add("is-on");
          });
        }
      }
      function go() {
        if (playing) return;
        playing = true;
        if (num) num.textContent = String(end);
        resetStars = fillStars(block);
      }
      if (reduce) {
        reset();
        return;
      }
      if (num) num.textContent = String(end);
      if (!("IntersectionObserver" in window)) {
        go();
        return;
      }
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) go();
          else reset();
        });
      }, { rootMargin: REVIEW_ROOT_MARGIN, threshold: 0 });
      observer.observe(block);
    });
  }

  function whyFor(box) {
    return String(box.getAttribute("data-why") || "").replace(/\s+/g, " ").trim();
  }

  function armSigns() {
    document.querySelectorAll(".sign").forEach(function (box) {
      if (box.classList.contains("is-tap") || box.classList.contains("sign-plain")) return;
      var labelNode = box.querySelector("p");
      var label = labelNode ? (labelNode.textContent || "").replace(/\s+/g, " ").trim() : "";
      if (!label) return;
      var whyText = whyFor(box);
      if (!whyText) return;
      box.classList.add("is-tap");
      box.setAttribute("role", "button");
      box.setAttribute("tabindex", "0");
      box.setAttribute("aria-expanded", "false");
      var why = document.createElement("p");
      why.className = "sign-why";
      why.textContent = whyText;
      box.appendChild(why);
      var pinned = false;
      var hovering = false;
      var focused = false;
      function hoverCapable() {
        return window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      }
      function setOpen(open) {
        box.classList.toggle("is-open", open);
        box.setAttribute("aria-expanded", open ? "true" : "false");
      }
      function syncOpen() {
        setOpen(pinned || hovering || focused);
      }
      function closeOthers() {
        var row = box.parentNode;
        if (!row) return;
        Array.prototype.forEach.call(row.querySelectorAll(".sign.is-tap"), function (other) {
          if (other === box || other.classList.contains("is-pinned")) return;
          other.classList.remove("is-open");
          other.setAttribute("aria-expanded", "false");
          other.dispatchEvent(new CustomEvent("tfa-sign-close"));
        });
      }
      function toggle() {
        pinned = !pinned;
        box.classList.toggle("is-pinned", pinned);
        if (pinned) closeOthers();
        syncOpen();
      }
      box.addEventListener("tfa-sign-close", function () {
        pinned = false;
        hovering = false;
        focused = false;
      });
      box.addEventListener("click", toggle);
      box.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      });
      box.addEventListener("pointerenter", function (event) {
        if (!hoverCapable() || event.pointerType === "touch") return;
        hovering = true;
        closeOthers();
        syncOpen();
      });
      box.addEventListener("pointerleave", function (event) {
        if (!hoverCapable() || event.pointerType === "touch") return;
        hovering = false;
        syncOpen();
      });
      box.addEventListener("focus", function () {
        focused = !!(box.matches && box.matches(":focus-visible"));
        syncOpen();
      });
      box.addEventListener("blur", function () {
        focused = false;
        syncOpen();
      });
    });
  }

  function armServiceIcons() {
    if (!/\/services\.html$/.test(location.pathname) && location.pathname !== "/services.html") return;
    document.querySelectorAll(".hub-card").forEach(function (card) {
      if (card.querySelector(".tfa-tile-ico")) return;
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "tfa-tile-ico");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = '<path d="M14.7 6.3a4.5 4.5 0 0 0-6.4 6.1L3 17.7 6.3 21l5.3-5.3a4.5 4.5 0 0 0 6.1-6.4L15 12l-3-3 2.7-2.7z"/>';
      card.insertBefore(svg, card.firstChild);
    });
  }

  function expandCard(card, bodyNodes) {
    if (card.classList.contains("is-expand")) return;
    card.classList.add("is-expand");
    card.setAttribute("aria-expanded", "false");
    var toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "tfa-expand-toggle";
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.textContent = "Tap for details";
    card.insertBefore(toggleBtn, card.firstChild);
    var body = document.createElement("div");
    body.className = "tfa-expand-body";
    bodyNodes.forEach(function (node) { if (node) body.appendChild(node); });
    if (!body.querySelector(".btn-book")) {
      var wrap = document.createElement("div");
      wrap.className = "btns";
      var btn = document.createElement("button");
      btn.className = "btn btn-book";
      btn.type = "button";
      btn.textContent = es ? "Agendar servicio" : "Schedule Service";
      btn.addEventListener("click", function (event) {
        event.stopPropagation();
        book();
      });
      wrap.appendChild(btn);
      body.appendChild(wrap);
    }
    card.appendChild(body);
    var pinned = false;
    var hovering = false;
    var focused = false;
    function hoverCapable() {
      return window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    }
    function setOpen(open) {
      card.classList.toggle("is-open", open);
      card.setAttribute("aria-expanded", open ? "true" : "false");
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
      toggleBtn.textContent = open ? "Hide details" : (hoverCapable() ? "Hover for details" : "Tap for details");
    }
    function syncOpen() {
      if (hoverCapable()) setOpen(pinned || hovering || focused);
      else setOpen(pinned);
    }
    function toggle(event) {
      if (event && event.target && event.target.closest && event.target.closest("a, button") && !event.target.closest(".tfa-expand-toggle")) return;
      pinned = !pinned;
      card.classList.toggle("is-pinned", pinned);
      syncOpen();
    }
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", function (event) {
      if (event.target && event.target.closest && event.target.closest("a, button")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle(event);
      }
    });
    card.addEventListener("pointerenter", function (event) {
      if (!hoverCapable() || event.pointerType === "touch") return;
      hovering = true;
      syncOpen();
    });
    card.addEventListener("pointerleave", function (event) {
      if (!hoverCapable() || event.pointerType === "touch") return;
      hovering = false;
      syncOpen();
    });
    card.addEventListener("focusin", function () {
      if (!hoverCapable()) return;
      var active = document.activeElement;
      focused = !!(
        (card.matches && card.matches(":focus-visible")) ||
        (active && active !== card && card.contains(active) && active.matches && active.matches(":focus-visible"))
      );
      syncOpen();
    });
    card.addEventListener("focusout", function (event) {
      if (card.contains(event.relatedTarget)) return;
      focused = false;
      syncOpen();
    });
  }

  function armCoupons() {
    if (!/\/coupons\.html$/.test(location.pathname)) return;
    document.querySelectorAll("article.card").forEach(function (card) {
      var movers = [];
      Array.prototype.slice.call(card.children).forEach(function (child, index) {
        if (index === 0) return;
        if (child.tagName === "H2") return;
        movers.push(child);
      });
      expandCard(card, movers);
    });
  }

  function expandPartner(card, bodyNodes) {
    if (card.classList.contains("is-expand")) return;
    card.classList.add("is-expand");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-expanded", "false");
    var body = document.createElement("div");
    body.className = "tfa-expand-body";
    bodyNodes.forEach(function (node) { if (node) body.appendChild(node); });
    if (!body.querySelector(".btn-book")) {
      var wrap = document.createElement("div");
      wrap.className = "btns";
      var btn = document.createElement("button");
      btn.className = "btn btn-book";
      btn.type = "button";
      btn.textContent = es ? "Agendar servicio" : "Schedule Service";
      btn.addEventListener("click", function (event) {
        event.stopPropagation();
        book();
      });
      wrap.appendChild(btn);
      body.appendChild(wrap);
    }
    card.appendChild(body);
    var pinned = false;
    var hovering = false;
    var focused = false;
    function hoverCapable() {
      return window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    }
    function setOpen(open) {
      card.classList.toggle("is-open", open);
      card.setAttribute("aria-expanded", open ? "true" : "false");
    }
    function syncOpen() {
      if (hoverCapable()) setOpen(pinned || hovering || focused);
      else setOpen(pinned);
    }
    function toggle(event) {
      if (event && event.target && event.target.closest && event.target.closest("a, button")) return;
      pinned = !pinned;
      card.classList.toggle("is-pinned", pinned);
      syncOpen();
    }
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", function (event) {
      if (event.target && event.target.closest && event.target.closest("a, button")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle(event);
      }
    });
    card.addEventListener("pointerenter", function (event) {
      if (!hoverCapable() || event.pointerType === "touch") return;
      hovering = true;
      syncOpen();
    });
    card.addEventListener("pointerleave", function (event) {
      if (!hoverCapable() || event.pointerType === "touch") return;
      hovering = false;
      syncOpen();
    });
    card.addEventListener("focusin", function () {
      if (!hoverCapable()) return;
      var active = document.activeElement;
      focused = !!(
        (card.matches && card.matches(":focus-visible")) ||
        (active && active !== card && card.contains(active) && active.matches && active.matches(":focus-visible"))
      );
      syncOpen();
    });
    card.addEventListener("focusout", function (event) {
      if (card.contains(event.relatedTarget)) return;
      focused = false;
      syncOpen();
    });
  }

  function armFinancing() {
    var cards = document.querySelectorAll("[data-financing] .partner");
    if (!cards.length) return;
    Array.prototype.forEach.call(cards, function (card) {
      var movers = Array.prototype.slice.call(card.querySelectorAll(".partner-line, .partner-fine, .partner-link"));
      expandPartner(card, movers);
    });
  }

  function armVehicles() {
    var bar = document.querySelector("[data-veh-filter]");
    if (!bar) return;
    var pills = Array.prototype.slice.call(bar.querySelectorAll("[data-group]"));
    var search = document.getElementById("tfa-make-search");
    var sections = {
      domestic: document.getElementById("domestic"),
      asian: document.getElementById("asian"),
      european: document.getElementById("european"),
      diesel: document.getElementById("diesel")
    };
    var group = "all";
    function apply() {
      var q = ((search && search.value) || "").trim().toLowerCase();
      Object.keys(sections).forEach(function (key) {
        var section = sections[key];
        if (!section) return;
        var cards = Array.prototype.slice.call(section.querySelectorAll(".hub-card"));
        var shown = 0;
        cards.forEach(function (card) {
          var name = ((card.querySelector("h3") || card).textContent || "").toLowerCase();
          var groupOk = group === "all" || group === key;
          var textOk = !q || name.indexOf(q) !== -1;
          var on = groupOk && textOk;
          card.classList.toggle("is-filtered-out", !on);
          if (on) shown += 1;
        });
        section.classList.toggle("is-filtered-empty", shown === 0);
      });
    }
    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        group = pill.getAttribute("data-group") || "all";
        pills.forEach(function (other) { other.classList.toggle("is-on", other === pill); });
        apply();
      });
    });
    if (search) search.addEventListener("input", apply);
  }

  function armBay() {
    var bay = document.querySelector(".tfa-bay");
    if (!bay) return;
    var door = bay.querySelector(".tfa-bay-door");
    function settle() {
      bay.classList.add("is-settled");
      if (!bay.classList.contains("is-open")) bay.setAttribute("aria-expanded", "false");
    }
    if (reduce) settle();
    else {
      bay.setAttribute("aria-expanded", "true");
      if (door) door.addEventListener("animationend", settle);
      else settle();
    }
    bay.addEventListener("click", function () {
      settle();
      var open = bay.classList.toggle("is-open");
      bay.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function syncNavH() {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    var h = Math.round(nav.getBoundingClientRect().height);
    if (h > 0 && document.documentElement.style.getPropertyValue("--nav-h") !== h + "px") {
      document.documentElement.style.setProperty("--nav-h", h + "px");
    }
  }

  var fittingHours = false;
  function fitHoursBadge() {
    var badge = document.querySelector(".nav .sat-cel");
    var svg = badge && badge.querySelector("svg");
    var text = badge && badge.querySelector(".sat-cel-txt");
    if (fittingHours || !badge || !svg || !text || getComputedStyle(svg).display === "none") return;
    fittingHours = true;
    try {
      fitHoursBadgeNow(badge, svg, text);
    } finally {
      fittingHours = false;
    }
  }

  function fitHoursBadgeNow(badge, svg, text) {
    text.style.transform = "";
    text.style.transformOrigin = "center center";
    var tiny = window.innerWidth < 360;
    var modes = tiny ? ["combo", "split", "full"] : ["full", "split", "combo"];
    function interior() {
      var ctm = svg.getScreenCTM();
      if (!ctm) return null;
      function point(x, y) {
        var p = svg.createSVGPoint();
        p.x = x;
        p.y = y;
        return p.matrixTransform(ctm);
      }
      var left = point(26.5, 42);
      var right = point(107.5, 42);
      var top = point(64, 25.2);
      var bottom = point(64, 70.6);
      return {
        left: left.x + 1.5,
        right: right.x - 1.5,
        top: top.y + 1.5,
        bottom: bottom.y - 1.5
      };
    }
    function fits() {
      var box = interior();
      if (!box) return false;
      var lines = text.querySelectorAll("span");
      var visible = 0;
      var sawHours = false;
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (getComputedStyle(line).display === "none" || !(line.textContent || "").trim()) continue;
        visible += 1;
        if (/9-5/.test(line.textContent || "")) sawHours = true;
        if (line.scrollWidth > line.clientWidth + 1 && !text.style.transform) return false;
        if (text.scrollHeight > text.clientHeight + 1 && !text.style.transform) return false;
        var range = document.createRange();
        range.selectNodeContents(line);
        var glyph = range.getBoundingClientRect();
        if (glyph.width < 1 || glyph.height < 1) continue;
        if (glyph.left < box.left - 0.75 || glyph.right > box.right + 0.75 || glyph.top < box.top - 0.75 || glyph.bottom > box.bottom + 0.75) return false;
        var clip = text;
        while (clip) {
          var clipStyle = getComputedStyle(clip);
          var clips = /(hidden|clip|scroll|auto)/.test(clipStyle.overflow + clipStyle.overflowX + clipStyle.overflowY);
          if (clips) {
            var cr = clip.getBoundingClientRect();
            if (glyph.left < cr.left - 0.5 || glyph.right > cr.right + 0.5 || glyph.top < cr.top - 0.5 || glyph.bottom > cr.bottom + 0.5) return false;
          }
          if (clip === badge) break;
          clip = clip.parentElement;
        }
      }
      var combo = text.querySelector(".sat-cel-combo");
      if (combo && getComputedStyle(combo).display !== "none") {
        var comboRange = document.createRange();
        comboRange.selectNodeContents(combo);
          if (comboRange.getBoundingClientRect().width > badge.getBoundingClientRect().width * 0.52) return false;
      }
      return visible > 0 && sawHours;
    }
    function applyMode(mode) {
      if (mode === "full") badge.removeAttribute("data-hours-fit");
      else badge.setAttribute("data-hours-fit", mode);
    }
    function headerFits() {
      var actions = document.querySelector(".nav-actions");
      var book = document.querySelector(".nav-actions .btn");
      if (!actions || !book) return true;
      var hoursBox = badge.getBoundingClientRect();
      var actionsBox = actions.getBoundingClientRect();
      var bookBox = book.getBoundingClientRect();
      var call = document.querySelector(".nav-actions .nav-call");
      var search = document.querySelector(".tfa-search-btn");
      var stacked = document.documentElement.classList.contains("tfa-nav-actions-stack");
      if (bookBox.right > window.innerWidth + 1) return false;
      if (call && call.getBoundingClientRect().right > window.innerWidth + 1) return false;
      if (search && search.getBoundingClientRect().width > 8 && search.getBoundingClientRect().right > window.innerWidth + 1) return false;
      if (book.scrollWidth > book.clientWidth + 1 || (call && call.scrollWidth > call.clientWidth + 1)) return false;
      if (!stacked && hoursBox.right > actionsBox.left + 0.5) return false;
      return true;
    }
    function tryModes() {
      for (var m = 0; m < modes.length; m++) {
        applyMode(modes[m]);
        if (fits() && headerFits()) return true;
      }
      return false;
    }
    if (tryModes()) return;
    applyMode("combo");
    var scale = 1;
    while (scale > 0.42) {
      scale = Math.round((scale - 0.04) * 100) / 100;
      text.style.transform = "scale(" + scale + ")";
      if (fits()) return;
    }
  }

  function armHoursFit() {
    var badge = document.querySelector(".nav .sat-cel");
    if (!badge) return;
    var queued = false;
    function schedule() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        fitHoursBadge();
      });
    }
    window.TFAFitHours = fitHoursBadge;
    fitHoursBadge();
    window.addEventListener("resize", schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    if ("ResizeObserver" in window) {
      var observer = new ResizeObserver(schedule);
      observer.observe(badge);
      var text = badge.querySelector(".sat-cel-txt");
      if (text) observer.observe(text);
    }
  }

  function start() {
    syncNavH();
    armHoursFit();
    window.addEventListener("resize", syncNavH);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncNavH);
    }
    var nav = document.querySelector(".nav");
    if (nav && "ResizeObserver" in window) {
      var navHQueued = false;
      new ResizeObserver(function () {
        if (navHQueued) return;
        navHQueued = true;
        requestAnimationFrame(function () {
          navHQueued = false;
          syncNavH();
        });
      }).observe(nav);
    }
    armReviewTrust();
    armSigns();
    armServiceIcons();
    armCoupons();
    armFinancing();
    armVehicles();
    armBay();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
