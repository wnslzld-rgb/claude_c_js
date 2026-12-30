// CSS 선택자로만 DOM 요소를 선택합니다.
gsap.registerPlugin(ScrollTrigger);

const heroVideo = document.querySelector(".hero-video");
const heroSecond = document.querySelector(".hero-copy-second");
const houses = document.querySelector(".houses");
const housesStage = document.querySelector(".houses-stage");
const housesTrack = document.querySelector(".houses-track");
const houseItems = gsap.utils.toArray(".house");
const products = gsap.utils.toArray(".product");

/* ===== 영상: film.progress(0~1)를 재생 위치로 옮깁니다 ===== */
const film = { progress: 0 };

const seekFilm = () => {
    if (!heroVideo.duration || heroVideo.seeking) {
        return;
    }

    const time = film.progress * (heroVideo.duration - 0.05);

    if (Math.abs(heroVideo.currentTime - time) > 0.01) {
        heroVideo.currentTime = time;
    }
};

// 이전 이동이 끝나면 그사이 바뀐 위치로 한 번 더 맞춥니다.
heroVideo.addEventListener("seeked", seekFilm);
heroVideo.addEventListener("loadedmetadata", seekFilm);

/* ===== 가로 이동 거리 ===== */
// 집의 가운데가 화면 가운데에 오려면 트랙을 얼마나 밀어야 하는지 계산합니다.
const getHouseShift = (house) => {
    const center = house.offsetLeft + house.offsetWidth / 2;
    return Math.max(center - housesStage.clientWidth / 2, 0);
};

// 마지막 집이 가운데에 오면 가로 이동이 끝납니다.
const getDistance = () => getHouseShift(houseItems[houseItems.length - 1]);

const mm = gsap.matchMedia();

mm.add("(prefers-reduced-motion: no-preference)", () => {
    // 화면을 고정하는 구간이 아래 위치를 밀어내므로, 트리거는 페이지 순서대로 만듭니다.

    /* ----- 1. 히어로: 영상과 문구를 한 타임라인으로 스크럽 ----- */
    gsap.set(heroSecond, { visibility: "visible" });
    gsap.set(".hero-copy-second > *", { y: 50, opacity: 0 });

    gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom bottom", scrub: 0.5 },
    })
        .to(film, { progress: 1, duration: 0.95, onUpdate: seekFilm }, 0)
        .to(".hero-copy-first > *", { y: -50, opacity: 0, duration: 0.12, stagger: 0.03 }, 0.18)
        .to(".hero-copy-second > *", { y: 0, opacity: 1, duration: 0.12, stagger: 0.04 }, 0.5)
        .set({}, {}, 1);

    /* ----- 2. 집 고르기: 고정 + 가로 이동 + 스냅 ----- */
    houses.classList.add("is-scrub");
    housesStage.scrollLeft = 0;

    const walk = gsap.to(housesTrack, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
            trigger: houses,
            pin: housesStage,
            start: "top top",
            end: () => `+=${getDistance() * 1.2}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
            // 멈추면 제목 또는 가장 가까운 집이 가운데에 오도록 맞춥니다.
            snap: {
                snapTo: (value) => gsap.utils.snap([0, ...houseItems.map((house) => getHouseShift(house) / getDistance())], value),
                duration: { min: 0.2, max: 0.6 },
                delay: 0.12,
                directional: false,
                inertia: false,
                ease: "power1.inOut",
            },
        },
    });

    // 가로 이동(walk)을 기준으로, 각 집이 가운데로 다가오는 동안 불이 켜집니다.
    houseItems.forEach((house) => {
        gsap.fromTo(house, { "--lit": 0 }, {
            "--lit": 1,
            ease: "power2.in",
            scrollTrigger: {
                trigger: house,
                containerAnimation: walk,
                start: "center 66%",
                end: "center 52%",
                scrub: true,
            },
        });
    });

    // 달과 언덕은 집보다 천천히 움직여 거리감을 만듭니다.
    gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
            trigger: houses,
            start: "top top",
            end: () => `+=${getDistance() * 1.2}`,
            scrub: 0.6,
        },
    })
        .to(".houses-moon", { xPercent: -120 }, 0)
        .to(".houses-hills", { xPercent: -30 }, 0);

    // 키보드로 화면 밖의 집에 이동하면 그 집이 보이는 위치로 스크롤합니다.
    const showFocusedHouse = (event) => {
        const house = event.target.closest(".house");

        housesStage.scrollLeft = 0;

        if (house && event.target.matches(":focus-visible")) {
            const { start, end } = walk.scrollTrigger;
            window.scrollTo({ top: start + (end - start) * (getHouseShift(house) / getDistance()) });
        }
    };

    housesTrack.addEventListener("focusin", showFocusedHouse);

    /* ----- 3. 추천 선물: 같은 줄에 들어온 카드를 묶어서 등장 ----- */
    gsap.from(".section-head > *", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".section-head", start: "top 82%" },
    });

    // 링크로 이동할 위치가 어긋나지 않도록 카드 안쪽만 움직입니다.
    gsap.set(".product-card", { y: 70, opacity: 0 });

    ScrollTrigger.batch(products, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => gsap.to(batch.map((product) => product.querySelector(".product-card")), { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.12 }),
    });

    /* ----- 4. 편집 노트: 고정된 벤토 갤러리를 확대해 가운데 사진으로 화면을 채움 ----- */
    gsap.set(".bento-shade, .bento-copy > *", { opacity: 0 });

    gsap.timeline({
        scrollTrigger: {
            trigger: ".bento-stage",
            start: "top top",
            end: "+=180%",
            pin: true,
            scrub: 0.4,
        },
    })
        .fromTo(".bento-gallery", { "--zoom": 0 }, { "--zoom": 1, duration: 1, ease: "power1.inOut" }, 0)
        .to(".bento-shade", { opacity: 1, duration: 0.3, ease: "none" }, 0.8)
        .fromTo(".bento-copy > *", { y: 50 }, { y: 0, opacity: 1, duration: 0.25, stagger: 0.08, ease: "power2.out" }, 0.9)
        // 다 커진 뒤 문구를 읽을 시간을 남깁니다.
        .set({}, {}, 1.5);

    gsap.from(".story-item", {
        opacity: 0.2,
        y: 40,
        ease: "none",
        stagger: 0.4,
        scrollTrigger: { trigger: ".story-list", start: "top 85%", end: "clamp(top 45%)", scrub: 0.5 },
    });

    return () => {
        houses.classList.remove("is-scrub");
        housesTrack.removeEventListener("focusin", showFocusedHouse);
    };
});

// 움직임을 줄인 환경에서는 불이 모두 켜진 마지막 장면만 보여 줍니다.
mm.add("(prefers-reduced-motion: reduce)", () => {
    film.progress = 1;
    seekFilm();
});

/* ===== 헤더: 밝은 구간부터 배경을 채웁니다 ===== */
ScrollTrigger.create({
    trigger: ".gifts",
    // 골목 아래쪽 24%는 밝은 눈밭이라, 눈밭이 헤더에 닿을 때 미리 채웁니다.
    start: () => `top ${72 + housesStage.offsetHeight * 0.24}px`,
    // 페이지 맨 끝에서도 꺼지지 않도록 끝 지점을 페이지보다 멀리 둡니다.
    end: 99999999,
    toggleClass: { targets: ".header", className: "is-solid" },
});

// 글꼴이 바뀌면 너비가 달라지므로 위치를 다시 계산합니다.
document.fonts.ready.then(() => ScrollTrigger.refresh());
