import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cloud, checked } from "./CloudClient";
import { useDemoAuth } from "./DemoAuth";
import { useSharedVersion } from "./SharedData";
import BackButton from "./BackButton";
import Icon from "./Icon";
import "./cssfiles/chat.css";
export default function Chat() {
  const { session } = useDemoAuth();
  return (
    <main className="shared-chat-page">
      <BackButton to="/" label="Back to home" />
      {session && cloud ? (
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
  useSharedVersion();
  const profiles = JSON.parse(
    localStorage.getItem("resonate.users") || "[]",
  ).filter((user) => user.id !== session.id);
  const [recipient, setRecipient] = useState("");
  const [messages, setMessages] = useState([]),
    [text, setText] = useState(""),
    [error, setError] = useState(""),
    [sending, setSending] = useState(false);
  async function load() {
    const data = checked(
      await cloud
        .from("messages")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(1000),
    );
    setMessages(data);
  }
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const data = checked(
          await cloud
            .from("messages")
            .select("*")
            .order("created_at", { ascending: true })
            .limit(1000),
        );
        if (active) setMessages(data);
      } catch (failure) {
        if (active) setError(failure.message);
      }
    }
    refresh();
    const timer = setInterval(refresh, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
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
          message.sender_id === user.id || message.recipient_id === user.id,
      ) || user.id === recipient,
  );
  async function send(event) {
    event.preventDefault();
    if (!text.trim() || !recipient || sending) return;
    setSending(true);
    setError("");
    try {
      checked(
        await cloud
          .from("messages")
          .insert({
            sender_id: session.id,
            recipient_id: recipient,
            body: text.trim(),
          }),
      );
      setText("");
      await load();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSending(false);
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
                  message.sender_id === user.id ||
                  message.recipient_id === user.id,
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
                disabled={!text.trim() || sending}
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
