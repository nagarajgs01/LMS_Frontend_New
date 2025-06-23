import MessageItem from './MessageItem';

const MessageList = ({ messages }) => {
    return (
        <div className="space-y-4">
            {messages.map((msg) => (
            <MessageItem key={msg.id} message={msg} />
            ))}
      </div>
    );
};

export default MessageList;