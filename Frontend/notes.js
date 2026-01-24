async function addNote() {
  let input = document.getElementById("noteInput");
  if (input.value === "") return;

  let li = document.createElement("li");
  li.innerText = input.value;
  document.getElementById("noteList").appendChild(li);
  input.value = "";

  // Save to database
  const response = fetch("http://localhost:5000/notes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content: li.innerText }),
  });
  const data = await response.json();
  console.log("Saved to DB",data);
}

function goToHistory() {
    window.location.href = "history.html";
}