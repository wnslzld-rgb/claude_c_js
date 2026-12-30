// GSAP 예시 템플릿
// 아래 값(duration, ease, stagger, end)을 바꾸면 결과가 바로 달라집니다.
// CSS 선택자로만 DOM 요소를 선택합니다.
gsap.registerPlugin(ScrollTrigger);

const orbs = document.querySelectorAll(".orb");
const cards = document.querySelectorAll(".card");
const steps = document.querySelectorAll(".step");
const progressBar = document.querySelector(".progress-bar");
const pinCurrent = document.querySelector(".pin-current");
const pinTotal = document.querySelector(".pin-total");
const replayButtons = document.querySelectorAll(".btn[data-action='replay']");
const buttons = document.querySelectorAll(".btn");

let heroTimeline = null;

// 움직임을 허용한 사용자에게만 애니메이션을 만듭니다.
// 'prefers-reduced-motion'이 켜져 있으면 요소는 처음 상태(보이는 상태)로 남습니다.
const motionMedia = gsap.matchMedia();

motionMedia.add("(prefers-reduced-motion: no-preference)", () => {
    /* ----- 1. 히어로 등장 타임라인 ----- */
    heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });

    heroTimeline
        .from(".hero-eyebrow", { y: 20, opacity: 0, duration: 0.6 })
        .from(".hero-title", { y: 60, opacity: 0, duration: 1 }, "-=0.3")
        .from(".hero-text", { y: 30, opacity: 0, duration: 0.8 }, "-=0.6")
        .from(".hero-actions .btn", { y: 20, opacity: 0, duration: 0.6, stagger: 0.12 }, "-=0.5")
        .from(orbs, { scale: 0, opacity: 0, duration: 1.2, stagger: 0.15, ease: "elastic.out(1, 0.6)" }, 0.2);

    // 배경 원이 천천히 떠다니는 반복 애니메이션
    gsap.to(orbs, {
        y: "+=24",
        duration: 2.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        stagger: { each: 0.4, repeat: -1, yoyo: true },
    });

    // 히어로를 스크롤하면 배경 원이 느리게 밀려 올라갑니다(패럴랙스)
    gsap.to(".hero-orbs", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
        },
    });

    /* ----- 2. 카드: 화면에 들어오면 순서대로 등장 ----- */
    gsap.from(cards, {
        y: 60,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.15,
        scrollTrigger: {
            trigger: ".card-list",
            start: "top 80%",
            toggleActions: "play none none reverse",
        },
    });

    /* ----- 3. 고정 구간: 스크롤 진행률에 따라 값과 단계가 바뀜 ----- */
    pinTotal.textContent = steps.length;

    ScrollTrigger.create({
        trigger: ".pin",
        start: "top top",
        end: "+=1500",
        pin: true,
        scrub: 1,
        // 진행바를 0에서 1까지 키웁니다.
        animation: gsap.to(progressBar, { scaleX: 1, ease: "none" }),
        onUpdate: (self) => {
            const index = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));

            pinCurrent.textContent = index + 1;
            steps.forEach((step, i) => {
                step.classList.toggle("is-active", i <= index);
            });
        },
    });

    /* ----- 4. 버튼 호버 ----- */
    buttons.forEach((button) => {
        button.addEventListener("mouseenter", () => {
            gsap.to(button, { scale: 1.05, duration: 0.25, ease: "power2.out" });
        });
        button.addEventListener("mouseleave", () => {
            gsap.to(button, { scale: 1, duration: 0.25, ease: "power2.out" });
        });
    });
});

/* ----- 다시 재생 버튼 ----- */
replayButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (heroTimeline) {
            heroTimeline.restart();
        }
    });
});
