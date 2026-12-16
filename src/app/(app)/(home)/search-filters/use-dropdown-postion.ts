import { RefObject } from "react";

const useDropdownPostion = (ref: RefObject<HTMLDivElement | null>) => {
  const getDropdownPostion = () => {
    if (!ref.current) return { top: 0, left: 0 };

    const rect = ref.current.getBoundingClientRect();
    const dropdownWidth = 240; // w-60

    let left = rect.left;
    // off the right edge: align to the button's right side
    if (left + dropdownWidth > window.innerWidth) {
      left = rect.right - dropdownWidth;
    }
    // off the left edge
    if (left < 16) left = 16;

    return { top: rect.bottom, left };
  };

  return { getDropdownPostion };
};

export default useDropdownPostion;