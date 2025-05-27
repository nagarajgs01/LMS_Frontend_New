import { useState } from 'react';
import { Maximize2, Clock, FolderOpen, Users } from 'lucide-react';

export default function NewPostModal({ open, onClose }) {
  const [content, setContent] = useState("In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach programming here on Khan Academy, and how we think you can learn the most.\nNormally, we teach on Khan Academy using videos, but here in programming land, we teach with something we call \"talk-throughs\". A talk-through is like a video, but it's actually interactive- you can pause at any time if you want to play with the code yourself, and you can spin-off if you want to make your own version of what we made. Here's an animated GIF of a talk-through (there will be sound in the actual talk-throughs!):");
  const [charCount, setCharCount] = useState(0);

  const handleContentChange = (e) => {
    const newContent = e.target.value;
    setContent(newContent);
    setCharCount(newContent.length);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm" onClick={onClose}>
      <div className="flex flex-col bg-white rounded-lg shadow-lg w-full max-w-4xl mx-auto overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6">
        <h1 className="font-inter text-[28px] leading-[36px] tracking-[0%] text-[#2D3748]">
          New Post
        </h1>

          <button className="text-gray-400 hover:text-gray-600 ml-4" aria-label="Expand">
            <Maximize2 size={20} />
          </button>
        </div>

        <div className="p-6 ml-16">
          <div className="mb-8">
            <input 
              type="text" 
              className="w-full text-3xl text-gray-600 border-none outline-none" 
              defaultValue="Intro to JS: Drawing & Animation"
              placeholder="Title" 
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center">
              <div className="w-40 flex items-center text-gray-400">
                <span className="mr-2 flex items-center">
                  <img src="/icons/posts/post_type.png" alt="Post Type" className="w-4 h-4" />
                </span>
                <span className="text-sm">Post Type</span>
              </div>
              <div className="text-sm ml-18 text-500 font-medium">Question</div>
            </div>

            <div className="flex items-center">
              <div className="w-40 flex items-center text-gray-400">
                <span className="mr-2 flex items-center">
                  <img src="/icons/posts/clock.png" alt="Release time" className="w-4 h-4" />
                </span>
                <span className="text-sm">Release time</span>
              </div>
              <div className="text-sm text-gray-800 font-medium ml-18">2025/04/18 13:00pm</div>
            </div>

            <div className="flex items-center">
              <div className="w-40 flex items-center text-gray-400">
                <span className="mr-2 flex items-center">
                  <img src="/icons/posts/select_folder.png" alt="Select Folder(s)" className="w-4 h-4" />
                </span>
                <span className="text-sm">Select Folder(s)</span>
              </div>
              <div className="text-sm bg-gray-200 text-gray-800 px-1.5 py-1 ml-18 rounded">Homework</div>
            </div>

            <div className="flex items-center">
              <div className="w-40 flex items-center text-gray-400">
                <span className="mr-2 flex items-center">
                  <img src="/icons/posts/post_to.png" alt="Post To" className="w-4 h-4" />
                </span>
                <span className="text-sm">Post To</span>
              </div>
              <div className="text-sm text-gray-800 font-medium ml-18" >Entire Class</div>
            </div>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-6">
            <div className="flex items-center mb-2 text-gray-500">
              <button className="mr-2 p-1 hover:bg-gray-100 rounded">
                <span className="text-xl">+</span>
              </button>
              <button className="p-1 hover:bg-gray-100 rounded">
                <span className="font-bold">:</span>
              </button>
            </div>
            <textarea
              className="w-full h-40 border-none outline-none resize-none"
              value={content}
              onChange={handleContentChange}
            ></textarea>
            <div className="text-right text-gray-400">
              {charCount}/400
            </div>
          </div>
        </div>
        <div className="flex justify-end p-6 bg-gray-50 border-t border-gray-200">
          <button className="border border-gray-300 text-gray-600 px-6 py-2 rounded-md flex items-center mr-3">
            <span className="mr-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            </span>
            Publish
          </button>
          <button className="bg-[#566FE8] hover:bg-blue-600 text-white px-8 py-2 rounded-md" onClick={onClose}>
            Publish
          </button>
        </div>
      </div>
    </div>
  );
}