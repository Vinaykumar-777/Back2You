// CAMPUSFIND - CLAIM SUBMISSION FORM

document.addEventListener("DOMContentLoaded", function() {

    const claimForm = document.getElementById("claimForm");
    const claimMessage = document.getElementById("claimMessage");
    const proofImage = document.getElementById("proofImage");
    const itemNameInput = document.getElementById("itemName");
    const selectedItemIdInput = document.getElementById("selectedItemId");

    if (!claimForm || !claimMessage || !proofImage || !itemNameInput) {
        console.error("Claim form elements not found!");
        return;
    }

    // SAMPLE ITEMS
    const sampleItems = {
        "sample-wallet": "Black Wallet",
        "sample-bottle": "Blue Water Bottle",
        "sample-headphones": "Wireless Headphones",
        "sample-idcard": "Student ID Card",
        "sample-keys": "Set of Keys",
        "sample-notebook": "Blue Notebook"
    };

    // GET SELECTED ITEM ID FROM URL
    const urlParams = new URLSearchParams(window.location.search);
    const itemId = urlParams.get("itemId");

    if (itemId) {

        if (selectedItemIdInput) {
            selectedItemIdInput.value = itemId;
        }

        let selectedItemName = sampleItems[itemId];

        // Check saved reports if it is not a sample item
        if (!selectedItemName) {
            try {
                const reports = JSON.parse(
                    localStorage.getItem("campusFindItems") || "[]"
                );

                const selectedItem = reports.find(function(item) {
                    return item.id === itemId;
                });

                if (selectedItem) {
                    selectedItemName = selectedItem.name;
                }

            } catch (error) {
                console.error("Unable to load selected item:", error);
            }
        }

        if (selectedItemName) {
            itemNameInput.value = selectedItemName;
            itemNameInput.readOnly = true;
        } else {
            showMessage(
                "Selected item could not be found. Please check the item name.",
                "error"
            );
        }
    }

    // SUBMIT CLAIM
    claimForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const studentName = document.getElementById("studentName").value.trim();
        const studentId = document.getElementById("studentId").value.trim();
        const studentEmail = document.getElementById("studentEmail").value.trim();
        const itemName = itemNameInput.value.trim();
        const itemDescription = document.getElementById("itemDescription").value.trim();
        const ownershipProof = document.getElementById("ownershipProof").value.trim();

        const image = proofImage.files[0];

        // VALIDATION
        if (!studentName || !studentId || !studentEmail ||
            !itemName || !itemDescription || !ownershipProof) {

            showMessage("Please complete all required fields.", "error");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
            showMessage("Please enter a valid email address.", "error");
            return;
        }

        if (image && !image.type.startsWith("image/")) {
            showMessage("Please select a valid image file.", "error");
            return;
        }

        if (image && image.size > 5 * 1024 * 1024) {
            showMessage("Image size must not exceed 5 MB.", "error");
            return;
        }

        // CREATE CLAIM
        const newClaim = {
            id: "CLM" + Date.now(),
            itemId: selectedItemIdInput ? selectedItemIdInput.value : "",
            studentName: studentName,
            studentId: studentId,
            studentEmail: studentEmail,
            itemName: itemName,
            itemDescription: itemDescription,
            ownershipProof: ownershipProof,
            imageName: image ? image.name : "No image uploaded",
            dateSubmitted: new Date().toISOString(),
            status: "Pending"
        };

        // SAVE CLAIM
        try {

            const claims = JSON.parse(
                localStorage.getItem("campusFindClaims") || "[]"
            );

            if (!Array.isArray(claims)) {
                throw new Error("Invalid claims storage.");
            }

            claims.push(newClaim);

            localStorage.setItem(
                "campusFindClaims",
                JSON.stringify(claims)
            );

            showMessage(
                "Your claim has been submitted successfully!",
                "success"
            );

            console.log("Saved claim:", newClaim);

            claimForm.reset();

            // Restore selected item name after resetting
            if (itemId && sampleItems[itemId]) {
                itemNameInput.value = sampleItems[itemId];
                itemNameInput.readOnly = true;
            } else if (itemId) {
                try {
                    const reports = JSON.parse(
                        localStorage.getItem("campusFindItems") || "[]"
                    );

                    const selectedItem = reports.find(function(item) {
                        return item.id === itemId;
                    });

                    if (selectedItem) {
                        itemNameInput.value = selectedItem.name;
                        itemNameInput.readOnly = true;
                    }
                } catch (error) {
                    console.error(error);
                }
            }

            if (selectedItemIdInput) {
                selectedItemIdInput.value = itemId || "";
            }

        } catch (error) {

            console.error("Unable to save claim:", error);

            showMessage(
                "Unable to save your claim. Please check your browser storage.",
                "error"
            );
        }

    });

    // DISPLAY MESSAGE
    function showMessage(message, type) {

        claimMessage.textContent = message;
        claimMessage.className = "claim-message " + type;
        claimMessage.hidden = false;

    }

});