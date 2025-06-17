import { useState, useRef, useEffect } from 'react';
import { CHAT_SECTION_MAP } from '../../constants/chatSectionMap';
import CreateGroupModal from './creategroupmodal'; 
import AutoAssignModal from './AutoAssignModal';

export default function SidebarList({ setSelectedChatSection, setSelectedChatSectionParams }) {
  const [selected, setSelected] = useState(CHAT_SECTION_MAP['ai'].id);
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const [showAutoAssign, setShowAutoAssign] = useState(false);


  const handleOpenAutoAssign = () => {
    setIsCreateGroupModalOpen(false);
    setShowAutoAssign(true);
  };

  
  const handleCloseAutoAssign = () => {
    setShowAutoAssign(false);
    setIsCreateGroupModalOpen(true);
  };
  
  const handleAutoAssignComplete = () => {
    setShowAutoAssign(false);
    // Optionally close everything or return to create group
  };

  return (
    <div className="w-72 p-0 space-y-[6px] text-sm text-[#1E293B] mt-[-10px]">

      {/* Chat AI and Announcement */}
      {['ai'].map((key) => (
        <Item
          type={CHAT_SECTION_MAP[key].id}
          id={CHAT_SECTION_MAP[key].id}
          key={CHAT_SECTION_MAP[key].id}
          icon={CHAT_SECTION_MAP[key].icon}
          label={CHAT_SECTION_MAP[key].title}
          selected={selected}
          setSelected={setSelected}
          setSelectedChatSection={setSelectedChatSection}
          setSelectedChatSectionParams={setSelectedChatSectionParams}
        />
      ))}
      {/* Announcement */}
      {['announcement'].map((key) => (
        <Item2
          type={CHAT_SECTION_MAP[key].id}
          id={CHAT_SECTION_MAP[key].id}
          key={CHAT_SECTION_MAP[key].id}
          icon={CHAT_SECTION_MAP[key].icon}
          label={CHAT_SECTION_MAP[key].title}
          selected={selected}
          setSelected={setSelected}
          setSelectedChatSection={setSelectedChatSection}
          setSelectedChatSectionParams={setSelectedChatSectionParams}
        />
      ))}

      {/* Friends */}
      {['friends'].map((key) => (
        <Item
          type={CHAT_SECTION_MAP[key].id}
          id={CHAT_SECTION_MAP[key].id}
          key={CHAT_SECTION_MAP[key].id}
          icon={CHAT_SECTION_MAP[key].icon}
          label={CHAT_SECTION_MAP[key].title}
          selected={selected}
          setSelected={setSelected}
          setSelectedChatSection={setSelectedChatSection}
          setSelectedChatSectionParams={setSelectedChatSectionParams}
        />
      ))}

      <hr className="border-t border-[rgba(203,213,224,1)] my-2" />

      {/* Course Group */}
      <Section title={CHAT_SECTION_MAP['courseGroup'].title} addIcon>
        {["[CS01]Computer Science...", "[CS02]Computer Science...", "[CS03]Computer Science..."].map((label, i) => (
          <Item
            id={`${CHAT_SECTION_MAP['courseGroup'].id}-${i}`}
            key={`${CHAT_SECTION_MAP['courseGroup'].id}-${i}`}
            type={`${CHAT_SECTION_MAP['courseGroup'].id}`}
            icon={CHAT_SECTION_MAP['courseGroup'].icon}
            label={label}
            selected={selected}
            setSelected={setSelected}
            setSelectedChatSection={setSelectedChatSection}
            setSelectedChatSectionParams={setSelectedChatSectionParams}
            label_param={label}
          />
        ))}
      </Section>
      {/* Group Messages */}
      <Section 
        title={CHAT_SECTION_MAP['groupMessages'].title} 
        addIcon
        onCreateGroup={() => setIsCreateGroupModalOpen(true)}
      >
        {["Homework Group-A", "Paper Group-B", "Alpha"].map((label, i) => (
          <Item
            id={`${CHAT_SECTION_MAP['groupMessages'].id}-${i}`}
            key={`${CHAT_SECTION_MAP['groupMessages'].id}-${i}`}
            type={`${CHAT_SECTION_MAP['groupMessages'].id}`}
            icon={CHAT_SECTION_MAP['groupMessages'].icon}
            label={label}
            selected={selected}
            setSelected={setSelected}
            setSelectedChatSection={setSelectedChatSection}
            setSelectedChatSectionParams={setSelectedChatSectionParams}
            label_param={label}
          />
        ))}
      </Section>
      {/* Topic Classification */}
      <Section title={CHAT_SECTION_MAP['topicClassification'].title} addIcon>
        {["Homework Group-A", "Paper Group-B", "Alpha"].map((label, i) => (
          <Item
            id={`${CHAT_SECTION_MAP['topicClassification'].id}-${i}`}
            key={`${CHAT_SECTION_MAP['topicClassification'].id}-${i}`}
            type={`${CHAT_SECTION_MAP['topicClassification'].id}`}
            icon={CHAT_SECTION_MAP['topicClassification'].icon}
            label={label}
            selected={selected}
            setSelected={setSelected}
            setSelectedChatSection={setSelectedChatSection}
            setSelectedChatSectionParams={setSelectedChatSectionParams}
            label_param={label}
          />
        ))}
      </Section>
      {/* Post */}
      <Section title={CHAT_SECTION_MAP['post'].title}>
        <Item
          id={`${CHAT_SECTION_MAP['post'].id}-0`}
          key={`${CHAT_SECTION_MAP['post'].id}-0`}
          type={`${CHAT_SECTION_MAP['post'].id}`}
          icon={CHAT_SECTION_MAP['post'].icon}
          label="[CS01]Computer Science..."
          selected={selected}
          setSelected={setSelected}
          setSelectedChatSection={setSelectedChatSection}
          setSelectedChatSectionParams={setSelectedChatSectionParams}
          label_param="[CS01]Computer Science..."
        />
      </Section>

      <CreateGroupModal 
          isOpen={isCreateGroupModalOpen} 
          onClose={() => setIsCreateGroupModalOpen(false)}
          onOpenAutoAssign={handleOpenAutoAssign}
      />

      <AutoAssignModal 
          isOpen={showAutoAssign} 
          onClose={handleCloseAutoAssign}
          onAssign={handleAutoAssignComplete}
      />
    </div>
  );
}

