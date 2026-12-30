// CSS 선택자로만 DOM 요소를 선택합니다.
const IMG = "assets/s7_mobile02/";

// 묶음 안에서 하나만 눌린 상태로 만듭니다. 모양은 css의 [aria-pressed]가 바꿉니다.
const pressOnly = (buttons, target) => {
    buttons.forEach((button) => button.setAttribute("aria-pressed", button === target));
};

/* ===== 화면 전환: 주소의 #home, #shop, #login에 맞는 화면만 보여 줍니다 ===== */
const screens = document.querySelectorAll(".screen");
const sheets = document.querySelectorAll(".sheet");
const searchInput = document.querySelector(".search-input");

const titles = {
    home: "성탄상회",
    shop: "크리스마스용품 | 성탄상회",
    login: "로그인 | 성탄상회",
};

const showScreen = () => {
    const hash = location.hash.slice(1);
    const name = Object.hasOwn(titles, hash) ? hash : "home";

    screens.forEach((screen) => {
        screen.hidden = screen.dataset.screenName !== name;
    });

    document.querySelector("body").dataset.screen = name;
    document.title = titles[name];
    sheets.forEach((sheet) => sheet.close());
    window.scrollTo(0, 0);

    // 숨겼다가 다시 보이는 배너는 위치가 바뀔 수 있어 표시를 다시 맞춥니다.
    updateHero();
};

window.addEventListener("hashchange", showScreen);

// 지금 보고 있는 화면의 링크를 누르면 hashchange가 없으므로 직접 맨 위로 올립니다.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
        if (link.hash === (location.hash || "#home")) {
            showScreen();
        }
    });
});

/* ===== 아래에서 올라오는 창 열고 닫기 ===== */
document.querySelectorAll(".sheet-open").forEach((button) => {
    button.addEventListener("click", () => document.querySelector(button.dataset.target).showModal());
});

sheets.forEach((sheet) => {
    sheet.querySelector(".sheet-close").addEventListener("click", () => sheet.close());

    // 창 바깥의 어두운 부분을 누르면 닫습니다.
    sheet.addEventListener("click", (event) => {
        const box = sheet.getBoundingClientRect();
        const isOutside = event.clientY < box.top || event.clientX < box.left || event.clientX > box.right;

        if (event.target === sheet && isOutside) {
            sheet.close();
        }
    });
});

/* ===== 안내 메시지 ===== */
const toast = document.querySelector(".toast");
let toastTimer = 0;

const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2000);
};

/* ===== 옆으로 넘기기 공통 ===== */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// 보이는 칸마다 시작되는 가로 위치를 구합니다.
const getLefts = (track) => {
    const items = [...track.children].filter((item) => !item.hidden);

    return items.map((item) => item.offsetLeft - items[0].offsetLeft);
};

// left(px)와 가장 가까운 칸의 번호를 구합니다.
const getNearest = (track, left) => {
    const gaps = getLefts(track).map((itemLeft) => Math.abs(itemLeft - left));

    return gaps.indexOf(Math.min(...gaps));
};

const goTo = (track, index) => {
    track.scrollTo({
        left: getLefts(track)[index],
        behavior: reduceMotion.matches ? "auto" : "smooth",
    });
};

// 터치는 브라우저가 알아서 넘겨 주므로, 마우스로 끌 때만 직접 움직입니다.
const enableDrag = (track) => {
    let isDown = false;
    let isMoved = false;
    let startX = 0;
    let startLeft = 0;
    let snapTimer = 0;

    track.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "mouse" || event.button !== 0) {
            return;
        }
        clearTimeout(snapTimer);
        isDown = true;
        isMoved = false;
        startX = event.clientX;
        startLeft = track.scrollLeft;
    });

    window.addEventListener("pointermove", (event) => {
        if (!isDown) {
            return;
        }
        const distance = event.clientX - startX;

        if (Math.abs(distance) > 5) {
            isMoved = true;
            track.classList.add("is-dragging");
        }
        if (isMoved) {
            track.scrollLeft = startLeft - distance;
        }
    });

    const endDrag = (event) => {
        if (!isDown) {
            return;
        }
        isDown = false;

        // 끌던 방향으로 조금 더 간 위치에서 가장 가까운 칸으로 이동합니다.
        if (isMoved) {
            goTo(track, getNearest(track, track.scrollLeft + (startX - event.clientX) * 0.4));
        }

        // 이동이 끝난 뒤 자석 효과를 다시 켭니다.
        snapTimer = setTimeout(() => track.classList.remove("is-dragging"), 600);

        // 바로 뒤따르는 click까지만 막습니다.
        setTimeout(() => {
            isMoved = false;
        }, 0);
    };

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    // 링크나 이미지를 끌 때 나타나는 브라우저 기본 동작을 막습니다.
    track.addEventListener("dragstart", (event) => event.preventDefault());

    // 끌기를 마쳤을 때 링크로 이동하지 않게 합니다.
    track.addEventListener("click", (event) => {
        if (isMoved) {
            event.preventDefault();
            event.stopPropagation();
        }
    }, true);
};

