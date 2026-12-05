import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import Select from "react-select";
import "./cssfiles/chat.css";
import { formatTimeAgo, formatTimeAgoOrDate } from "./Functions";
import { useDemoAuth } from "./DemoAuth";
import { getJsonItem, setJsonItem, chatsStorageKey, usersStorageKey } from "./mockdata/MockDataStorage";


function Chat() {
  const [typedMessage, setTypedMessage] = useState("");
  const [newChat, setNewChat] = useState(false);
  const [newChatUsername, setNewChatUsername] = useState(null);
  const [firstNewChat, setFirstNewChat] = useState(true);
  const { session } = useDemoAuth();
  
  const users = getJsonItem(usersStorageKey);
  const sessionUser = users.find(u => u.id === session?.id);

  const chats = getJsonItem(chatsStorageKey);
  const showChats = chats.filter(c => c.usernames.includes(sessionUser?.username));
  const showChatUsernames = new Set(showChats.map(c => c.usernames).flat());
  if (newChat) {
    showChats.unshift({
      newChat: true,
      usernames: [sessionUser?.username, "New Chat"],
      messages: []
    });
  }
  const { hash } = useLocation();
  const hashChatIndex = showChats.findIndex(c => c.usernames.includes(hash.substring(1)));
  const [chatIndex, updateChatIndex] = useState(hashChatIndex !== -1 ? hashChatIndex : 0);
  useEffect(() => {
    if (firstNewChat) {
      return;
    }
    if (!newChat && chatIndex > 0) {
      updateChatIndex(chatIndex-1);
    }
    if (!newChat) {
      setNewChatUsername("");
    }
  }, [newChat]);

  const newChatOptions = (sessionUser?.collections?.followedUsers || []).map(uid => {
    const user = users.find(u => u.id === uid);
    return { label: user.username, value: user.username };
  }).filter(o => !showChatUsernames.has(o.value));

  function sendMessage() {
    if (!typedMessage.trim()) {
      return;
    }
    let tempChatIndex = chatIndex;
    if (newChat) {
      if (users.find(u => u.username === newChatUsername.value) === undefined) {
        return;
      }
      chats.unshift({
        usernames: [sessionUser.username, newChatUsername.value],
        messages: []
      });
      updateChatIndex(0);
      tempChatIndex = 0;
      setNewChat(false);
    }
    chats[tempChatIndex].messages.unshift({
      from: sessionUser.username,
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
              const otherUsername = chat.usernames[0] === sessionUser.username ? chat.usernames[1] : chat.usernames[0];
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
                    : <p class="chatButtonMessage">{lastMessage.from === sessionUser.username ? "You" : otherUsername}: {lastMessage.message.substring(0, 80)}</p>
                  }
                </button>
              );
            })}
          </div>
          <button id="chatNewButton" onClick={() => {setNewChat(true); setFirstNewChat(false);}}>
            New Chat
          </button>
        </div>
        <div id="chatRight">
          <div id="chatMessages">
            {(() => {
              if (newChat) {
                return null;
              }
              const otherUsername = chats[chatIndex].usernames[0] === sessionUser.username ? chats[chatIndex].usernames[1] : chats[chatIndex].usernames[0];
              const messages = chats[chatIndex].messages;
              const messagesRender = [];
              for (let i=0; i<messages.length; i++) {
                const message = messages[i];
                const messageStyle = {
                  alignSelf: message.from === sessionUser.username ? "flex-end" : "flex-start",
                  alignItems: message.from === sessionUser.username ? "flex-end" : "flex-start"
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
                      {message.from === sessionUser.username ? "You" : otherUsername}
                    </span>
                  );
                }
              }
              return messagesRender;
            })()}
            {
              newChat
              ? newChatOptions.length === 0
                ? <span>You're already chatting with all the users you follow.</span>
                : <Select
                    options={newChatOptions}
                    value={newChatUsername}
                    onChange={setNewChatUsername}
                    menuPortalTarget={document.body}
                    styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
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