// Section Title Component
function Section({ title, children, addIcon = false, onCreateGroup}) {
  // Define menu items per section title
  const dropdownRef = useRef(null);
  const menuItems =
    title === 'Course Group'
      ? [
        { label: 'Create Course' },
        { label: 'Invite to' },
        { label: 'Copy Link' },
        { label: 'Disband group' },
      ]
      : title === 'Group Messages'
        ? [
          { label: 'Create Group', onClick: onCreateGroup},
          { label: 'Invite to' },
          { label: 'Copy Link' },
        ]
        : [];

  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownRef]);

  return (
    <div>
      <div className="flex items-center justify-between text-xs font-medium text-gray-500 mb-1">
        <div className="flex items-center">
          <span className="ml-3">{title}</span>
          <img src="/icons/chat/sidebar-arrow-down.png" className="ml-1" alt="Arrow Down" />
        </div>
        {addIcon && (
          <div className="relative">
            <button
              className="text-gray-400 mr-4 cursor-pointer hover:text-black text-sm"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              +
            </button>
            {menuOpen && menuItems.length > 0 && <DropdownMenu items={menuItems} className="left-[28px] top-[-8px]" dropdownRef={dropdownRef} setMenuOpen={setMenuOpen} />}
          </div>
        )}
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function DropdownMenu({ items = [], dropdownRef , setMenuOpen }) {
  return (
    <div className={`absolute mt-2 w-40 bg-white rounded-xl shadow-lg border border-[rgba(203,213,224,1)] z-50`} ref={dropdownRef}>
      {items.map(({ label, onClick }, idx) => (
        <div
          key={idx}
          onClick={() => {
            if (onClick) onClick();
            setMenuOpen(false);
          }}
          className={`px-4 py-2 text-sm cursor-pointer hover:bg-gray-100
            ${idx === 0 ? 'rounded-t-xl' : ''}
            ${idx === items.length - 1 ? 'rounded-b-xl' : ''}`}
        >
          {label}
        </div>
      ))}
    </div>
  );
}

// List Item Component with click highlighting
function Item({ id, type, icon, label, selected, setSelected, setSelectedChatSection, setSelectedChatSectionParams, label_param = null }) {
  const isSelected = selected === id;
  return (
    <div
      className={`flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-[rgba(226,232,240,1)]' : 'hover:bg-[rgba(226,232,240,1)]'
        }`}
      onClick={() => { setSelected(id); setSelectedChatSection(type); setSelectedChatSectionParams({ 'label': label_param }); }}
    >
      <img src={icon} className="w-4 h-4" alt="" />
      <span className="truncate">{label}</span>
    </div>
  );
}

function Item2({ id, type, icon, label, selected, setSelected, setSelectedChatSection, setSelectedChatSectionParams, label_param = null }) {
  const isSelected = selected === id;
  return (
    <div
      className={`flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-[rgba(226,232,240,1)]' : 'hover:bg-[rgba(226,232,240,1)]'
        }`}
      onClick={() => {
        console.log("pop up")
        setSelected(id);
        setSelectedChatSection(type);
        setSelectedChatSectionParams({ label: label_param });
      }}
    >
      <img src={icon} className="w-4 h-4" alt="" />
      <span className="truncate">{label}</span>
    </div>
  );
}