document.querySelectorAll(".hero-track, .pick-list, .set-list, .news-track").forEach(enableDrag);

/* ===== 1. 메인: 배너 자동 넘김, 다음, 정지, 주제 탭 ===== */
const HERO_DELAY = 4000;
const homeScreen = document.querySelector('[data-screen-name="home"]');
const heroTrack = document.querySelector(".hero-track");
const heroToggle = document.querySelector(".hero-toggle");
const heroTabs = document.querySelectorAll(".hero-tab");
let heroTimer = 0;
let isHeroPaused = reduceMotion.matches;
let isHeroHovered = false;

const showNextHero = () => {
    goTo(heroTrack, (getNearest(heroTrack, heroTrack.scrollLeft) + 1) % heroTrack.children.length);
};

// 다음 배너까지의 시간을 처음부터 다시 셉니다.
const restartHero = () => {
    clearTimeout(heroTimer);
    if (isHeroPaused || isHeroHovered || document.hidden || homeScreen.hidden) {
        return;
    }
    heroTimer = setTimeout(showNextHero, HERO_DELAY);
};

const updateHero = () => {
    const current = getNearest(heroTrack, heroTrack.scrollLeft);

    document.querySelector(".hero-current").textContent = current + 1;
    pressOnly(heroTabs, heroTabs[current]);
    restartHero();
};

const updateHeroToggle = () => {
    heroToggle.textContent = isHeroPaused ? "▶\uFE0E" : "❚❚";
    heroToggle.setAttribute("aria-label", isHeroPaused ? "배너 자동 넘김 시작" : "배너 자동 넘김 정지");
};

heroTrack.addEventListener("scroll", updateHero, { passive: true });
document.querySelector(".hero-next").addEventListener("click", showNextHero);

heroTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => goTo(heroTrack, index));
});

heroToggle.addEventListener("click", () => {
    isHeroPaused = !isHeroPaused;
    updateHeroToggle();
    restartHero();
});

// 마우스를 올려 읽는 동안에는 넘기지 않습니다. (터치는 제외)
heroTrack.addEventListener("pointerenter", (event) => {
    isHeroHovered = event.pointerType === "mouse";
    restartHero();
});

heroTrack.addEventListener("pointerleave", () => {
    isHeroHovered = false;
    restartHero();
});

document.addEventListener("visibilitychange", restartHero);
updateHeroToggle();

/* ===== 1. 메인: 주문 안내 넘기기와 점 버튼 ===== */
const newsTrack = document.querySelector(".news-track");
const dots = document.querySelectorAll(".dot");

newsTrack.addEventListener("scroll", () => {
    const current = getNearest(newsTrack, newsTrack.scrollLeft);

    dots.forEach((dot, index) => dot.setAttribute("aria-current", index === current));
}, { passive: true });

dots.forEach((dot, index) => {
    dot.addEventListener("click", () => goTo(newsTrack, index));
});

/* ===== 1. 메인: + 버튼으로 안내 모두 펼치기 ===== */
// 안내 하나를 펼치는 동작은 details 태그가 처리합니다.
const noticeMore = document.querySelector(".notice-more");
const notices = document.querySelectorAll(".notice");
const isAllNoticeOpen = () => [...notices].every((notice) => notice.open);

noticeMore.addEventListener("click", () => {
    const willOpen = !isAllNoticeOpen();

    notices.forEach((notice) => {
        notice.open = willOpen;
    });
});

notices.forEach((notice) => {
    notice.addEventListener("toggle", () => {
        const isAllOpen = isAllNoticeOpen();

        noticeMore.textContent = isAllOpen ? "−" : "+";
        noticeMore.setAttribute("aria-label", isAllOpen ? "안내 모두 접기" : "안내 모두 펼치기");
        noticeMore.setAttribute("aria-expanded", isAllOpen);
    });
});

/* ===== 쿠폰 받기 (서버 연결 전 임시 동작) ===== */
// 메인과 로그인 화면의 쿠폰은 같은 쿠폰이라 함께 바꿉니다.
const coupons = document.querySelectorAll(".coupon");
let isCouponReceived = false;

