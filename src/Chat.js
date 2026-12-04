import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Select from "react-select";
import "./cssfiles/chat.css";
import { formatTimeAgo, formatTimeAgoOrDate } from "./Functions";
import { useDemoAuth } from "./DemoAuth";
import { getJsonItem, setJsonItem, chatsStorageKey, usersStorageKey } from "./mockdata/MockDataStorage";


function Chat() {
  const [chatIndex, updateChatIndex] = useState(0);
  const [typedMessage, setTypedMessage] = useState("");
  const [newChat, setNewChat] = useState(false);
  const [newChatUsername, setNewChatUsername] = useState("");
  const { session } = useDemoAuth();

  const chats = getJsonItem(chatsStorageKey);
  const showChats = chats.filter(c => c.usernames.includes(session?.username));
  if (newChat) {
    showChats.unshift({
      newChat: true,
      usernames: [session?.username, "New Chat"],
      messages: []
    });
  }
  useEffect(() => {
    if (!newChat && chatIndex > 0) {
      updateChatIndex(chatIndex-1);
    }
    if (!newChat) {
      setNewChatUsername("");
    }
  }, [newChat]);
  
  const users = getJsonItem(usersStorageKey);
  const newChatOptions = session.collections.followedUsers.map(uid => {
    const user = users.find(u => u.id === uid);
    return { label: user.username, value: user.username };
  })

  function sendMessage() {
    if (!typedMessage.trim()) {
      return;
    }
    chats[chatIndex].messages.unshift({
      from: session.username,
      message: typedMessage.trim(),
      time: Date.now()
    });
    setJsonItem(chatsStorageKey, chats);
    setNewChat(false);
    setTypedMessage("");
  }

  return (
    session === null
    ? <main className="shared-chat-page">
        <section className="chat-guest">
          <h1>Messages</h1>
          <p>Log in to start a conversation with another listener.</p>
          <Link to="/login?next=%2Fchat">Log in</Link>
        </section>
      </main>
    : <div id="chatRoot">
        <div id="chatLeft">
          <div id="chatList">
            {showChats.map((chat, index) => {
              const lastMessage = chat.messages.at(0);
              const otherUsername = chat.usernames[0] === session.username ? chat.usernames[1] : chat.usernames[0];
              return (
                <button
                  className={`chatButton ${chatIndex === index ? "chatButtonActive" : ""}`}
                  key={index}
                  onClick={() => {setNewChat(false); updateChatIndex(index);}}
                >
                  <div class="chatButtonHeaderRow">
                    <span class="chatButtonName">{otherUsername}</span>
                    <span class="chatButtonTime">{chat.newChat ? null : formatTimeAgo(lastMessage.time)}</span>
                  </div>
                  {
                    chat.newChat
                    ? null
                    : <p class="chatButtonMessage">{lastMessage.from === session.username ? "You" : otherUsername}: {lastMessage.message.substring(0, 80)}</p>
                  }
                </button>
              );
            })}
          </div>
          <button id="chatNewButton" onClick={() => setNewChat(true)}>
            New Chat
          </button>
        </div>
        <div id="chatRight">
          <div id="chatMessages">
            {(() => {
              if (newChat) {
                return null;
              }
              const otherUsername = chats[chatIndex].usernames[0] === session.username ? chats[chatIndex].usernames[1] : chats[chatIndex].usernames[0];
              const messages = chats[chatIndex].messages;
              const messagesRender = [];
              for (let i=0; i<messages.length; i++) {
                const message = messages[i];
                const messageStyle = {
                  alignSelf: message.from === session.username ? "flex-end" : "flex-start",
                  alignItems: message.from === session.username ? "flex-end" : "flex-start"
                };
                messagesRender.push(
                  <div class="chatMessage" style={messageStyle}>
                    <span>{formatTimeAgoOrDate(message.time)}</span>
                    <p>{message.message}</p>
                  </div>
                );
                if (messages[i+1]?.from !== message.from) {
                  messagesRender.push(
                    <span class="chatMessageSender" style={messageStyle}>
                      {message.from === session.username ? "You" : otherUsername}
                    </span>
                  );
                }
              }
              return messagesRender;
            })()}
            {
              newChat
              ? <Select
                  options={newChatOptions}
                  value={newChatUsername}
                  onChange={setNewChatUsername}
                />
              : null
            }
          </div>
          <div id="messageReplyRow">
            <input
              type="text"
              placeholder="Type your message"
              value={typedMessage}
              onChange={(event) => {setTypedMessage(event.target.value)}}
              onKeyDown={(event) => {if (event.key === "Enter") {sendMessage();}}}
            />
            <button class="iconButton" onClick={sendMessage}>
              <img width="24" height="24" src="https://img.icons8.com/material-outlined/24/sent.png" alt="send message"/>
            </button>
          </div>
        </div>
      </div>
  )
}


export default Chat;
