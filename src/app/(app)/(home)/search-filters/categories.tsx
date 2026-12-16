"use client";
import CategoryDropdown from "./category-dropdown";
import { CustomCategory } from "../type";
import { act, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { ListFilterIcon } from "lucide-react";
import CategoriesSidebar from "./categories-sidebar";

interface Props {
  data: CustomCategory[];
}

const Categories = ({ data }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const viewAllRef = useRef<HTMLDivElement>(null);

  const [visibleCount, setVisibleCount] = useState(data.length);
  const [isAnyHoverd, setIsAnyHoverd] = useState(false);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);
  const activeCategory = "all";
  const activeCategoryIndex = data.findIndex(
    (cat) => cat.slug === activeCategory,
  );
  const isActiveCategoryHidden =
    activeCategoryIndex >= visibleCount && activeCategoryIndex != -1;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const calculateVisible = () => {
      if (!measureRef.current || !viewAllRef.current) return;

      const availableWidth =
        container.offsetWidth - viewAllRef.current.offsetWidth;
      const items = Array.from(measureRef.current.children);

      let totalWidth = 0;
      let visible = 0;

      for (const item of items) {
        totalWidth += item.getBoundingClientRect().width;
        if (totalWidth > availableWidth) break;
        visible++;
      }

      setVisibleCount(visible);
    };

    const resizeObserver = new ResizeObserver(calculateVisible);
    resizeObserver.observe(container); // the missing line

    return () => resizeObserver.disconnect();
  }, [data]);
  return (
    <div className="relative w-full">
      {/* Category sidebar  */}
      <CategoriesSidebar data={data}  open={isSideBarOpen} onOpenChange={setIsSideBarOpen}/>
      {/* Hidden div measure All items */}
      <div
        ref={measureRef}
        className="fixed -top-[9999px] -left-[9999px] flex opacity-0 pointer-events-none"
      >
        {data.map((category) => (
          <div key={category.id}>
            <CategoryDropdown
              category={category}
              isActive={activeCategory === category.slug}
              isNavigationHoverd={false}
            />
          </div>
        ))}
      </div>
      {/* Visible items items */}
      <div
        ref={containerRef}
        onMouseEnter={() => setIsAnyHoverd(true)}
        onMouseLeave={() => setIsAnyHoverd(false)}
        className="flex flex-nowrap items-center"
      >
        {data.slice(0, visibleCount).map((category) => (
          <div key={category.id}>
            <CategoryDropdown
              category={category}
              isActive={activeCategory === category.slug}
              isNavigationHoverd={isAnyHoverd}
            />
          </div>
        ))}
        <div ref={viewAllRef} className=" shrink-0">
          <Button
            className={cn(
              "h-11 px-4 bg-transparent border-transparent  rounded-full hover:bg-white hover:border-primary text-black",
              isActiveCategoryHidden &&
                !isAnyHoverd &&
                "bg-white border-primary",
            )}
            onClick={()=>setIsSideBarOpen(true)}
          >
            View All
            <ListFilterIcon className="ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Categories;