coupons.forEach((coupon) => {
    coupon.addEventListener("click", () => {
        if (isCouponReceived) {
            showToast("이미 받은 쿠폰이에요.");
            return;
        }
        isCouponReceived = true;
        coupons.forEach((item) => {
            item.classList.add("is-received");
            item.querySelector(".coupon-title").textContent = "3,000원 쿠폰 받기 완료";
            item.querySelector(".coupon-text").textContent = "첫 구매 때 쓸 수 있어요";
        });
        showToast("첫 구매 쿠폰을 받았어요.");
    });
});

/* ===== 1. 메인: 브랜드 스토리 탭 ===== */
const storyTabs = document.querySelectorAll(".story-tab");
const storyPanels = document.querySelectorAll(".story-panel");

storyTabs.forEach((tab, tabIndex) => {
    tab.addEventListener("click", () => {
        storyTabs.forEach((item, index) => {
            item.setAttribute("aria-selected", index === tabIndex);
            storyPanels[index].hidden = index !== tabIndex;
        });
    });
});

/* ===== 1. 메인: 추천 상품 분류 ===== */
const pickTabs = document.querySelectorAll(".pick-tab");
const picks = document.querySelectorAll(".pick");

pickTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        const { cat } = tab.dataset;

        pressOnly(pickTabs, tab);
        picks.forEach((pick) => {
            pick.hidden = cat !== "전체" && pick.dataset.cat !== cat;
        });
        document.querySelector(".pick-list").scrollLeft = 0;
    });
});

/* ===== 2. 판매: 상품 데이터 ===== */
// was: 할인 전 가격, eve: 이브 도착, wrap: 선물 포장 가능
const products = [
    { cat: "트리", name: "전나무 트리 120cm", price: 88000, was: 110000, eve: true, wrap: false, img: "tree.webp", inCart: true },
    { cat: "오너먼트", name: "오너먼트 5종 세트", price: 24000, was: 0, eve: true, wrap: true, img: "ornaments.webp", inCart: true },
    { cat: "리스", name: "레드베리 리스 40cm", price: 42000, was: 0, eve: false, wrap: true, img: "wreath.webp", liked: true },
    { cat: "조명", name: "웜 전구 5m", price: 18000, was: 20000, eve: true, wrap: false, img: "lights.webp" },
    { cat: "식탁", name: "오두막 스노우볼", price: 34000, was: 40000, eve: true, wrap: true, img: "snowglobe.webp" },
    { cat: "식탁", name: "촛대 3종과 양초", price: 36000, was: 45000, eve: false, wrap: true, img: "candles.webp" },
    { cat: "조명", name: "불 켜지는 겨울 마을", price: 48000, was: 0, eve: false, wrap: true, img: "village.webp" },
    { cat: "트리", name: "펠트 미니 트리 3종", price: 26000, was: 0, eve: true, wrap: false, img: "mini_trees.webp" },
    { cat: "선물 포장", name: "양말 선물 주머니", price: 14000, was: 0, eve: true, wrap: false, img: "stocking.webp" },
    { cat: "오너먼트", name: "별 토퍼 3종", price: 21000, was: 0, eve: true, wrap: false, img: "star.webp" },
    { cat: "리스", name: "전나무 가랜드 2m", price: 29000, was: 0, eve: true, wrap: false, img: "garland.webp" },
    { cat: "선물 포장", name: "리본 선물 상자 3종", price: 15000, was: 0, eve: true, wrap: false, img: "gift.webp" },
];
const FREE_SHIPPING = 50000;

const won = (price) => `${price.toLocaleString("ko-KR")}원`;
const removeSpaces = (text) => text.replace(/\s/g, "");

/* ===== 2. 판매: 상품 카드 만들기 ===== */
const productList = document.querySelector(".product-list");

const getProductHtml = (product, index) => {
    const isViolet = index % 4 === 1 || index % 4 === 2;
    const off = product.was ? `<span class="sale">${Math.round((1 - product.price / product.was) * 100)}%</span> ` : "";
    const was = product.was ? `<s class="product-was">${won(product.was)}</s>` : "";

    return `
        <article class="product">
            <div class="product-thumb ${isViolet ? "is-violet" : ""}">
                <img class="product-img" src="${IMG}${product.img}" alt="${product.name}">
                <button class="icon-button product-like" type="button" aria-pressed="${Boolean(product.liked)}" aria-label="${product.name} 찜하기">
                    <svg class="icon-heart" aria-hidden="true"><use href="#icon-heart"></use></svg>
                </button>
            </div>
            <div class="product-tags">
                ${product.eve ? '<span class="product-tag tag-eve">이브 도착</span>' : ""}
                ${product.wrap ? '<span class="product-tag tag-wrap">선물 포장</span>' : ""}
            </div>
            <h3 class="product-name">${product.name}</h3>
            <p class="product-price">${off}${won(product.price)}${was}</p>
            <button class="product-add" type="button"></button>
        </article>
    `;
};

