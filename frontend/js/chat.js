let ws = null;
let isConnected = false;
let chatHistory = [];

// Save chat history to localStorage
function saveChatHistory() {
    localStordocument.getElementById("close-chat").onclick = function () {
    const chatRoot = document.getElementById("chat-root");
    const startChatBtn = document.getElementById("start-chat");
    
    // Hide chat window and show start button
    chatRoot.style.display = "none";
    startChatBtn.style.display = "block";
};

// Clear chat functionality
document.getElementById("clear-chat").onclick = function () {
    if (confirm("Are you sure you want to clear the chat history?")) {
        clearChatHistory();
    }
};

// Refresh chat functionality
document.getElementById("refresh-chat").onclick = function () {
    if (confirm("Are you sure you want to refresh the chat? This will clear all messages.")) {
        clearChatHistory();
        // Reconnect WebSocket
        if (ws) {
            ws.close();
        }
        connectWebSocket();
        
        // Show refresh message
        setTimeout(() => {
            const messageBox = document.getElementById("chat-box");
            const refreshMessage = document.createElement("div");
            refreshMessage.classList.add("bot-message");
            refreshMessage.textContent = "Chat refreshed! How can I help you today?";
            refreshMessage.style.backgroundColor = "#e8f5e8";
            refreshMessage.style.color = "#2e7d32";
            messageBox.appendChild(refreshMessage);
            messageBox.scrollTop = messageBox.scrollHeight;
        }, 500);
    }
};tem('chatHistory', JSON.stringify(chatHistory));
}

// Load chat history from localStorage
function loadChatHistory() {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
        chatHistory = JSON.parse(saved);
        displayChatHistory();
    }
}

// Display chat history in the chat box
function displayChatHistory() {
    const messageBox = document.getElementById("chat-box");
    // Clear existing messages except the welcome message
    const welcomeMessage = messageBox.querySelector('.bot-message');
    messageBox.innerHTML = '';
    
    // Add welcome message back
    if (welcomeMessage) {
        messageBox.appendChild(welcomeMessage);
    }
    
    // Add history messages
    chatHistory.forEach(msg => {
        const messageElement = document.createElement("div");
        messageElement.classList.add(msg.type);
        messageElement.textContent = msg.content;
        messageBox.appendChild(messageElement);
    });
    
    messageBox.scrollTop = messageBox.scrollHeight;
}

// Add message to history
function addToHistory(type, content) {
    chatHistory.push({
        type: type,
        content: content,
        timestamp: new Date().toISOString()
    });
    saveChatHistory();
}

// Clear chat history
function clearChatHistory() {
    chatHistory = [];
    localStorage.removeItem('chatHistory');
    const messageBox = document.getElementById("chat-box");
    // Keep only the welcome message
    const welcomeMessage = messageBox.querySelector('.bot-message');
    messageBox.innerHTML = '';
    if (welcomeMessage) {
        messageBox.appendChild(welcomeMessage);
    }
}

function connectWebSocket() {
    ws = new WebSocket('ws://localhost:8000/api/ws');

    ws.onopen = function(event) {
        console.log('WebSocket connected');
        isConnected = true;
    };

    ws.onmessage = function (event) {
        const messageBox = document.getElementById("chat-box");
        const message = document.createElement("div");
        message.classList.add("bot-message");
        message.textContent = event.data;
        messageBox.appendChild(message);
        messageBox.scrollTop = messageBox.scrollHeight;
        
        // Add to history
        addToHistory("bot-message", event.data);
    };

    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
        showErrorMessage("Connection error. Please try again.");
    };

    ws.onclose = function(event) {
        console.log('WebSocket disconnected');
        isConnected = false;
        // Attempt to reconnect after 3 seconds
        setTimeout(connectWebSocket, 3000);
    };
}

function showErrorMessage(message) {
    const messageBox = document.getElementById("chat-box");
    const errorMsg = document.createElement("div");
    errorMsg.classList.add("bot-message");
    errorMsg.textContent = "❌ " + message;
    errorMsg.style.color = "#d32f2f";
    messageBox.appendChild(errorMsg);
    messageBox.scrollTop = messageBox.scrollHeight;
}

function sendMessage() {
    const messageInput = document.getElementById("message");
    const message = messageInput.value.trim();
    
    if (message && isConnected) {
        const messageBox = document.getElementById("chat-box");
        const userMessage = document.createElement("div");
        userMessage.classList.add("user-message");
        userMessage.textContent = message;
        messageBox.appendChild(userMessage);

        ws.send(message);
        messageInput.value = "";
        messageBox.scrollTop = messageBox.scrollHeight;
        
        // Add to history
        addToHistory("user-message", message);
    } else if (!isConnected) {
        showErrorMessage("Connection lost. Reconnecting...");
        connectWebSocket();
    }
}

document.getElementById("start-chat").onclick = function () {
    const chatRoot = document.getElementById("chat-root");
    const startChatBtn = document.getElementById("start-chat");
    
    // Show chat window and hide the start button
    chatRoot.style.display = "flex";
    startChatBtn.style.display = "none";
    
    // Load chat history
    loadChatHistory();
    
    if (!isConnected) {
        connectWebSocket();
    }
    // Focus on the input field for better user experience
    document.getElementById("message").focus();
};

document.getElementById("close-chat").onclick = function () {
    const chatRoot = document.getElementById("chat-root");
    const startChatBtn = document.getElementById("start-chat");
    
    // Hide chat window and show the start button again
    chatRoot.style.display = "none";
    startChatBtn.style.display = "block";
};

document.getElementById("send-message").onclick = sendMessage;

// Add Enter key support
document.getElementById("message").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});

// Close chat when clicking outside of it
document.addEventListener('click', function(event) {
    const chatRoot = document.getElementById("chat-root");
    const startChatBtn = document.getElementById("start-chat");
    
    // Check if chat is open and click is outside chat area
    if (chatRoot.style.display === "flex" && 
        !chatRoot.contains(event.target) && 
        !startChatBtn.contains(event.target)) {
        
        // Hide chat window and show start button
        chatRoot.style.display = "none";
        startChatBtn.style.display = "block";
    }
});

// Prevent closing chat when clicking inside the chat area
document.getElementById("chat-root").addEventListener('click', function(event) {
    event.stopPropagation();
});

// Initialize WebSocket connection when page loads
window.addEventListener('load', function() {
    connectWebSocket();
});

// Clear chat history on page refresh/reload
window.addEventListener('beforeunload', function() {
    // Optional: Uncomment the line below if you want to clear history on every page refresh
    // clearChatHistory();
});

// Add keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Ctrl+R or F5 to refresh chat
    if ((event.ctrlKey && event.key === 'r') || event.key === 'F5') {
        if (document.getElementById("chat-root").style.display === "flex") {
            event.preventDefault();
            document.getElementById("refresh-chat").click();
        }
    }
    
    // Ctrl+D to clear chat
    if (event.ctrlKey && event.key === 'd') {
        if (document.getElementById("chat-root").style.display === "flex") {
            event.preventDefault();
            document.getElementById("clear-chat").click();
        }
    }
    
    // Escape to close chat
    if (event.key === 'Escape') {
        if (document.getElementById("chat-root").style.display === "flex") {
            document.getElementById("close-chat").click();
        }
    }
});
