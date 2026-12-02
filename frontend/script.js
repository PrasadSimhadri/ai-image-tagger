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

    if (!selectedFile) {
        return;
    }

    fileName.textContent = selectedFile.name;

    const imageURL = URL.createObjectURL(selectedFile);

    preview.src = imageURL;

    previewContainer.classList.remove("hidden");
});

tagButton.addEventListener("click", async function () {

    if (!selectedFile) {
        alert("Please select an image first.");
        return;
    }

    loading.classList.remove("hidden");
    results.classList.add("hidden");

    /*
       AWS API connection will be added here.
    */

    loading.classList.add("hidden");

});