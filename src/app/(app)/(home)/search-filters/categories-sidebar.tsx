"use client"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet,SheetContent,SheetHeader,SheetTitle } from "@/components/ui/sheet"
import { CustomCategory } from "../type"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useRouter } from "next/navigation"

interface Props {
  open:boolean,
  onOpenChange:(open:boolean)=> void,
  data:CustomCategory[]
}


const CategoriesSidebar = ({data,open,onOpenChange}:Props) => {
  const router = useRouter();
  const [parentCategories,setPparentCategories] = useState<CustomCategory[] | null>(null)
  const [selectedCategory,setSelectedCategory] = useState<CustomCategory | null>(null)
  // if have parent categories  show those , other wise show root categories 
  const currentCategories = parentCategories ?? data ?? [];  
  const handleOpenchange =(open:boolean) =>{
    setSelectedCategory(null);
    setPparentCategories(null);
    onOpenChange(open)
  }
  //-----------
  const handleCategoryClick =(category:CustomCategory)=>{
    if(category.subcategories && category.subcategories.length > 0){
      setPparentCategories(category.subcategories as CustomCategory[])
      setSelectedCategory(category)
    }else{
      // This is leaf Category (no subCategory)
      if (parentCategories && selectedCategory){
        // This is subcategory navigate to  /category/subcategory
        router.push(`/${selectedCategory.slug}/${category.slug}`);
      }else{
        //this is main category navigate to  /category
        if(category.slug === "all" ){
          router.push("/")
        }else{
          router.push(`/${category.slug}`)
        }
      }
      handleOpenchange(false)
    }
  }
  const backgroundColor =selectedCategory?.color || "white" ;
  const handleBackClick = () => {
    if(parentCategories){
      setPparentCategories(null);
      setSelectedCategory(null);
    }
  }
  return (
    <Sheet open={open} onOpenChange={handleOpenchange}>
      <SheetContent
      side="left"
      className="p-0 transition-none"
      style={{backgroundColor}}
      >
        <SheetHeader
        className="p-4 border-b"
        >
          <SheetTitle>
            Categories
          </SheetTitle>
        </SheetHeader>
        <ScrollArea
        className="flex flex-col overflow-y-auto h-full pb-2 "
        >
          {parentCategories && (
            <button
            onClick={handleBackClick}
            className="w-full text-left p-4 hover:bg-black hover:text-white flex items-center text-base font-medium cursor-pointer"
            >

              <ChevronLeftIcon
              className="size-4 mr-2"
              />
              Back
            </button>
          )}
          {currentCategories.map((category)=>(
            <button
            className="w-full text-left p-4 hover:bg-black hover:text-white flex justify-between items-center text-base font-medium cursor-pointer"
            key={category.slug}
            onClick={()=>handleCategoryClick(category)}
            >
              {category.name}
              {category.subcategories && category.subcategories.length > 0 && (
                <ChevronRightIcon className="size-4 "/>
              )}
            </button>
          ))}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}

export default CategoriesSidebar
