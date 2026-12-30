// CSS 선택자로만 DOM 요소를 선택합니다.
const scrollSpace = document.querySelector(".scroll-space");
const stage = document.querySelector(".stage");
const video = document.querySelector(".scene-video");
const finalFrame = document.querySelector(".scene-final");

// 영상이 1.2배 확대 상태에서 첫 화면 높이만큼 스크롤하는 동안 원래 크기(1.0배)로 줄어듭니다.
const ZOOM_START = 1.2;
const ZOOM_END = 1;

// 전체 스크롤의 85% 이후에 마지막 프레임이 나타납니다.
const FINAL_START = 0.85;

// 스크롤 위치(0~1)를 구합니다. 전체 스크롤 범위 기준입니다.
const getScrollProgress = () => {
    const maxScroll = scrollSpace.offsetHeight - window.innerHeight;

    if (maxScroll <= 0) {
        return 0;
    }

    return Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
};

// 첫 화면 높이 구간 동안의 진행률(0~1)을 구합니다.
const getZoomProgress = () => {
    return Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);
};

const updateByScroll = () => {
    const zoomProgress = getZoomProgress();
    const zoom = ZOOM_START + (ZOOM_END - ZOOM_START) * zoomProgress;
    stage.style.setProperty("--zoom", zoom.toFixed(4));

    const progress = getScrollProgress();
    const finalProgress = Math.min(Math.max((progress - FINAL_START) / (1 - FINAL_START), 0), 1);
    finalFrame.style.opacity = finalProgress;
};

// 영상은 자동으로 재생합니다. 브라우저 정책상 muted 상태여야 자동 재생됩니다.
video.play().catch(() => {});

window.addEventListener("scroll", updateByScroll, { passive: true });
window.addEventListener("resize", updateByScroll);

updateByScroll();
