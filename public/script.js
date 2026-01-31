document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    let conversation = [];

    chatForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return;
        }

        // Add user message to conversation history and display it
        conversation.push({ role: 'user', text: userMessage });
        addMessageToChatBox('user', userMessage);

        // Clear the input field
        userInput.value = '';

        // Show a temporary "Thinking..." message
        const thinkingMessageElement = addMessageToChatBox('bot', 'Thinking...');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ conversation }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response from server.');
            }

            const data = await response.json();

            if (data && data.result) {
                // Replace "Thinking..." with the actual response
                thinkingMessageElement.textContent = data.result;
                // Add bot response to conversation history
                conversation.push({ role: 'model', text: data.result });
            } else {
                thinkingMessageElement.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Error:', error);
            thinkingMessageElement.textContent = 'Failed to get response from server.';
        }
    });

    function addMessageToChatBox(sender, message) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', `${sender}-message`);
        messageElement.textContent = message;
        chatBox.appendChild(messageElement);
        // Scroll to the bottom of the chat box
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    }
});