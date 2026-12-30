// CSS 선택자로만 DOM 요소를 선택합니다.
const body = document.querySelector("body");
const container = document.querySelector(".container");
const categoryList = document.querySelector(".category-list");
const categoryItems = document.querySelectorAll(".category-item");
const categoryImages = document.querySelectorAll(".category-item img");
const categoryTitles = document.querySelectorAll(".category-title");

// 스타일을 JS로 적용합니다.
body.style.minHeight = "100vh";
body.style.margin = "0";
body.style.display = "flex";
body.style.justifyContent = "center";
body.style.alignItems = "center";
body.style.fontFamily = "\"Malgun Gothic\", sans-serif";
body.style.backgroundColor = "#f5f5f5";
body.style.color = "#333333";

container.style.padding = "32px";
container.style.backgroundColor = "#ffffff";
container.style.borderRadius = "8px";
container.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.1)";
container.style.maxWidth = "720px";

categoryList.style.display = "flex";
categoryList.style.flexDirection = "row";
categoryList.style.flexWrap = "wrap";
categoryList.style.justifyContent = "center";
categoryList.style.gap = "16px";
categoryList.style.listStyle = "none";
categoryList.style.margin = "0";
categoryList.style.padding = "0";

categoryItems.forEach((item) => {
    item.style.display = "flex";
    item.style.flexDirection = "column";
    item.style.alignItems = "center";
    item.style.gap = "8px";
    item.style.width = "96px";
});

categoryImages.forEach((img) => {
    img.style.width = "80px";
    img.style.height = "80px";
    img.style.borderRadius = "50%";
    img.style.objectFit = "cover";
    img.style.border = "1px solid #e0e0e0";
});

categoryTitles.forEach((title) => {
    title.style.fontSize = "14px";
    title.style.fontWeight = "bold";
    title.style.textAlign = "center";
});
