"use client";
import { Category } from "@/payload-types";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { useRef, useState } from "react";
import useDropdownPostion from "./use-dropdown-postion";
import SubcategoryMenu from "./subcategory-menu";



interface Props {
  category: Category;
  isActive?: boolean;
  isNavigationHoverd?: boolean;
}



const CategoryDropdown = ({
  category,
  isActive,
  isNavigationHoverd,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { getDropdownPostion } = useDropdownPostion(dropdownRef);

  const onMouseEnter = () => {
    if (category.subcategories) {
      setIsOpen(true);
    }
  };
  const onMouseLeave = () => {
    setIsOpen(false);
  };
  const dropdownPostion = getDropdownPostion();
  return (
    <div
      className=" relative"
      ref={dropdownRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className=" relative">
        <Button
          variant="elevated"
          className={cn(
            "h-11 px-4 bg-transparent border-transparent  rounded-full hover:bg-white hover:border-primary text-black",
            isActive && !isNavigationHoverd && "bg-white border-primary",
          )}
        >
          {category.name}
        </Button>
        {category.subcategories && category.subcategories.length > 0 && (
          <div
            className={cn(
              " opacity-0 absolute border-bottom-3 w-0 h-0 border-l-[10px]  border-r-[10px] border-b-[10px]  border-l-transparent border-r-transparent border-b-black left-1/2 -translate-x-1/2",
              isOpen && "opacity-100",
            )}
          />
        )}
      </div>
      <SubcategoryMenu
      category={category}
      isOpen={isOpen}
      postion={dropdownPostion}

      />
    </div>
  );
};

export default CategoryDropdown;
