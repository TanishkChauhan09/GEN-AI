async function generateWebsite() {
  const query = document.getElementById("userInput").value;
  const output = document.getElementById("output");

  output.innerHTML = "⏳ Generating website...";

  const response = await fetch("/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query })
  });

  const data = await response.json();
  output.innerHTML = `
    <p>${data.result}</p>
    <a href="/preview" target="_blank">👉 Open Generated Website</a>
  `;
}
