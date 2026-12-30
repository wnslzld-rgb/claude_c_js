// CSS 선택자로만 DOM 요소를 선택합니다.
const gnbItems = document.querySelectorAll(".gnb-item");
const aiChat = document.querySelector(".ai-chat");

// GNB 메뉴 클릭 시 활성 상태를 변경합니다.
gnbItems.forEach((item) => {
    item.addEventListener("click", (event) => {
        event.preventDefault();

        document.querySelector(".gnb-item.is-active").classList.remove("is-active");
        item.classList.add("is-active");
    });
});

// 검색 아이콘 버튼 클릭 시 알림창을 띄웁니다.
const searchBtn = document.querySelector(".search-btn");

searchBtn.addEventListener("click", () => {
    alert("검색 기능은 준비 중입니다.");
});

// 팝업 요소 (CSS 선택자로 선택)
const popup = document.querySelector(".popup");
const popupDim = document.querySelector(".popup-dim");
const popupClose = document.querySelector(".popup-close");
const popupStart = document.querySelector(".popup-start");

const openPopup = () => {
    popup.classList.add("is-open");
};

const closePopup = () => {
    popup.classList.remove("is-open");
};

// AI 챗봇 버튼 클릭 시 팝업을 띄웁니다.
aiChat.addEventListener("click", openPopup);

// 오른쪽 하단 TOP 버튼 클릭 시 페이지 맨 위로 이동합니다.
const topBtn = document.querySelector(".top-btn");

topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

popupClose.addEventListener("click", closePopup);
popupDim.addEventListener("click", closePopup);

popupStart.addEventListener("click", () => {
    console.log("새로운 상담 시작하기 클릭");
});

// 요금제 리스트 더미데이터 (탭 순서대로)
const makeDummyPlans = (category, count) => {
    return Array.from({ length: count }, (_, i) => ({
        badges: [{ text: `${category} 더미`, className: "badge-event" }],
        sub: `${category} 더미 상품 ${i + 1}`,
        name: `${(i + 1) * 5}GB+1Mbps`,
        extra: "",
        meta: "LTE · 기본제공 · 기본제공",
        priceLabel: "최종 혜택가(6개월) 월",
        priceOld: "",
        priceValue: `${(i + 1) * 1000}원`,
    }));
};

const planData = [
    [
        {
            badges: [{ text: "매월 5천원 쿠폰 + 이벤트 응모 꿀머니", className: "badge-coupon" }],
            sub: "우리WON 청년드림 71GB+",
            name: "11GB+일2GB+3Mbps",
            extra: "+20GB",
            meta: "LTE · 기본제공 · 기본제공",
            priceLabel: "최종 혜택가(6개월) 월",
            priceOld: "",
            priceValue: "0원",
        },
        {
            badges: [{ text: "매월 5천원 쿠폰 + 이벤트 응모 꿀머니", className: "badge-coupon" }],
            sub: "우리WON 청년드림 15GB+",
            name: "15GB+1Mbps",
            extra: "+10GB",
            meta: "LTE · 기본제공 · 기본제공",
            priceLabel: "최종 혜택가(6개월) 월",
            priceOld: "",
            priceValue: "0원",
        },
        {
            badges: [
                { text: "MZ전용", className: "badge-mz" },
                { text: "이벤트 응모 꿀머니 제공", className: "badge-event" },
            ],
            sub: "우리WON 청년드림 5GB+",
            name: "5GB+1Mbps",
            extra: "",
            meta: "LTE · 기본제공 · 기본제공",
            priceLabel: "최종 혜택가(6개월) 월",
            priceOld: "",
            priceValue: "0원",
        },
        {
            badges: [
                { text: "우리ONLY", className: "badge-only" },
                { text: "추천", className: "badge-recommend" },
            ],
            sub: "우리WON LTE 데이터쉐어링",
            name: "데이터 쉐어링",
            extra: "",
            meta: "LTE · 미제공 · 미제공",
            priceLabel: "월",
            priceOld: "0원",
            priceValue: "0원",
        },
        {
            badges: [
                { text: "멤버십 매월 5천원 쿠폰", className: "badge-member" },
                { text: "Npay 3만원", className: "badge-npay" },
            ],
            sub: "우리WON LTE 500MB/50분",
            name: "500MB",
            extra: "",
            meta: "LTE · 50분 · 50건",
            priceLabel: "월",
            priceOld: "2,100원",
            priceValue: "1,000원",
        },
    ],
    makeDummyPlans("데이터 쉐어링", 5),
    makeDummyPlans("통신의 VIP 클럽", 5),
    makeDummyPlans("데이터업! 멤버십업!", 5),
];

// 요금제 리스트를 현재 탭의 더미데이터로 그립니다.
const planList = document.querySelector(".plan-list");
const planTabs = document.querySelectorAll(".plan-tab");

const renderPlanList = (index) => {
    planList.innerHTML = planData[index]
        .map((plan) => `
            <li class="plan-item">
                <div class="plan-info">
                    <div class="plan-badges">
                        ${plan.badges.map((badge) => `<span class="plan-badge ${badge.className}">${badge.text}</span>`).join("")}
                    </div>
                    <p class="plan-sub">${plan.sub}</p>
                    <p class="plan-name">${plan.name}${plan.extra ? ` <span class="plan-extra">${plan.extra}</span>` : ""}</p>
                    <p class="plan-meta">${plan.meta}</p>
                </div>
                <div class="plan-price">
                    <span class="plan-price-label">${plan.priceLabel}</span>
                    ${plan.priceOld ? `<span class="plan-price-old">${plan.priceOld}</span>` : ""}
                    <strong class="plan-price-value">${plan.priceValue}</strong>
                </div>
            </li>
        `)
        .join("");
};

// 탭 클릭 시 활성 탭을 바꾸고 해당 더미데이터로 리스트를 갱신합니다.
planTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
        document.querySelector(".plan-tab.is-active").classList.remove("is-active");
        tab.classList.add("is-active");
        renderPlanList(index);
    });
});

renderPlanList(0);

// 배너 Swiper: 자동 재생, 분수형 페이지네이션, 좌우 버튼, 무한 루프
const bannerSwiper = new Swiper(".banner-swiper", {
    loop: true,
    spaceBetween: 20,
    autoplay: {
        delay: 3000,
        disableOnInteraction: false,
    },
    pagination: {
        el: ".banner-pagination",
        type: "fraction",
    },
    navigation: {
        nextEl: ".banner-next",
        prevEl: ".banner-prev",
    },
});

// 일시정지 버튼: 자동 재생을 멈추거나 다시 시작합니다.
const bannerPause = document.querySelector(".banner-pause");

bannerPause.addEventListener("click", () => {
    if (bannerSwiper.autoplay.running) {
        bannerSwiper.autoplay.stop();
    } else {
        bannerSwiper.autoplay.start();
    }
    bannerPause.classList.toggle("is-paused", !bannerSwiper.autoplay.running);
});

// 고객 후기 Swiper: 좌우 버튼(navigation)과 페이지네이션(pagination)을 적용합니다.
const reviewSwiper = new Swiper(".review-swiper", {
    navigation: {
        nextEl: ".review-next",
        prevEl: ".review-prev",
    },
    pagination: {
        el: ".review-pagination",
        clickable: true,
    },
});