productList.innerHTML = products.map(getProductHtml).join("");

/* ===== 장바구니 창: 상품별 수량 줄 만들기 ===== */
// 모든 상품의 줄을 미리 만들어 두고, 담은 상품만 보여 줍니다.
const cartList = document.querySelector(".cart-list");

cartList.innerHTML = products.map((product) => `
    <div class="cart-item" role="group" aria-label="${product.name}">
        <div class="cart-item-info"><span>${product.name}</span><span class="cart-item-price"></span></div>
        <div class="cart-qty">
            <button class="qty-button qty-minus" type="button" aria-label="수량 줄이기">−</button>
            <span class="qty-num"></span>
            <button class="qty-button qty-plus" type="button" aria-label="수량 늘리기">+</button>
            <button class="qty-remove" type="button">삭제</button>
        </div>
    </div>
`).join("");

/* ===== 2. 판매: 찜, 담기 ===== */
const cart = document.querySelector(".cart");

const updateCart = () => {
    const items = products.filter((product) => product.inCart);
    const count = items.reduce((total, product) => total + product.qty, 0);
    const sum = items.reduce((total, product) => total + product.price * product.qty, 0);
    const badge = document.querySelector(".cart-badge");

    products.forEach((product) => {
        product.addButton.setAttribute("aria-pressed", Boolean(product.inCart));
        product.addButton.textContent = product.inCart ? "담았어요" : "담기";
        product.cartItem.hidden = !product.inCart;
        product.cartItem.querySelector(".qty-num").textContent = product.qty;
        product.cartItem.querySelector(".qty-minus").disabled = product.qty <= 1;
        product.cartItem.querySelector(".cart-item-price").textContent = won(product.price * product.qty);
    });

    cart.hidden = items.length === 0;
    document.querySelector(".cart-count").textContent = count;
    badge.textContent = count;
    badge.hidden = count === 0;
    document.querySelector(".cart-button").setAttribute("aria-label", `장바구니, ${count}개`);
    document.querySelector(".cart-empty").hidden = count > 0;
    document.querySelector(".cart-total").hidden = count === 0;
    document.querySelector(".cart-total-sum").textContent = won(sum);
    document.querySelector(".cart-sum").textContent = won(sum);
    document.querySelector(".cart-shipping").textContent = sum >= FREE_SHIPPING ? "무료 배송" : `${won(FREE_SHIPPING - sum)} 더 담으면 무료 배송`;
};

document.querySelectorAll(".product").forEach((card, index) => {
    const product = products[index];
    const likeButton = card.querySelector(".product-like");

    product.card = card;
    product.addButton = card.querySelector(".product-add");

    likeButton.addEventListener("click", () => {
        product.liked = !product.liked;
        likeButton.setAttribute("aria-pressed", product.liked);
    });

    product.addButton.addEventListener("click", () => {
        product.inCart = !product.inCart;
        product.qty = 1;
        updateCart();
    });
});

cartList.querySelectorAll(".cart-item").forEach((item, index) => {
    const product = products[index];

    product.cartItem = item;
    product.qty = 1;

    const changeQty = (amount) => {
        product.qty += amount;
        updateCart();
    };

    item.querySelector(".qty-minus").addEventListener("click", () => changeQty(-1));
    item.querySelector(".qty-plus").addEventListener("click", () => changeQty(1));
    item.querySelector(".qty-remove").addEventListener("click", () => {
        product.inCart = false;
        product.qty = 1;
        updateCart();
    });
});

/* ===== 2. 판매: 검색, 분류, 필터, 정렬 ===== */
const shopTabs = document.querySelectorAll(".shop-tab");
const chips = document.querySelectorAll(".chip");
const sortSelect = document.querySelector(".products-sort");
const filters = { cat: "전체", eve: false, sale: false, wrap: false };

const isMatched = (product) => {
    const keyword = removeSpaces(searchInput.value);

    return (filters.cat === "전체" || product.cat === filters.cat)
        && (!filters.eve || product.eve)
        && (!filters.sale || product.was > 0)
        && (!filters.wrap || product.wrap)
        && removeSpaces(product.cat + product.name).includes(keyword);
};

