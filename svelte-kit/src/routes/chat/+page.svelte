<script>
  import { fly, fade } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import { tick } from 'svelte';

  let messages = $state([
    { id: 1, text: 'Hey there! Welcome to the chat demo.', sent: false, time: '10:00 AM' },
    { id: 2, text: 'Hi! This looks great!', sent: true, time: '10:01 AM' },
    { id: 3, text: 'Thanks! Try sending a message and I will respond.', sent: false, time: '10:01 AM' },
  ]);

  let inputText = $state('');
  let chatContainer = $state(null);
  let typing = $state(false);
  let nextId = $state(4);

  const botResponses = [
    'That is really interesting! Tell me more.',
    'I completely agree with you on that.',
    'Great point! I had not thought of it that way.',
    'Haha, that is a good one!',
    'Could you elaborate on that a bit more?',
    'Fascinating! What made you think of that?',
    'I see what you mean. That makes a lot of sense.',
    'Wow, that is a creative approach!',
    'Absolutely! I think you are onto something.',
    'That reminds me of something similar I have seen.',
  ];

  function getTimeStr() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  async function scrollToBottom() {
    await tick();
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }

  async function sendMessage() {
    const text = inputText.trim();
    if (!text) return;

    messages = [...messages, { id: nextId++, text, sent: true, time: getTimeStr() }];
    inputText = '';
    await scrollToBottom();

    typing = true;
    await scrollToBottom();

    setTimeout(async () => {
      typing = false;
      const response = botResponses[Math.floor(Math.random() * botResponses.length)];
      messages = [...messages, { id: nextId++, text: response, sent: false, time: getTimeStr() }];
      await scrollToBottom();
    }, 1200 + Math.random() * 1000);
  }

  function handleKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }
</script>

<svelte:head>
  <title>Chat - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Chat Interface</h1>
</div>

<div class="chat-wrapper">
  <div class="chat-header">
    <div class="avatar">B</div>
    <div>
      <div class="chat-name">Bot Assistant</div>
      <div class="chat-status">{typing ? 'typing...' : 'online'}</div>
    </div>
  </div>

  <div class="chat-messages" bind:this={chatContainer}>
    {#each messages as msg (msg.id)}
      <div
        class="message"
        class:sent={msg.sent}
        class:received={!msg.sent}
        in:fly={{ x: msg.sent ? 30 : -30, duration: 300, easing: quintOut }}
      >
        <div class="bubble">{msg.text}</div>
        <div class="msg-time">{msg.time}</div>
      </div>
    {/each}

    {#if typing}
      <div class="message received" in:fade={{ duration: 200 }}>
        <div class="bubble typing-bubble">
          <span class="dot"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </div>
      </div>
    {/if}
  </div>

  <div class="chat-input">
    <input
      type="text"
      placeholder="Type a message..."
      bind:value={inputText}
      onkeydown={handleKeydown}
    />
    <button class="send-btn" onclick={sendMessage} disabled={!inputText.trim()}>
      Send
    </button>
  </div>
</div>

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .chat-wrapper {
    max-width: 600px;
    margin: 0 auto;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: calc(100vh - 220px);
    min-height: 500px;
  }

  .chat-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 20px;
    background: var(--bg-tertiary);
    border-bottom: 1px solid var(--border-color);
  }

  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--accent-purple);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 1.1rem;
  }

  .chat-name {
    font-weight: 600;
    font-size: 0.95rem;
  }

  .chat-status {
    font-size: 0.75rem;
    color: var(--accent-green);
  }

  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .message {
    display: flex;
    flex-direction: column;
    max-width: 75%;
  }

  .message.sent {
    align-self: flex-end;
    align-items: flex-end;
  }

  .message.received {
    align-self: flex-start;
    align-items: flex-start;
  }

  .bubble {
    padding: 10px 16px;
    border-radius: 16px;
    font-size: 0.9rem;
    line-height: 1.4;
    word-wrap: break-word;
  }

  .sent .bubble {
    background: var(--accent-blue);
    color: #fff;
    border-bottom-right-radius: 4px;
  }

  .received .bubble {
    background: var(--bg-tertiary);
    color: var(--text-primary);
    border-bottom-left-radius: 4px;
  }

  .msg-time {
    font-size: 0.7rem;
    color: var(--text-muted);
    margin-top: 4px;
    padding: 0 4px;
  }

  .typing-bubble {
    display: flex;
    gap: 4px;
    align-items: center;
    padding: 12px 18px;
  }

  .dot {
    width: 8px;
    height: 8px;
    background: var(--text-muted);
    border-radius: 50%;
    animation: bounce 1.4s infinite ease-in-out;
  }

  .dot:nth-child(2) { animation-delay: 0.2s; }
  .dot:nth-child(3) { animation-delay: 0.4s; }

  @keyframes bounce {
    0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
    40% { transform: scale(1); opacity: 1; }
  }

  .chat-input {
    display: flex;
    gap: 8px;
    padding: 16px 20px;
    border-top: 1px solid var(--border-color);
    background: var(--bg-tertiary);
  }

  .chat-input input {
    flex: 1;
    padding: 10px 16px;
    border-radius: 20px;
    font-size: 0.9rem;
  }

  .send-btn {
    padding: 10px 20px;
    background: var(--accent-blue);
    color: #fff;
    border-radius: 20px;
    font-weight: 600;
    font-size: 0.85rem;
  }

  .send-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
</style>
