document.addEventListener("DOMContentLoaded", () => {
    // 1. 태그 선택자로 제목 가져오기
    const title = document.querySelector("h1");
    console.log("태그 선택자(h1):", title);

    // 2. id 선택자로 제목 가져오기
    const titleById = document.querySelector("#title");
    console.log("id 선택자(#title):", titleById);

    // 3. 태그 선택자로 버튼 가져오기
    const button = document.querySelector("button");
    console.log("태그 선택자(button):", button);

    // 4. id 선택자로 버튼 가져오기
    const buttonById = document.querySelector("#button");
    console.log("id 선택자(#button):", buttonById);

    // 5. 속성 선택자로 버튼 가져오기
    const buttonByType = document.querySelector("button[type='button']");
    console.log("속성 선택자(button[type='button']):", buttonByType);
});
