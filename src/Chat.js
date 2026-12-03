import { useState } from "react";
import { Link } from "react-router-dom";
import { getJsonItem, usersStorageKey } from "./mockdata/MockDataStorage";
import { useDemoAuth } from "./DemoAuth";

import BackButton from "./BackButton";
import Icon from "./Icon";
import "./cssfiles/chat.css";
const messageKey = "resonate.messages.v1";
function readMessages() {
  try {
    const stored = JSON.parse(localStorage.getItem(messageKey));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}
export default function Chat() {
  const { session } = useDemoAuth();
  return (
    <main className="shared-chat-page">
      <BackButton to="/" label="Back to home" />
      {session ? (
        <ChatInbox key={session.id} session={session} />
      ) : (
        <section className="chat-guest">
          <h1>Messages</h1>
          <p>Log in to start a conversation with another listener.</p>
          <Link to="/login?next=%2Fchat">Log in</Link>
        </section>
      )}
    </main>
  );
}
function ChatInbox({ session }) {
  const profiles = getJsonItem(usersStorageKey)
    .map((user) => ({ ...user, id: user.id || user.username }))
    .filter((user) => user.id && user.id !== session.id);
  const [recipient, setRecipient] = useState("");
  const [messages, setMessages] = useState(readMessages);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const selected = profiles.find((user) => user.id === recipient);
  const conversation = messages.filter(
    (message) =>
      (message.sender_id === session.id &&
        message.recipient_id === recipient) ||
      (message.sender_id === recipient && message.recipient_id === session.id),
  );
  const contacts = profiles.filter(
    (user) =>
      messages.some(
        (message) =>
          (message.sender_id === user.id &&
            message.recipient_id === session.id) ||
          (message.recipient_id === user.id &&
            message.sender_id === session.id),
      ) || user.id === recipient,
  );
  function send(event) {
    event.preventDefault();
    if (!text.trim() || !selected) return;
    try {
      const next = [
        ...readMessages(),
        {
          id: crypto.randomUUID(),
          sender_id: session.id,
          recipient_id: recipient,
          body: text.trim(),
          created_at: new Date().toISOString(),
        },
      ];
      localStorage.setItem(messageKey, JSON.stringify(next));
      setMessages(next);
      setText("");
      setError("");
    } catch {
      setError(
        "Could not save your message. Check browser storage and try again.",
      );
    }
  }
  return (
    <section className="shared-inbox">
      <aside>
        <h1>Messages</h1>
        <label htmlFor="chat-person">Start a conversation</label>
        <select
          id="chat-person"
          value={recipient}
          onChange={(event) => {
            setRecipient(event.target.value);
            setText("");
          }}
        >
          <option value="">Choose a listener</option>
          {profiles.map((user) => (
            <option key={user.id} value={user.id}>
              {user.displayname} (@{user.username})
            </option>
          ))}
        </select>
        <div className="shared-contacts">
          {contacts.map((user) => {
            const last = messages
              .filter(
                (message) =>
                  (message.sender_id === user.id &&
                    message.recipient_id === session.id) ||
                  (message.recipient_id === user.id &&
                    message.sender_id === session.id),
              )
              .at(-1);
            return (
              <button
                key={user.id}
                aria-pressed={recipient === user.id}
                onClick={() => {
                  setRecipient(user.id);
                  setText("");
                }}
              >
                <strong>{user.displayname}</strong>
                <span>{last?.body || "Start a conversation"}</span>
              </button>
            );
          })}
        </div>
      </aside>
      <div className="shared-conversation">
        {selected ? (
          <>
            <header>
              <Icon name="user" />
              <div>
                <h2>{selected.displayname}</h2>
                <span>@{selected.username}</span>
              </div>
            </header>
            <ol aria-label={`Conversation with ${selected.displayname}`}>
              {conversation.length === 0 && (
                <li className="chat-empty">
                  Say hello to {selected.displayname}.
                </li>
              )}
              {conversation.map((message) => (
                <li
                  key={message.id}
                  className={
                    message.sender_id === session.id
                      ? "chat-bubble mine"
                      : "chat-bubble"
                  }
                >
                  <span>
                    {message.sender_id === session.id
                      ? "You"
                      : selected.displayname}
                  </span>
                  <p>{message.body}</p>
                  <time dateTime={message.created_at}>
                    {new Date(message.created_at).toLocaleString([], {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </li>
              ))}
            </ol>
            <form onSubmit={send}>
              <input
                aria-label={`Message ${selected.displayname}`}
                placeholder="Write a message…"
                value={text}
                maxLength={5000}
                onChange={(event) => setText(event.target.value)}
              />
              <button
                type="submit"
                disabled={!text.trim()}
                aria-label="Send message"
              >
                <Icon name="arrow" />
              </button>
            </form>
          </>
        ) : (
          <div className="chat-empty">
            <Icon name="chat" size={36} />
            <h2>Your next conversation starts here.</h2>
            <p>Choose a listener to send a private message.</p>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  );
}
