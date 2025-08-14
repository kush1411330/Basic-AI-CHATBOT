// Select DOM elements
let prompt = document.querySelector("#prompt"); // Text input field for user messages
let submitbtn = document.querySelector("#submit"); // Submit button for sending messages
let chatContainer = document.querySelector(".chat-container"); // Container for chat messages
let imagebtn = document.querySelector("#image"); // Button for image upload
let image = document.querySelector("#image img"); // Image icon inside the upload button
let imageinput = document.querySelector("#image input"); // Hidden file input element

// API endpoint for Gemini AI with placeholder key
const Api_Url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC4HeqacBfjCLpDv-Fl2K9PMhpBal3n5M8";

// User object to store message and file data
let user = {
    message: null, // Stores the text message
    file: { // Stores file information if an image is uploaded
        mime_type: null, // MIME type of the image (e.g., 'image/png')
        data: null // Base64 encoded image data
    }
};

/**
 * Sends the user message and optional image to the AI API and displays the response
 * @param {HTMLElement} aiChatBox - The container element for the AI response
 */
async function generateResponse(aiChatBox) {
    let text = aiChatBox.querySelector(".ai-chat-area"); // Area where AI response will appear
    
    // Prepare the API request options
    let RequestOption = {
        method: "POST",
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            "contents": [{
                "parts": [
                    {"text": user.message}, // User's text message
                    (user.file.data ? [{"inline_data": user.file}] : []) // Include image if present
                ]
            }]
        }) 
    };
    
    try {
        // Send request to the API
        let response = await fetch(Api_Url, RequestOption);
        let data = await response.json();
        
        // Process the API response - remove markdown formatting and trim whitespace
        let apiResponse = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1").trim();
        text.innerHTML = apiResponse; // Display the AI response
    } catch(error) {
        console.log(error); // Log any errors
    } finally {
        // Scroll to the bottom of the chat and reset UI
        chatContainer.scrollTo({top: chatContainer.scrollHeight, behavior: "smooth"});
        image.src = "img.svg"; // Reset image icon
        image.classList.remove("choose"); // Remove any special styling
        
        // Clear the file data after the API call
        user.file = {
            mime_type: null,
            data: null
        };
    }
}

/**
 * Creates a new chat box element
 * @param {string} html - HTML content for the chat box
 * @param {string} classes - CSS classes to apply to the chat box
 * @returns {HTMLElement} The created chat box element
 */
function createChatBox(html, classes) {
    let div = document.createElement("div");
    div.innerHTML = html;
    div.classList.add(classes);
    return div;
}

/**
 * Handles sending a user message and preparing for AI response
 * @param {string} userMessage - The message text from the user
 */
function handlechatResponse(userMessage) {
    user.message = userMessage;
    
    // Create HTML for the user's message bubble
    let html = `<img src="UserImage.png" alt="" id="UserImage" width="8%">
       <div class="user-chat-area">
       ${user.file.data ? `<img src="data:${user.file.mime_type};base64,${user.file.data}" class="chooseimg"/>` : ""}
        ${user.message}
       </div>`;
    
    prompt.value = ""; // Clear the input field
    let userChatBox = createChatBox(html, "user-chat-box");
    chatContainer.appendChild(userChatBox); // Add user message to chat
    chatContainer.scrollTo({top: chatContainer.scrollHeight, behavior: "smooth"}); // Scroll to bottom

    // Store the file data temporarily before clearing it
    const tempFile = user.file.data ? {...user.file} : null;
    
    // Clear the file data immediately after using it
    user.file = {
        mime_type: null,
        data: null
    };
    
    // Reset the image icon
    image.src = "img.svg";
    image.classList.remove("choose");

    // After a delay, show the AI is "thinking" and get response
    setTimeout(() => {
        // Create loading indicator for AI response
        let html = ` <img src="AiImage.png" alt="" id="AiImage" width="8%">
        <div class="ai-chat-area">
        <img src="492329d446c422b0483677d0318ab4fa.gif" alt="" class="load" width="8%">
        </div>`;
        let aiChatBox = createChatBox(html, "ai-chat-box");
        chatContainer.appendChild(aiChatBox);
        
        // Restore the file data just for the API call
        if (tempFile) {
            user.file = tempFile;
        }
        generateResponse(aiChatBox); // Get and display AI response
    }, 600);
}

// Event listener for Enter key in the prompt input
prompt.addEventListener("keydown", (e) => {
    if(e.key == "Enter") {
        handlechatResponse(prompt.value);
    }
});

// Event listener for submit button click
submitbtn.addEventListener("click", () => {
    handlechatResponse(prompt.value);
});

// Event listener for image file selection
imageinput.addEventListener("change", () => {
    const file = imageinput.files[0];
    if(!file) return;
    
    let reader = new FileReader();
    reader.onload = (e) => {
        // Extract base64 data from the image file
        let base64string = e.target.result.split(",")[1];
        user.file = {
            mime_type: file.type,
            data: base64string
        };
        // Update the image button to show the selected image
        image.src = `data:${user.file.mime_type};base64,${user.file.data}`;
        image.classList.add("choose"); // Apply special styling
    };
    reader.readAsDataURL(file); // Read the file as data URL
});

// Event listener to trigger file input when image button is clicked
imagebtn.addEventListener("click", () => {
    imagebtn.querySelector("input").click();
});