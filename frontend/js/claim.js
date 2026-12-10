// BACK2YOU - CLAIM SUBMISSION

const CLAIM_API_URL =
    "https://back2you-5fqz.onrender.com/api/claims";

const ITEMS_API_URL =
    "https://back2you-5fqz.onrender.com/api/items";

document.addEventListener("DOMContentLoaded", function() {

    const claimForm = document.getElementById("claimForm");
    const claimMessage = document.getElementById("claimMessage");
    const itemNameInput = document.getElementById("itemName");
    const selectedItemIdInput = document.getElementById("selectedItemId");
    const submitButton = claimForm.querySelector('button[type="submit"]');

    if (!claimForm || !claimMessage || !itemNameInput ||
        !selectedItemIdInput || !submitButton) {
        console.error("Claim form elements are missing.");
        return;
    }

    const token = localStorage.getItem("campusFindToken");

    const urlParams = new URLSearchParams(window.location.search);
    const itemId = urlParams.get("itemId");

    function showMessage(message, type) {
        claimMessage.textContent = message;
        claimMessage.className = "claim-message " + type;
        claimMessage.hidden = false;
    }

    async function loadSelectedItem() {
        if (!itemId) {
            showMessage("Please select a found item before submitting a claim.", "error");
            submitButton.disabled = true;
            return;
        }

        selectedItemIdInput.value = itemId;

        try {
            const response = await fetch(
                `${ITEMS_API_URL}/${encodeURIComponent(itemId)}`
            );

            const data = await response.json();

            if (!response.ok || !data.success || !data.item) {
                throw new Error(data.message || "Selected item not found.");
            }

            const item = data.item;

            if (item.type !== "found" || item.status !== "available") {
                throw new Error("This item is not currently available for claiming.");
            }

            itemNameInput.value = item.itemName;
            itemNameInput.readOnly = true;

        } catch (error) {
            console.error("Selected item error:", error);
            showMessage(error.message, "error");
            submitButton.disabled = true;
        }
    }

    claimForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (!token) {
            showMessage("Please log in before submitting a claim.", "error");
            return;
        }

        const ownershipProof =
            document.getElementById("ownershipProof").value.trim();

        const additionalDescription =
            document.getElementById("itemDescription").value.trim();

        const proofImage =
            document.getElementById("proofImage").files[0];

        if (!selectedItemIdInput.value) {
            showMessage("Please select a valid item.", "error");
            return;
        }

        if (!ownershipProof || !additionalDescription) {
            showMessage("Please complete all required fields.", "error");
            return;
        }

        if (proofImage) {
            showMessage(
                "Supporting image upload is not available yet. Please remove the image and submit your text details.",
                "error"
            );
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {
            const response = await fetch(CLAIM_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    itemId: selectedItemIdInput.value,
                    ownershipProof: ownershipProof,
                    additionalDescription: additionalDescription
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to submit claim.");
            }

            showMessage(
                "Your claim has been submitted successfully!",
                "success"
            );

            claimForm.reset();
            itemNameInput.value = "";
            itemNameInput.readOnly = true;
            selectedItemIdInput.value = itemId;

            await loadSelectedItem();

        } catch (error) {
            console.error("Claim submission error:", error);

            showMessage(
                error.message || "Unable to connect to server.",
                "error"
            );

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Claim";
        }
    });

    if (!token) {
        showMessage("Please log in before submitting a claim.", "error");
        submitButton.disabled = true;
    } else {
        loadSelectedItem();
    }

});