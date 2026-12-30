// ScrollTrigger 고급 예시
// CSS 선택자로만 DOM 요소를 선택합니다.
gsap.registerPlugin(ScrollTrigger);

const page = document.querySelector(".page");
const panels = document.querySelectorAll(".panel");
const track = document.querySelector(".hscroll-track");
const tiles = document.querySelectorAll(".tile");
const statValues = document.querySelectorAll(".stat-value");
const zones = document.querySelectorAll(".zone");
const readoutBar = document.querySelector(".readout-bar");
const readoutPercent = document.querySelector(".readout-percent");
const readoutDir = document.querySelector(".readout-dir");
const readoutVelocity = document.querySelector(".readout-velocity");
const readoutZone = document.querySelector(".readout-zone");

// 조건별로 만들고, 조건이 바뀌면 ScrollTrigger가 자동으로 정리합니다.
// motion: 움직임을 허용한 경우, desktop: 가로 스크롤은 넓은 화면에서만 사용합니다.
const mm = gsap.matchMedia();

mm.add({
    motion: "(prefers-reduced-motion: no-preference)",
    desktop: "(min-width: 769px) and (prefers-reduced-motion: no-preference)",
}, (context) => {
    const { motion, desktop } = context.conditions;

    /* ----- 1. 가로 스크롤: 고정 + 스크럽 + 스냅 ----- */
    if (desktop) {
        // end를 함수로 두면 창 크기가 바뀌어도 실제 이동 거리를 다시 계산합니다.
        const distance = () => track.scrollWidth - window.innerWidth;
        const lastIndex = panels.length - 1;

        gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
                trigger: ".hscroll",
                start: "top top",
                end: () => `+=${distance()}`,
                pin: true,
                scrub: 1,
                invalidateOnRefresh: true,
                // 멈출 때 가장 가까운 패널 위치로 자동으로 맞춥니다.
                snap: {
                    snapTo: 1 / lastIndex,
                    duration: { min: 0.2, max: 0.5 },
                    delay: 0.1,
                    ease: "power1.inOut",
                },
                onUpdate: (self) => {
                    // 진행률에서 현재 패널 번호를 구해 강조합니다.
                    const index = Math.round(self.progress * lastIndex);

                    panels.forEach((panel, i) => {
                        panel.classList.toggle("is-current", i === index);
                    });
                },
            },
        });
    }

    if (motion) {
        /* ----- 2. 배치 리빌: 여러 요소를 한 묶음으로 처리 ----- */
        gsap.set(tiles, { y: 60, opacity: 0 });

        ScrollTrigger.batch(tiles, {
            start: "top 85%",
            onEnter: (batch) => {
                gsap.to(batch, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.12, overwrite: true });
            },
            onLeaveBack: (batch) => {
                gsap.to(batch, { y: 60, opacity: 0, duration: 0.5, overwrite: true });
            },
        });

        /* ----- 3. 카운터: 한 번만 올라가고, 구간 안에서만 강조 ----- */
        statValues.forEach((el) => {
            const target = Number(el.dataset.count);
            const counter = { value: 0 };

            ScrollTrigger.create({
                trigger: el,
                start: "top 85%",
                once: true,
                onEnter: () => {
                    gsap.to(counter, {
                        value: target,
                        duration: 1.6,
                        ease: "power2.out",
                        onUpdate: () => {
                            el.textContent = Math.round(counter.value).toLocaleString("ko-KR");
                        },
                    });
                },
            });
        });

        // 통계 구간 동안 박스에 is-live 클래스를 붙였다 뗍니다.
        ScrollTrigger.create({
            trigger: ".stats",
            start: "top 60%",
            end: "bottom 40%",
            toggleClass: { targets: ".stat-box", className: "is-live" },
        });

        /* ----- 4. 구간별 테마 전환 + 패럴랙스 ----- */
        zones.forEach((zone) => {
            const theme = zone.dataset.theme;
            const name = zone.querySelector(".section-title").textContent;

            // 구간 중앙이 화면 중앙을 지날 때 테마를 바꿉니다.
            ScrollTrigger.create({
                trigger: zone,
                start: "top 50%",
                end: "bottom 50%",
                onToggle: (self) => {
                    if (self.isActive) {
                        page.dataset.theme = theme;
                        readoutZone.textContent = name;
                    }
                },
            });

            // 안쪽 도형은 구간 스크롤에 맞춰 위아래로 다르게 움직입니다.
            zone.querySelectorAll(".parallax-shape").forEach((shape, i) => {
                gsap.to(shape, {
                    y: (i % 2 === 0 ? -1 : 1) * 160,
                    ease: "none",
                    scrollTrigger: {
                        trigger: zone,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true,
                    },
                });
            });
        });
    }
});

/* ----- 5. 진행률 표시줄: 페이지 전체 스크롤 상태를 읽어 옴 ----- */
ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
        gsap.set(readoutBar, { scaleX: self.progress });
        readoutPercent.textContent = `${Math.round(self.progress * 100)}%`;
        readoutDir.textContent = self.direction === 1 ? "↓ 아래" : "↑ 위";
        readoutVelocity.textContent = `${Math.round(Math.abs(self.getVelocity()))}px/s`;
    },
});
