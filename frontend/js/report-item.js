const REPORT_API_URL = "https://back2you-5fqz.onrender.com/api/items";

// BACK2YOU - REPORT ITEM FORM

document.addEventListener("DOMContentLoaded", function() {

    const reportForm = document.getElementById("reportForm");
    const reportMessage = document.getElementById("reportMessage");
    const imageInput = document.getElementById("itemImage");
    const imagePreview = document.getElementById("imagePreview");

    if (!reportForm || !reportMessage || !imageInput || !imagePreview) {
        console.error("Report form elements not found!");
        return;
    }

    // DISPLAY MESSAGE
    function showMessage(message, type) {
        reportMessage.textContent = message;
        reportMessage.style.color = type === "error" ? "red" :
            type === "success" ? "green" : "blue";
    }

    // CONVERT IMAGE TO BASE64
    function convertImageToBase64(file) {

        return new Promise(function(resolve, reject) {

            const reader = new FileReader();

            reader.onload = function() {
                resolve(reader.result);
            };

            reader.onerror = function() {
                reject(new Error("Unable to read the selected image."));
            };

            reader.readAsDataURL(file);
        });
    }

    // IMAGE PREVIEW
    imageInput.addEventListener("change", function() {

        imagePreview.innerHTML = "";

        const file = imageInput.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showMessage("Please select a valid image file.", "error");
            imageInput.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage("Image size must not exceed 5 MB.", "error");
            imageInput.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function(event) {

            const image = document.createElement("img");

            image.src = event.target.result;
            image.alt = "Selected item preview";

            imagePreview.appendChild(image);
        };

        reader.readAsDataURL(file);
    });

    // SUBMIT REPORT
    reportForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("campusFindToken");

        if (!token) {
            showMessage("Please log in before reporting an item.", "error");
            return;
        }

        const itemType = document.getElementById("itemType").value.toLowerCase();
        const itemName = document.getElementById("itemName").value.trim();
        const itemCategory = document.getElementById("itemCategory").value;
        const itemDescription = document.getElementById("itemDescription").value.trim();
        const itemLocation = document.getElementById("itemLocation").value.trim();
        const itemDate = document.getElementById("itemDate").value;

        const imageFile = imageInput.files[0];

        if (!itemType || !itemName || !itemCategory ||
            !itemDescription || !itemLocation || !itemDate) {

            showMessage("Please complete all required fields.", "error");
            return;
        }

        if (itemName.length < 2) {
            showMessage("Item name must contain at least 2 characters.", "error");
            return;
        }

        if (itemDescription.length < 10) {
            showMessage("Please provide a description of at least 10 characters.", "error");
            return;
        }

        if (!["lost", "found"].includes(itemType)) {
            showMessage("Please select Lost or Found.", "error");
            return;
        }

        const selectedDate = new Date(itemDate + "T00:00:00");
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        if (isNaN(selectedDate.getTime()) || selectedDate > today) {
            showMessage("Please enter a valid date that is not in the future.", "error");
            return;
        }

        if (imageFile && imageFile.size > 5 * 1024 * 1024) {
            showMessage("Image size must not exceed 5 MB.", "error");
            return;
        }

        const submitButton = reportForm.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        showMessage("Submitting your item report...", "loading");

        try {

            let image = "";

            if (imageFile) {
                image = await convertImageToBase64(imageFile);
            }

            const response = await fetch(REPORT_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    itemName,
                    category: itemCategory,
                    description: itemDescription,
                    location: itemLocation,
                    date: itemDate,
                    image,
                    type: itemType
                })
            });

            const data = await response.json();

            if (!response.ok) {

                if (response.status === 401 || response.status === 403) {
                    throw new Error("Your login session may have expired. Please log in again.");
                }

                throw new Error(data.message || "Failed to submit item report.");
            }

            showMessage(
                "Item reported successfully! Your report has been saved.",
                "success"
            );

            console.log("Back2You item report saved:", data.item);

            reportForm.reset();
            imagePreview.innerHTML = "";

        } catch (error) {

            console.error("Item report error:", error);

            showMessage(
                error.message || "Unable to connect to the server.",
                "error"
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }
        }

    });

});