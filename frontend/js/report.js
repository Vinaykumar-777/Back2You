// CAMPUSFIND - REPORT ITEM FORM

document.addEventListener("DOMContentLoaded", function() {

    const reportForm = document.getElementById("reportForm");
    const reportMessage = document.getElementById("reportMessage");
    const imageInput = document.getElementById("itemImage");
    const imagePreview = document.getElementById("imagePreview");

    if (!reportForm || !reportMessage || !imageInput || !imagePreview) {
        console.error("Report form elements not found!");
        return;
    }

    // Image preview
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

    // Submit report
    reportForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const itemType = document.getElementById("itemType").value;
        const itemName = document.getElementById("itemName").value.trim();
        const itemCategory = document.getElementById("itemCategory").value;
        const itemDescription = document.getElementById("itemDescription").value.trim();
        const itemLocation = document.getElementById("itemLocation").value.trim();
        const itemDate = document.getElementById("itemDate").value;

        const image = imageInput.files[0];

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

        const selectedDate = new Date(itemDate + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate > today) {
            showMessage("Date cannot be in the future.", "error");
            return;
        }

        if (image && image.size > 5 * 1024 * 1024) {
            showMessage("Image size must not exceed 5 MB.", "error");
            return;
        }

        // Create report record
        const newReport = {
            id: "ITEM" + Date.now(),
            type: itemType,
            name: itemName,
            category: itemCategory,
            description: itemDescription,
            location: itemLocation,
            date: itemDate,
            imageName: image ? image.name : "No image uploaded",
            status: "Pending",
            dateReported: new Date().toISOString()
        };

        try {

            // Get existing reports
            const reports = JSON.parse(
                localStorage.getItem("campusFindItems") || "[]"
            );

            // Add new report
            reports.push(newReport);

            // Save reports
            localStorage.setItem(
                "campusFindItems",
                JSON.stringify(reports)
            );

            showMessage(
                "Item reported successfully! Your report has been saved.",
                "success"
            );

            console.log("Saved item report:", newReport);

            reportForm.reset();
            imagePreview.innerHTML = "";

        } catch (error) {

            console.error("Unable to save item report:", error);

            showMessage(
                "Unable to save your report. Please check your browser storage.",
                "error"
            );
        }

    });

    function showMessage(message, type) {
        reportMessage.textContent = message;
        reportMessage.style.color = type === "error" ? "red" : "green";
    }

});