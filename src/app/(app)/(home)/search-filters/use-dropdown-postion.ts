import { RefObject } from "react";

interface Props {
  
}
 
const useDropdownPostion = (ref:RefObject<HTMLDivElement | null> | RefObject<HTMLDivElement>) => {
 const getDropdownPostion = () =>{
  if (!ref.current) return {top:0 , left:0};

  const rect = ref.current.getBoundingClientRect();
  const dropdownWidth = 240; //width of dropdown (w-60 = 15rem = 240px)

  // calclaute the initial postion 
  let left = rect.left + window.scrollX;
  const top = rect.bottom + window.scrollY

  // check if dropdown would go off the right edge of viewport
  if (left + dropdownWidth > window.innerWidth){
    //Allign to right edge of button instead
    left = rect.right + window.scrollX - dropdownWidth
  }
  // if still off-screen, align to the righ edge of viewport with some padding 
  if (left < 0 ){
    left = window.innerWidth - dropdownWidth - 16
  }
  // ensure dropdown doesnt go off  left edge 
  if (left < 0){
    left = 16;
  }
  return {top , left}
 }

 return {getDropdownPostion}
}
 
export default useDropdownPostion;