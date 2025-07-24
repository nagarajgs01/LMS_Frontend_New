import { useEffect } from "react";

export default function useOutsideClick(ref, handler) {
  useEffect(() => {
    const listener = (event) => {
      // ref가 존재하고, 클릭한 요소가 ref 내부에 없을 경우
      if (!ref.current || ref.current.contains(event.target)) {
        return;
      }
      handler(event); // 외부 클릭 감지
    };

    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, handler]);
}