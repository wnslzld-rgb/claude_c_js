document.addEventListener("DOMContentLoaded", () => {
    // 1. id로 요소 1개 가져오기
    const title = document.getElementById("title");
    console.log("getElementById:", title);

    // 2. class로 요소 여러 개 가져오기 (HTMLCollection)
    const itemsByClass = document.getElementsByClassName("item");
    console.log("getElementsByClassName:", itemsByClass[0]);

    // 3. 태그 이름으로 요소 여러 개 가져오기 (HTMLCollection)
    const buttonsByTag = document.getElementsByTagName("button");
    console.log("getElementsByTagName:", buttonsByTag[0]);

    // 4. CSS 선택자로 첫 번째 일치 요소 1개 가져오기
    const firstItem = document.querySelector(".item");
    console.log("querySelector:", firstItem);

    // 5. CSS 선택자로 일치하는 요소 모두 가져오기 (NodeList)
    const allItems = document.querySelectorAll(".item");
    console.log("querySelectorAll:", allItems[0]);

    // 6. 부모 요소 안에서만 찾기
    const box = document.getElementById("box");
    const boxItem = box.querySelector("span.item");
    console.log("부모 요소 안에서 찾기:", boxItem);

    // 7. 속성 선택자로 가져오기
    const input = document.querySelector("input[name='username']");
    console.log("속성 선택자:", input);
});
