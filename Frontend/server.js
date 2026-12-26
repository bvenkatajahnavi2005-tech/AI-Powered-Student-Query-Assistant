
// 1. n8n Production Webhook URL
// Replace this placeholder with your new webhook URL when deploying.
const WEBHOOK_URL = "https://automation-work.app.n8n.cloud/webhook/3e2db931-5eb4-4e30-b559-da426c4fa81b";

// 2. Get HTML elements
const form = document.getElementById("questionForm");
const statusBox = document.getElementById("status");
const answerBox = document.getElementById("answerBox");
const answerElement = document.getElementById("answer");
const submitButton = document.getElementById("submitButton");

// 3. Handle form submission
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Get student details
    const studentName = document
        .getElementById("studentName")
        .value.trim();

    const question = document
        .getElementById("question")
        .value.trim();

    // 4. Validate inputs
    if (!studentName || !question) {
        statusBox.textContent = "Please fill in all fields.";
        return;
    }

    // 5. Show loading message
    submitButton.disabled = true;
    submitButton.textContent = "Generating Answer...";

    statusBox.textContent =
        "Please wait while AI prepares your answer.";

    answerBox.style.display = "none";
    answerElement.textContent = "";

    try {

        // 6. Send data to n8n Webhook
        const response = await fetch(WEBHOOK_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                studentName: studentName,
                question: question
            })
        });

        // 7. Read response
        const responseText = await response.text();

        if (!response.ok) {
            throw new Error(
                "Server error: " + response.status +
                " - " + responseText
            );
        }

        // 8. Parse JSON response
        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error(
                "Invalid JSON response received from n8n."
            );
        }

        // 9. Extract AI answer
        const aiAnswer = data.answer;

        if (!aiAnswer || typeof aiAnswer !== "string") {
            throw new Error(
                "AI answer not found. Check your n8n Respond to Webhook node."
            );
        }

        // 10. Display answer
        answerElement.textContent = aiAnswer;
        answerBox.style.display = "block";

        statusBox.textContent = "Your answer is ready!";

    } catch (error) {

        // 11. Handle errors
        console.error("Error:", error);

        statusBox.textContent =
            "Something went wrong: " + error.message;

    } finally {

        // 12. Enable button again
        submitButton.disabled = false;
        submitButton.textContent = "Submit Question";

    }

});
