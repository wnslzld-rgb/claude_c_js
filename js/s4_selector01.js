// CSS 선택자로만 DOM 요소를 선택합니다.
const sendBtn = document.querySelector(".send-btn");
const foodItems = document.querySelectorAll(".food-item");

console.log("sendBtn", sendBtn)
console.log("foodItems", foodItems)

// id 선택자(#bibimbap)로 비빔밥 항목만 선택해서 스타일을 변경합니다.
const bibimbap = document.querySelector("#bibimbap");

if (bibimbap) {
    bibimbap.style.color = "#FFA500";
    bibimbap.style.fontSize = "20px";
}