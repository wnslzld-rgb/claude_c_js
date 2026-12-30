// CSS 선택자로만 DOM 요소를 선택합니다.
const scrollSpace = document.querySelector(".scroll-space");
const stage = document.querySelector(".stage");
const video = document.querySelector(".scene-video");

// 영상은 1.2배 확대 상태에서 시작해 첫 화면 높이만큼 스크롤하는 동안 1.0배로 줄어듭니다.
const ZOOM_START = 1.2;
const ZOOM_END = 1;

// 스크롤 영역이 모두 끝나면 영상 화면이 천천히 사라지며 사이트로 전환됩니다.
const getScrollProgress = () => {
    const maxScroll = scrollSpace.offsetHeight - window.innerHeight;

    if (maxScroll <= 0) {
        return 1;
    }

    return Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
};

const getZoomProgress = () => {
    return Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);
};

const updateByScroll = () => {
    const zoom = ZOOM_START + (ZOOM_END - ZOOM_START) * getZoomProgress();
    stage.style.setProperty("--zoom", zoom.toFixed(4));

    // 스크롤이 끝까지 내려가면 is-done 클래스를 붙여 천천히 전환합니다.
    stage.classList.toggle("is-done", getScrollProgress() >= 1);
};

// 영상은 muted 상태로 자동 재생합니다.
video.play().catch(() => {});

window.addEventListener("scroll", updateByScroll, { passive: true });
window.addEventListener("resize", updateByScroll);

updateByScroll();