const updateProducts = () => {
    let count = 0;

    products.forEach((product) => {
        const matched = isMatched(product);

        product.card.hidden = !matched;
        count += matched ? 1 : 0;
    });

    shopTabs.forEach((tab) => tab.setAttribute("aria-pressed", tab.dataset.cat === filters.cat));
    chips.forEach((chip) => chip.setAttribute("aria-pressed", filters[chip.dataset.filter]));
    document.querySelector(".products-cat").textContent = filters.cat;
    document.querySelector(".products-count").textContent = `${count}개`;
    document.querySelector(".empty").hidden = count > 0;
};

shopTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        filters.cat = tab.dataset.cat;
        updateProducts();
    });
});

chips.forEach((chip) => {
    chip.addEventListener("click", () => {
        filters[chip.dataset.filter] = !filters[chip.dataset.filter];
        updateProducts();
    });
});

searchInput.addEventListener("input", updateProducts);

// 조건을 모두 지우고 검색어만 새로 넣습니다.
const resetFilters = (keyword) => {
    Object.assign(filters, { cat: "전체", eve: false, sale: false, wrap: false });
    searchInput.value = keyword;
    updateProducts();
};

document.querySelector(".empty-reset").addEventListener("click", () => resetFilters(""));

/* ===== 검색 창: 상품 이름과 분류에서 찾기 ===== */
const sheetSearch = document.querySelector(".sheet-search");
const searchList = document.querySelector(".search-list");

sheetSearch.addEventListener("input", () => {
    const keyword = removeSpaces(sheetSearch.value);
    const found = keyword === "" ? [] : products.filter((product) => removeSpaces(product.cat + product.name).includes(keyword));

    searchList.innerHTML = found.map((product) => `
        <button class="search-result" type="button" data-name="${product.name}">${product.name}<span class="search-price">${won(product.price)}</span></button>
    `).join("");

    if (keyword === "") {
        document.querySelector(".search-message").textContent = "";
    } else {
        document.querySelector(".search-message").textContent = found.length > 0 ? `검색 결과 ${found.length}개` : "검색 결과가 없어요.";
    }
});

// 검색 결과를 누르면 판매 화면에서 그 상품만 보여 줍니다.
searchList.addEventListener("click", (event) => {
    const result = event.target.closest(".search-result");

    if (result) {
        resetFilters(result.dataset.name);
        location.hash = "#shop";
        showScreen();
    }
});

// 이미 있는 카드를 순서대로 다시 넣으면 새로 만들지 않고 자리만 바뀝니다.
sortSelect.addEventListener("change", () => {
    const sorted = [...products];

    if (sortSelect.value === "low") {
        sorted.sort((a, b) => a.price - b.price);
    } else if (sortSelect.value === "high") {
        sorted.sort((a, b) => b.price - a.price);
    }

    productList.append(...sorted.map((product) => product.card));
});

/* ===== 3. 로그인: 탭 ===== */
const loginTabs = document.querySelectorAll(".login-tab");
const loginPanels = document.querySelectorAll(".login-panel");

loginTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        pressOnly(loginTabs, tab);
        loginPanels.forEach((panel) => {
            panel.hidden = panel.dataset.panel !== tab.dataset.panel;
        });
    });
});

/* ===== 3. 로그인: 회원 로그인 폼 ===== */
const idInput = document.querySelector("#uid");
const passwordInput = document.querySelector("#upw");
const passwordToggle = document.querySelector(".password-toggle");
const formError = document.querySelector(".form-error");

passwordToggle.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";

    passwordInput.type = isHidden ? "text" : "password";
    passwordToggle.textContent = isHidden ? "숨기기" : "보기";
});

const showError = (message) => {
    formError.textContent = message;
    formError.hidden = message === "";
};

[idInput, passwordInput].forEach((input) => {
    input.addEventListener("input", () => showError(""));
});

document.querySelector(".member-form").addEventListener("submit", (event) => {
    event.preventDefault();

    if (!idInput.value) {
        showError("아이디를 입력하세요.");
    } else if (!passwordInput.value) {
        showError("비밀번호를 입력하세요.");
    } else {
        showError("초안이라 실제 로그인은 연결되어 있지 않아요.");
    }
});

/* ===== 3. 로그인: 비회원 주문 조회 폼 ===== */
document.querySelector(".guest-form").addEventListener("submit", (event) => {
    const status = document.querySelector(".form-status");

    event.preventDefault();
    status.textContent = "초안이라 실제 주문 조회는 연결되어 있지 않아요.";
    status.hidden = false;
});

/* ===== 처음 상태 ===== */
updateCart();
updateProducts();
showScreen();
