
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const previewContainer = document.getElementById("preview-container");
const fileName = document.getElementById("fileName");
const tagButton = document.getElementById("tagButton");
const loading = document.getElementById("loading");
const results = document.getElementById("results");
const labelsContainer = document.getElementById("labels");

let selectedFile = null;

imageInput.addEventListener("change", function () {
    selectedFile = imageInput.files[0];

    if (!selectedFile) return;

    fileName.textContent = selectedFile.name;
    preview.src = URL.createObjectURL(selectedFile);

    previewContainer.classList.remove("hidden");
    results.classList.add("hidden");
});

tagButton.addEventListener("click", async function () {
    if (!selectedFile) {
        alert("Please select an image first.");
        return;
    }

    loading.classList.remove("hidden");
    results.classList.add("hidden");
    tagButton.disabled = true;

    try {
        // Convert image into Base64
        const base64Image = await new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error("Could not read image"));

            reader.readAsDataURL(selectedFile);
        });

        // Send image to API Gateway
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                image: base64Image,
                filename: selectedFile.name,
                contentType: selectedFile.type
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Image analysis failed");
        }

        // Display results
        labelsContainer.innerHTML = "";

        if (!data.labels || data.labels.length === 0) {
            labelsContainer.textContent = "No labels detected.";
        } else {
            data.labels.forEach(label => {
                const labelElement = document.createElement("div");
                labelElement.className = "label";

                const name = document.createElement("span");
                name.textContent = label.name;

                const confidence = document.createElement("strong");
                confidence.textContent = `${label.confidence}%`;

                labelElement.appendChild(name);
                labelElement.appendChild(confidence);
                labelsContainer.appendChild(labelElement);
            });
        }

        results.classList.remove("hidden");

    } catch (error) {
        alert("Error: " + error.message);
        console.error(error);

    } finally {
        loading.classList.add("hidden");
        tagButton.disabled = false;
    }
});
