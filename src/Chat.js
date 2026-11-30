import { useState } from "react";
import "./cssfiles/chat.css";
import { formatTimeAgo, formatTimeAgoOrDate } from "./Functions";
import { getJsonItem, setJsonItem, chatsStorageKey } from "./mockdata/MockDataStorage";


function Chat() {
  const [chatIndex, updateChatIndex] = useState(0);
  const [typedMessage, setTypedMessage] = useState("");

  const chats = getJsonItem(chatsStorageKey);

  function sendMessage() {
    chats[chatIndex].messages.unshift({
      direction: "out",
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
          {chats.map((chat, index) => {
            const lastMessage = chat.messages.at(-1);
            return (
              <button class="chatButton" key={index} onClick={() => updateChatIndex(index)}>
                <div class="chatButtonHeaderRow">
                  <span class="chatButtonName">{chat.username}</span>
                  <span class="chatButtonTime">{formatTimeAgo(lastMessage.time)}</span>
                </div>
                <p class="chatButtonMessage">{lastMessage.direction === "in" ? chat.username : "You"}: {lastMessage.message.substring(0, 80)}</p>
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
            const messages = chats[chatIndex].messages;
            const messagesRender = [];
            for (let i=0; i<messages.length; i++) {
              const message = messages[i];
              const messageStyle = {
                alignSelf: message.direction === "in" ? "flex-start" : "flex-end",
                alignItems: message.direction === "in" ? "flex-start" : "flex-end"
              };
              messagesRender.push(
                <div class="chatMessage" style={messageStyle}>
                  <span>{formatTimeAgoOrDate(message.time)}</span>
                  <p>{message.message}</p>
                </div>
              );
              if (messages[i+1]?.direction !== message.direction) {
                messagesRender.push(
                  <span class="chatMessageSender" style={messageStyle}>
                    {message.direction === "in" ? chats[chatIndex].username : "You"}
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
