import React, { useState } from 'react';

const MessageItem = ({ message }) => {
  const [showActions, setShowActions] = useState(false);

  return (
    <div 
      className="relative p-3 hover:bg-gray-100 rounded transition flex items-start gap-3"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar */}
      <img 
        src={message.avatarUrl ? message.avatarUrl : '/icons/default_avatar.jpg'}
        alt="avatar" 
        className="w-10 h-10 rounded-full object-cover"
      />

      <div className="flex flex-col">
        {/* Sender and timestamp */}
        <div className="flex items-center gap-2">
          <span className="text-blue-600">{message.sender}</span>
          <span className="text-sm text-gray-400">{message.time}</span>
        </div>

        {/* Message content */}
        <div className="mt-1 whitespace-pre-wrap">{message.content}</div>

        {/* File attachment */}
        {message.file && (
          <div className="mt-2 flex items-center gap-2 p-2 border border-gray-300 rounded bg-gray-50">
            <div className="text-red-500 font-bold">.PDF</div>
            <div>{message.file.name} ({message.file.size})</div>
          </div>
        )}

        {/* Reactions */}
        {message.reactions && (
          <div className="flex items-center gap-2 mt-2">
            {message.reactions.map((reaction, index) => (
              <div key={index} className="flex items-center bg-white border border-gray-300 rounded px-2 py-1 text-sm">
                {reaction.emoji} <span className="ml-1">{reaction.count}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hover action menu */}
      {showActions && (
        <div className="absolute top-2 right-2">
          <div className="bg-white border shadow rounded w-40">
            <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">Reply</button>
            <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">Forward</button>
            <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">Create Thread</button>
            <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">Copy Text</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MessageItem;