// import { useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { getAllConversations } from '../services/chats';

// const POLL_INTERVAL = 9000; // 9s

// export function useMessageNotifications(currentUser, toast) {
//   const navigate = useNavigate();
//   const lastSeenRef = useRef({});   // conversation id -> last message key seen
//   const initializedRef = useRef(false);

//   useEffect(() => {
//     if (!currentUser) return;
//     let cancelled = false;

//     const check = async () => {
//       try {
//         const conversations = await getAllConversations();
//         if (cancelled || !Array.isArray(conversations)) return;

//         // First load: just record current state, don't toast for old messages
//         if (!initializedRef.current) {
//           conversations.forEach(c => {
//             lastSeenRef.current[c.id] = c.lastMessageObj?.id ?? c.lastMessageAt;
//           });
//           initializedRef.current = true;
//           return;
//         }

//         conversations.forEach(c => {
//           if (!c.lastMessage) return;

//           const key = c.lastMessageObj?.id ?? c.lastMessageAt;
//           const isNew = key !== lastSeenRef.current[c.id];
//           const senderId = c.lastMessageObj?.senderId;
//           const isFromOther = senderId !== undefined && senderId !== currentUser.id;

//           if (isNew && isFromOther) {
//             toast.message({
//               title: c.otherUsername || c.otherUserName || c.otherName || 'New message',
//               message: c.lastMessage,
//               avatar: c.otherProfilePicture,
//               onClick: () => navigate(`/messages/${c.id}`),
//             });
//           }
//           lastSeenRef.current[c.id] = key;
//         });
//       } catch (err) {
//         console.error('[messageNotifications] poll failed:', err);
//       }
//     };

//     check();
//     const interval = setInterval(check, POLL_INTERVAL);
//     return () => { cancelled = true; clearInterval(interval); };
//   }, [currentUser?.id]);
// }

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllConversations } from '../services/chats';

const POLL_INTERVAL = 9000; // 9s

export function useMessageNotifications(currentUser, toast) {
  const navigate = useNavigate();
  const lastSeenRef = useRef({});
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!currentUser) return;
    let cancelled = false;

    const check = async () => {
      try {
        const conversations = await getAllConversations();
        if (cancelled || !Array.isArray(conversations)) return;

        if (!initializedRef.current) {
          console.log('[msgNotif] FIRST conversation sample:', conversations[0]);
          console.log('[msgNotif] lastMessageObj keys:', Object.keys(conversations[0]?.lastMessageObj || {}));
          conversations.forEach(c => {
            lastSeenRef.current[c.id] = c.lastMessageObj?.id ?? c.lastMessageAt;
          });
          initializedRef.current = true;
          console.log('[msgNotif] baseline set:', lastSeenRef.current);
          return;
        }

        conversations.forEach(c => {
          if (!c.lastMessage) return;

          const key = c.lastMessageObj?.id ?? c.lastMessageAt;
          const isNew = key !== lastSeenRef.current[c.id];
          const senderId = c.lastMessageObj?.senderId;
          const isFromOther = senderId !== undefined && senderId !== currentUser.id;

          console.log(`[msgNotif] conv ${c.id}:`, {
            key,
            previousKey: lastSeenRef.current[c.id],
            isNew,
            senderId,
            currentUserId: currentUser.id,
            isFromOther,
            willToast: isNew && isFromOther,
          });

          if (isNew && isFromOther) {
            toast.message({
              title: c.otherFullName || c.otherUsername || c.otherUserName || c.otherName || 'New message',
              message: c.lastMessage,
              avatar: c.otherProfilePicture,
              onClick: () => navigate(`/messages/${c.id}`),
            });
          }
          lastSeenRef.current[c.id] = key;
        });
      } catch (err) {
        console.error('[msgNotif] poll failed:', err);
      }
    };

    check();
    const interval = setInterval(check, POLL_INTERVAL);
    return () => { cancelled = true; clearInterval(interval); };
  }, [currentUser?.id]);
}