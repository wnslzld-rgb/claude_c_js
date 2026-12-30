// CSS 선택자로만 DOM 요소를 선택합니다.
const IMG = "assets/s7_mobile02/";

// 묶음 안에서 하나만 눌린 상태로 만듭니다. 모양은 css의 [aria-pressed]가 바꿉니다.
const pressOnly = (buttons, target) => {
    buttons.forEach((button) => button.setAttribute("aria-pressed", button === target));
};

/* ===== 화면 전환: 주소의 #home, #shop, #login에 맞는 화면만 보여 줍니다 ===== */
const screens = document.querySelectorAll(".screen");
const menu = document.querySelector(".menu");
const menuButton = document.querySelector(".menu-button");
const searchInput = document.querySelector(".search-input");

const titles = {
    home: "성탄상회",
    shop: "크리스마스용품 | 성탄상회",
    login: "로그인 | 성탄상회",
};

const setMenu = (isOpen) => {
    menu.hidden = !isOpen;
    menuButton.setAttribute("aria-expanded", isOpen);
};

const showScreen = () => {
    const hash = location.hash.slice(1);
    const name = Object.hasOwn(titles, hash) ? hash : "home";

    screens.forEach((screen) => {
        screen.hidden = screen.dataset.screenName !== name;
    });

    document.querySelector("body").dataset.screen = name;
    document.title = titles[name];
    setMenu(false);
    window.scrollTo(0, 0);
};

window.addEventListener("hashchange", showScreen);

menuButton.addEventListener("click", () => setMenu(menu.hidden));

// 지금 보고 있는 화면의 링크를 누르면 hashchange가 없으므로 직접 맨 위로 올립니다.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
        if (link.hash === (location.hash || "#home")) {
            showScreen();
        }
    });
});

// 판매 화면에서 검색 아이콘을 누르면 검색창으로 이동합니다.
document.querySelector(".search-link").addEventListener("click", () => {
    if (location.hash === "#shop") {
        searchInput.focus();
    }
});

/* ===== 1. 메인: 히어로 문구 ===== */
const heroes = [
    { kicker: "트리부터 선물 포장까지 한 곳에서", line1: "올해 트리는", line2: "같이 꾸며요", sub: "전나무 트리와 오너먼트를 모았어요." },
    { kicker: "전구만 바꿔도 달라지는 거실", line1: "불을 끄면", line2: "더 예쁜 밤", sub: "따뜻한 전구색 조명을 모았어요." },
    { kicker: "상자와 리본까지 준비했어요", line1: "트리 밑이", line2: "꽉 차는 날", sub: "포장까지 마친 선물을 보내세요." },
];
const heroTabs = document.querySelectorAll(".hero-tab");

heroTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
        const hero = heroes[index];

        pressOnly(heroTabs, tab);
        document.querySelector(".hero-kicker").textContent = hero.kicker;
        document.querySelector(".hero-line1").textContent = hero.line1;
        document.querySelector(".hero-line2").textContent = hero.line2;
        document.querySelector(".hero-sub").textContent = hero.sub;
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

/* ===== 2. 판매: 찜, 담기 ===== */
const cart = document.querySelector(".cart");

const updateCart = () => {
    const items = products.filter((product) => product.inCart);
    const sum = items.reduce((total, product) => total + product.price, 0);

    products.forEach((product) => {
        product.addButton.setAttribute("aria-pressed", Boolean(product.inCart));
        product.addButton.textContent = product.inCart ? "담았어요" : "담기";
    });

    cart.hidden = items.length === 0;
    document.querySelector(".cart-count").textContent = items.length;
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

document.querySelector(".empty-reset").addEventListener("click", () => {
    Object.assign(filters, { cat: "전체", eve: false, sale: false, wrap: false });
    searchInput.value = "";
    updateProducts();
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
