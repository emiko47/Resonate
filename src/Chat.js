import { useState } from "react";
import "./cssfiles/chat.css";
import { formatTimeAgo, formatTimeAgoOrDate } from "./Functions";
import { getJsonItem, setJsonItem, chatsStorageKey } from "./mockdata/MockDataStorage";


const TEMP_username = "sebastian-rap";


function Chat() {
  const [chatIndex, updateChatIndex] = useState(0);
  const [typedMessage, setTypedMessage] = useState("");

  const chats = getJsonItem(chatsStorageKey);
  const showChats = chats.filter(c => c.usernames.includes(TEMP_username));

  function sendMessage() {
    chats[chatIndex].messages.unshift({
      from: TEMP_username,
      message: typedMessage,
      time: Date.now()
    });
    setJsonItem(chatsStorageKey, chats);
    setTypedMessage("");
  }

  return (
    <div id="chatRoot">
      <div id="chatLeft">
        <div id="chatList">
          {showChats.map((chat, index) => {
            const lastMessage = chat.messages.at(0);
            const otherUsername = chat.usernames[0] === TEMP_username ? chat.usernames[1] : chat.usernames[0];
            return (
              <button
                className={`chatButton ${chatIndex === index ? "chatButtonActive" : ""}`}
                key={index}
                onClick={() => updateChatIndex(index)}
              >
                <div class="chatButtonHeaderRow">
                  <span class="chatButtonName">{otherUsername}</span>
                  <span class="chatButtonTime">{formatTimeAgo(lastMessage.time)}</span>
                </div>
                <p class="chatButtonMessage">{lastMessage.from === TEMP_username ? "You" : otherUsername}: {lastMessage.message.substring(0, 80)}</p>
              </button>
            );
          })}
        </div>
        <button id="chatNewButton">
          New Chat
        </button>
      </div>
      <div id="chatRight">
        <div id="chatMessages">
          {(() => {
            const otherUsername = chats[chatIndex].usernames[0] === TEMP_username ? chats[chatIndex].usernames[1] : chats[chatIndex].usernames[0];
            const messages = chats[chatIndex].messages;
            const messagesRender = [];
            for (let i=0; i<messages.length; i++) {
              const message = messages[i];
              const messageStyle = {
                alignSelf: message.from === TEMP_username ? "flex-end" : "flex-start",
                alignItems: message.from === TEMP_username ? "flex-end" : "flex-start"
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
                    {message.from === TEMP_username ? "You" : otherUsername}
                  </span>
                );
              }
            }
            return messagesRender;
          })()}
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
