"use client"
import { Input } from "@/components/ui/input";
import { ListFilterIcon, SearchIcon } from "lucide-react";
import { CustomCategory } from "../type";
import CategoriesSidebar from "./categories-sidebar";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  disabled?:boolean,
  data:CustomCategory[]
}


const SearchInput = ({disabled,data}:Props) => {
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);

  return (
    <div className="flex items-center gap-2 w-full">
      <CategoriesSidebar data={data} open={isSideBarOpen} onOpenChange={setIsSideBarOpen}/>
      <div className=" relative w-full">
        <SearchIcon className=" absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500"/>
        <Input className="pl-8" placeholder="Search Products" disabled={disabled}/>
      </div>
      {/* TODO: Add Categories view all button  ( only bisible on mobile ) */}
      <Button
      variant="elevated"
      className="size-12 shrink-0 flex lg:hidden"
      onClick={()=>setIsSideBarOpen(true)}
      >
        <ListFilterIcon />
      </Button>
      {/* TODO: Add Library button   ( only bisible on logedin  ) */}
    </div>
  )
}

export default SearchInput;
