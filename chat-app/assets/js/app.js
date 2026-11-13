(() => {
  const storageKey = "convo.chatData.v1";
  const currentTime = Date.now();
  const minutesAgo = (minutes) => new Date(currentTime - minutes * 60_000).toISOString();
  const seedConversations = [
    {
      id: "maya-chen",
      name: "Maya Chen",
      detail: "Product designer · Northstar Studio",
      bio: "Designing thoughtful digital experiences. Usually online in the afternoon.",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80",
      online: true,
      unread: 2,
      updatedAt: minutesAgo(2),
      messages: [
        { from: "them", text: "Hey Alex! I just sent over the first round of the new homepage concepts.", at: minutesAgo(42) },
        { from: "me", text: "Just opened them. The direction feels really clear, especially the new navigation.", at: minutesAgo(37) },
        { from: "them", text: "That was the part I was most unsure about. Want to take a look together this afternoon?", at: minutesAgo(2) }
      ]
    },
    {
      id: "noah-williams",
      name: "Noah Williams",
      detail: "Community lead · Field Notes",
      bio: "Building welcoming communities and making good things happen together.",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80",
      online: false,
      unread: 0,
      updatedAt: minutesAgo(28),
      messages: [
        { from: "them", text: "Thanks for the notes from yesterday. I added them to the shared doc.", at: minutesAgo(28) },
        { from: "me", text: "Perfect, I'll take a look after lunch.", at: minutesAgo(25) }
      ]
    },
    {
      id: "sofia-rossi",
      name: "Sofia Rossi",
      detail: "Photographer · Independent",
      bio: "Photographer, weekend baker, and collector of tiny travel journals.",
      avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=160&h=160&q=80",
      online: true,
      unread: 1,
      updatedAt: minutesAgo(85),
      messages: [
        { from: "them", text: "I found the photo set from the launch. The light in the last few is lovely.", at: minutesAgo(85) }
      ]
    },
    {
      id: "ethan-brooks",
      name: "Ethan Brooks",
      detail: "Developer · Common Ground",
      bio: "Frontend developer who likes simple tools and well-made coffee.",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&h=160&q=80",
      online: false,
      unread: 0,
      updatedAt: minutesAgo(240),
      messages: [
        { from: "me", text: "The latest build is ready for a quick review.", at: minutesAgo(255) },
        { from: "them", text: "Nice, I'll test it on mobile too and send you a few notes.", at: minutesAgo(240) }
      ]
    },
    {
      id: "aisha-patel",
      name: "Aisha Patel",
      detail: "Project manager · Good Things Co.",
      bio: "Keeping collaborative projects moving with a little bit of calm.",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&h=160&q=80",
      online: true,
      unread: 0,
      updatedAt: minutesAgo(360),
      messages: [
        { from: "them", text: "Are we still on for the planning session tomorrow?", at: minutesAgo(360) },
        { from: "me", text: "Absolutely. I'll send the agenda in the morning.", at: minutesAgo(350) }
      ]
    },
    {
      id: "lucas-graham",
      name: "Lucas Graham",
      detail: "Writer · Sunday Journal",
      bio: "Writer and editor. Always happy to talk books, words, and good questions.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&h=160&q=80",
      online: false,
      unread: 0,
      updatedAt: minutesAgo(1440),
      messages: [
        { from: "them", text: "Sent you the updated draft. I think this version lands much better.", at: minutesAgo(1440) }
      ]
    }
  ];

  const appShell = document.querySelector(".app-shell");
  const conversationList = document.querySelector("#conversation-list");
  const conversationCount = document.querySelector("#conversation-count");
  const allCount = document.querySelector("#all-count");
  const unreadCount = document.querySelector("#unread-count");
  const searchInput = document.querySelector("#chat-search");
  const messagesList = document.querySelector("#messages-list");
  const messageScroll = document.querySelector("#message-scroll");
  const messageForm = document.querySelector("#message-form");
  const messageInput = document.querySelector("#message-input");
  const conversationIntro = document.querySelector("#conversation-intro");
  const headerPerson = document.querySelector("#header-person");
  const newChatDialog = document.querySelector("#new-chat-dialog");
  const newChatForm = document.querySelector("#new-chat-form");
  const newChatName = document.querySelector("#new-chat-name");
  const emojiPicker = document.querySelector("#emoji-picker");
  const toast = document.querySelector("#toast");
  let activeFilter = "all";
  let activeId = "maya-chen";
  let toastTimer;
  let conversations = loadConversations();

  function loadConversations() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (Array.isArray(stored) && stored.every((conversation) =>
        conversation && typeof conversation.id === "string" && typeof conversation.name === "string" && Array.isArray(conversation.messages)
      )) {
        return stored;
      }
    } catch {
      // Use the sample chats when saved data is unavailable.
    }
    return JSON.parse(JSON.stringify(seedConversations));
  }

  function saveConversations() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(conversations));
      return true;
    } catch {
      showToast("Your browser could not save this update.");
      return false;
    }
  }

  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
  }

  function makeAvatar(person, extraClass = "") {
    const avatar = document.createElement("span");
    avatar.className = `avatar ${extraClass}`.trim();
    avatar.setAttribute("aria-hidden", "true");

    if (person.avatar) {
      const image = document.createElement("img");
      image.src = person.avatar;
      image.alt = "";
      image.loading = "lazy";
      image.addEventListener("error", () => { image.hidden = true; });
      avatar.append(image);
    }

    const fallback = document.createElement("span");
    fallback.className = "avatar-fallback";
    fallback.textContent = initials(person.name);
    avatar.append(fallback);
    return avatar;
  }

  function activeConversation() {
    return conversations.find((conversation) => conversation.id === activeId) || null;
  }

  function lastMessage(conversation) {
    return conversation.messages[conversation.messages.length - 1] || null;
  }

  function formatTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(date);
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
  }

  function createConversationRow(conversation) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = `conversation-row${conversation.id === activeId ? " is-selected" : ""}`;
    row.setAttribute("role", "listitem");
    row.setAttribute("aria-current", conversation.id === activeId ? "true" : "false");
    row.setAttribute("aria-label", `${conversation.name}${conversation.unread ? `, ${conversation.unread} unread` : ""}`);
    row.append(makeAvatar(conversation));

    const copy = document.createElement("span");
    copy.className = "conversation-copy";
    const nameLine = document.createElement("span");
    nameLine.className = "conversation-name-line";
    const name = document.createElement("span");
    name.className = "conversation-name";
    name.textContent = conversation.name;
    nameLine.append(name);
    const preview = document.createElement("span");
    preview.className = "conversation-preview";
    const message = lastMessage(conversation);
    preview.textContent = message ? `${message.from === "me" ? "You: " : ""}${message.text}` : "Start a conversation";
    copy.append(nameLine, preview);

    const metadata = document.createElement("span");
    metadata.className = "conversation-time";
    metadata.textContent = formatTime(conversation.updatedAt);
    if (conversation.unread > 0) {
      const unread = document.createElement("span");
      unread.className = "unread-count";
      unread.textContent = String(conversation.unread);
      unread.setAttribute("aria-label", `${conversation.unread} unread messages`);
      metadata.append(unread);
    }

    row.append(copy, metadata);
    row.addEventListener("click", () => selectConversation(conversation.id));
    return row;
  }

  function renderConversationList() {
    const query = searchInput.value.trim().toLowerCase();
    const unreadTotal = conversations.reduce((total, conversation) => total + (conversation.unread || 0), 0);
    conversationCount.textContent = String(conversations.length);
    allCount.textContent = String(conversations.length);
    unreadCount.textContent = String(unreadTotal);
    conversationList.replaceChildren();

    const visibleConversations = [...conversations]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .filter((conversation) => {
        const last = lastMessage(conversation);
        const matchesQuery = !query || `${conversation.name} ${conversation.detail} ${last?.text || ""}`.toLowerCase().includes(query);
        const matchesFilter = activeFilter === "all" || conversation.unread > 0;
        return matchesQuery && matchesFilter;
      });

    if (visibleConversations.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-list";
      empty.textContent = query ? "No conversations match your search." : "You have no unread messages.";
      conversationList.append(empty);
      return;
    }

    visibleConversations.forEach((conversation) => conversationList.append(createConversationRow(conversation)));
  }

  function renderHeader(conversation) {
    headerPerson.replaceChildren();
    headerPerson.append(makeAvatar(conversation, "avatar-small"));
    const copy = document.createElement("span");
    copy.className = "header-copy";
    const name = document.createElement("strong");
    name.className = "header-name";
    name.textContent = conversation.name;
    const status = document.createElement("span");
    status.className = "header-status";
    const dot = document.createElement("i");
    dot.className = "presence-dot";
    const detail = document.createElement("span");
    detail.textContent = conversation.online ? "Online" : "Available for messages";
    status.append(dot, detail);
    copy.append(name, status);
    headerPerson.append(copy);
  }

  function renderIntro(conversation) {
    conversationIntro.replaceChildren();
    conversationIntro.append(makeAvatar(conversation, "intro-avatar"));
    const name = document.createElement("h2");
    name.className = "intro-name";
    name.textContent = conversation.name;
    const bio = document.createElement("p");
    bio.className = "intro-bio";
    bio.textContent = conversation.detail || conversation.bio || "Your conversation";
    conversationIntro.append(name, bio);
  }

  function renderMessage(message, conversation) {
    const own = message.from === "me";
    const row = document.createElement("article");
    row.className = `message-row${own ? " is-own" : ""}`;
    if (!own) row.append(makeAvatar(conversation, "message-avatar"));

    const stack = document.createElement("div");
    stack.className = "message-stack";
    if (!own) {
      const sender = document.createElement("span");
      sender.className = "message-sender";
      sender.textContent = conversation.name;
      stack.append(sender);
    }

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = message.text;
    const meta = document.createElement("span");
    meta.className = "message-meta";
    meta.textContent = formatTime(message.at);
    if (own) {
      const sent = document.createElement("span");
      sent.className = "message-check";
      sent.textContent = "✓✓";
      sent.setAttribute("aria-label", "Saved on this device");
      meta.append(sent);
    }
    stack.append(bubble, meta);
    row.append(stack);
    return row;
  }

  function renderMessages(shouldScroll = false) {
    const conversation = activeConversation();
    if (!conversation) {
      messagesList.replaceChildren();
      return;
    }
    renderHeader(conversation);
    renderIntro(conversation);
    messagesList.replaceChildren(...conversation.messages.map((message) => renderMessage(message, conversation)));
    if (shouldScroll) messageScroll.scrollTop = messageScroll.scrollHeight;
  }

  function render() {
    if (!activeConversation() && conversations.length) activeId = conversations[0].id;
    renderConversationList();
    renderMessages(true);
  }

  function selectConversation(id) {
    const conversation = conversations.find((item) => item.id === id);
    if (!conversation) return;
    activeId = id;
    conversation.unread = 0;
    saveConversations();
    render();
    appShell.classList.add("show-chat");
    messageInput.focus({ preventScroll: true });
  }

  function showToast(text) {
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
  }

  function sendMessage() {
    const text = messageInput.value.trim();
    const conversation = activeConversation();
    if (!text || !conversation) return;

    const now = new Date().toISOString();
    conversation.messages.push({ from: "me", text, at: now });
    conversation.updatedAt = now;
    conversation.unread = 0;
    messageInput.value = "";
    messageInput.style.height = "";
    emojiPicker.hidden = true;
    saveConversations();
    render();
    messageInput.focus({ preventScroll: true });
  }

  function createConversation(name) {
    const cleanName = name.trim().replace(/\s+/g, " ");
    if (!cleanName) return;
    const existing = conversations.find((conversation) => conversation.name.toLowerCase() === cleanName.toLowerCase());
    if (existing) {
      newChatDialog.close();
      newChatForm.reset();
      selectConversation(existing.id);
      showToast(`Opened your chat with ${existing.name}.`);
      return;
    }

    const now = new Date().toISOString();
    const conversation = {
      id: `chat-${Date.now().toString(36)}`,
      name: cleanName,
      detail: "New conversation",
      bio: "A new conversation, ready when you are.",
      avatar: "",
      online: false,
      unread: 0,
      updatedAt: now,
      messages: []
    };
    conversations.unshift(conversation);
    activeId = conversation.id;
    saveConversations();
    newChatDialog.close();
    newChatForm.reset();
    searchInput.value = "";
    activeFilter = "all";
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      const isActive = tab.dataset.filter === activeFilter;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-pressed", String(isActive));
    });
    render();
    appShell.classList.add("show-chat");
    messageInput.focus({ preventScroll: true });
  }

  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter;
      document.querySelectorAll(".filter-tab").forEach((item) => {
        const isActive = item === tab;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
      renderConversationList();
    });
  });

  searchInput.addEventListener("input", renderConversationList);
  document.querySelector("#new-chat-open").addEventListener("click", () => {
    newChatDialog.showModal();
    newChatName.focus();
  });
  document.querySelector("#new-chat-close").addEventListener("click", () => newChatDialog.close());
  document.querySelector("#new-chat-cancel").addEventListener("click", () => newChatDialog.close());
  newChatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    createConversation(newChatName.value);
  });
  document.querySelector("#back-to-chats").addEventListener("click", () => appShell.classList.remove("show-chat"));

  messageForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage();
  });
  messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  });
  messageInput.addEventListener("input", () => {
    messageInput.style.height = "auto";
    messageInput.style.height = `${Math.min(messageInput.scrollHeight, 130)}px`;
  });

  document.querySelector("#emoji-toggle").addEventListener("click", () => {
    emojiPicker.hidden = !emojiPicker.hidden;
  });
  emojiPicker.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      const emoji = button.textContent;
      const start = messageInput.selectionStart;
      const end = messageInput.selectionEnd;
      messageInput.value = `${messageInput.value.slice(0, start)}${emoji}${messageInput.value.slice(end)}`;
      messageInput.focus();
      messageInput.setSelectionRange(start + emoji.length, start + emoji.length);
      messageInput.dispatchEvent(new Event("input", { bubbles: true }));
      emojiPicker.hidden = true;
    });
  });

  document.addEventListener("click", (event) => {
    if (!emojiPicker.hidden && !emojiPicker.contains(event.target) && !event.target.closest("#emoji-toggle")) {
      emojiPicker.hidden = true;
    }
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput.focus();
    }
  });

  document.querySelector(".self-avatar").addEventListener("error", (event) => {
    event.currentTarget.hidden = true;
  });

  render();
})();
