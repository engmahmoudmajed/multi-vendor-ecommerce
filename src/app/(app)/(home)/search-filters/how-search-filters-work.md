# Category Navigation: Line-by-Line Explanation

This document explains the six files that build the category bar with hover dropdowns in your multi-vendor e-commerce home page.

## 1. The big picture

### Component tree

```
layout.tsx                      (fetches categories, builds formattedData)
└── SearchFilters               (search-filters.tsx)
    ├── SearchInput             (search-input.tsx)
    └── Categories              (categories.tsx)
        └── CategoryDropdown    (category-dropdown.tsx)  ← one per category
            └── SubcategoryMenu (subcategory-menu.tsx)   ← the popup menu
                (position comes from the useDropdownPostion hook)
```

### Data flow

```
payload.find()  →  formattedData  →  SearchFilters  →  Categories  →  CategoryDropdown  →  SubcategoryMenu
   (server)         (layout.tsx)       data prop         data prop       category prop        category prop
```

The data is fetched once on the server in `layout.tsx`, then passed down through props. Only the dropdown and its hook run in the browser.

### What happens when you hover a category

1. The mouse enters the wrapper `<div>` of a `CategoryDropdown`.
2. `onMouseEnter` runs and calls `setIsOpen(true)`.
3. React re-renders the component. On this render `dropdownRef.current` points to the real DOM element, so `getDropdownPostion()` can measure it.
4. `SubcategoryMenu` receives `isOpen={true}` and the calculated `postion`, and renders the menu at that spot.
5. When the mouse leaves the wrapper, `onMouseLeave` calls `setIsOpen(false)` and the menu disappears.

---

## 2. `search-filters.tsx`

The container that stacks the search box above the category bar.

```tsx
import Categories from "./categories"
import SearchInput from "./search-input"
```
Imports the two child components. `./` means "same folder as this file".

```tsx
interface Props {
  data:any
}
```
Declares the props this component accepts: a single prop called `data`. The type `any` turns off type checking for it. It works, but you lose autocomplete and error detection (see the "Things to watch" section).

```tsx
const SearchFilters = ({data}:Props) => {
```
Defines the component as an arrow function. `({data}:Props)` destructures the props object, so `data` is available directly instead of `props.data`. `:Props` tells TypeScript the shape of the props.

```tsx
  return (
    <div className="px-4 lg:px-12 py-8 border-b flex flex-col gap-4 w-full">
```
The outer wrapper, styled with Tailwind:
- `px-4 lg:px-12`: horizontal padding of 1rem, and 3rem on large screens.
- `py-8`: vertical padding of 2rem.
- `border-b`: a border on the bottom edge only.
- `flex flex-col gap-4`: stack children vertically with a 1rem gap.
- `w-full`: take the full width.

```tsx
      <SearchInput/>
      <Categories data={data}/>
    </div>
  )
}

export default SearchFilters
```
Renders the search input on top, then the categories bar, passing `data` down. `export default` lets other files import this component.

---

## 3. `search-input.tsx`

The search box with an icon inside it.

```tsx
import { Input } from "@/components/ui/input";
import { SearchIcon } from "lucide-react";
```
`Input` is the shadcn/ui input component. `SearchIcon` is the magnifying glass icon from the `lucide-react` icon library.

```tsx
interface Props {
  disabled?:boolean
}
```
One optional prop. The `?` means it can be left out. It is used to disable the input (for example, while loading).

```tsx
const SearchInput = ({disabled}:Props) => {
  return (
    <div className="flex items-center gap-2 w-full">
```
A flex row that centers its children vertically (`items-center`) with a small gap, so a future button can sit next to the input.

```tsx
      <div className=" relative w-full">
```
This wrapper is `relative` so the icon inside can be positioned absolutely relative to it.

```tsx
        <SearchIcon className=" absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500"/>
```
Places the icon inside the input:
- `absolute`: take it out of normal flow so it floats over the input.
- `left-3`: 0.75rem from the left edge.
- `top-1/2 -translate-y-1/2`: the classic vertical centering trick. Move the top edge to 50% of the height, then pull the icon back up by half its own height.
- `size-4`: 1rem wide and tall.
- `text-neutral-500`: gray color.

```tsx
        <Input className="pl-8" placeholder="Search Products" disabled={disabled}/>
```
The actual input. `pl-8` adds left padding so typed text doesn't overlap the icon. `disabled={disabled}` forwards the prop to the input.

```tsx
      </div>
      {/* TODO: Add Categories view all button  ( only bisible on mobile ) */}
      {/* TODO: Add Library button   ( only bisible on logedin  ) */}
    </div>
  )
}

export default SearchInput;
```
The TODO comments are placeholders for future buttons. In JSX, comments must be wrapped in `{/* ... */}`.

---

## 4. `categories.tsx`

Loops over the categories and renders one dropdown for each.

```tsx
import { Category } from "@/payload-types"
import CategoryDropdown from "./category-dropdown"
```
`Category` is the TypeScript type that Payload generated from your `categories` collection. `@/` is your alias for `src/`.

```tsx
interface Props {
  data?:any
}
```
The `data` prop. It's optional (`?`) and typed `any`.

```tsx
const Categories = ({data}:Props) => {
  // console.log(data)
```
The component starts here. The commented-out `console.log` is a handy way to inspect what the server sent.

```tsx
  return (
    <div className=" relative w-full">
      <div className="flex flex-nowrap items-center">
```
- The outer `div` takes full width and is `relative`.
- The inner `div` is a flex row. `flex-nowrap` keeps all categories on one line instead of wrapping, and `items-center` aligns them vertically.

```tsx
      {
        data.map((category:Category)=>(
          <div key={category.id}>
            <CategoryDropdown
            category={category}
            isActive={false}
            isNavigationHoverd={false}
            />
          </div>
        ))
      }
```
- `data.map(...)` loops over every category and returns one JSX element for each.
- `(category:Category)` names the current item and tells TypeScript its type.
- `key={category.id}` is required by React so it can track each list item efficiently. It must be unique among siblings.
- `isActive` and `isNavigationHoverd` are hard-coded to `false` for now. Later you can set them from the current URL and from hover state.

```tsx
      </div>
    </div>
  )
}

export default Categories
```

---

## 5. `category-dropdown.tsx`

One category button that opens a subcategory menu on hover. This is the most important file.

```tsx
"use client";
```
This directive marks the file as a **Client Component**. It's required because the file uses `useState`, `useRef`, and mouse event handlers, which only work in the browser. Without it, Next.js treats the file as a Server Component and throws an error.

```tsx
import { Category } from "@/payload-types";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { useRef, useState } from "react";
import useDropdownPostion from "./use-dropdown-postion";
import SubcategoryMenu from "./subcategory-menu";
```
- `Category`: the generated type.
- `Button`: the shadcn/ui button (you have a custom `elevated` variant).
- `cn`: a helper that merges class names and handles conditions (usually built from `clsx` + `tailwind-merge`).
- `useRef`, `useState`: React hooks.
- `useDropdownPostion`: your custom hook that calculates where the menu goes.
- `SubcategoryMenu`: the popup component.

```tsx
interface Props {
  category: Category;
  isActive?: boolean;
  isNavigationHoverd?: boolean;
}
```
The component takes one required prop (`category`) and two optional booleans.

```tsx
const CategoryDropdown = ({
  category,
  isActive,
  isNavigationHoverd,
}: Props) => {
```
Destructures the three props.

```tsx
  const [isOpen, setIsOpen] = useState(false);
```
State that tracks whether the menu is open. `isOpen` is the current value and `setIsOpen` changes it. It starts as `false`. Each time you call `setIsOpen`, React re-renders this component.

```tsx
  const dropdownRef = useRef<HTMLDivElement>(null);
```
Creates a ref, which is a box that holds a reference to a real DOM element. It starts as `null` and React fills it with the `<div>` once you attach it with `ref={dropdownRef}` below. `<HTMLDivElement>` tells TypeScript which kind of element it will hold. Changing a ref does **not** trigger a re-render, unlike state.

```tsx
  const { getDropdownPostion } = useDropdownPostion(dropdownRef);
```
Calls your custom hook with the ref. The hook returns an object, and this line pulls out the function `getDropdownPostion` from it.

```tsx
  const onMouseEnter = () => {
    if (category.subcategories) {
      setIsOpen(true);
    }
  };
  const onMouseLeave = () => {
    setIsOpen(false);
  };
```
- `onMouseEnter` opens the menu only if the category has a `subcategories` value. Note that an empty array `[]` is still truthy, so this opens for empty lists too. That's fine because `SubcategoryMenu` returns `null` when the list is empty.
- `onMouseLeave` always closes it.

```tsx
  const dropdownPostion = getDropdownPostion();
```
Calculates the `{ top, left }` position **on every render**. On the first render `dropdownRef.current` is still `null`, so it returns `{ top: 0, left: 0 }`. After you hover, `setIsOpen(true)` causes a re-render, and by then the ref is filled, so the real position is computed.

```tsx
  return (
    <div
      className=" relative"
      ref={dropdownRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
```
The wrapper `div`:
- `ref={dropdownRef}` attaches the ref, so the hook can measure this element.
- `onMouseEnter` / `onMouseLeave` are attached here so hovering anywhere inside (button or menu) keeps the menu open.

```tsx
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
```
The button showing the category name.
- The first argument to `cn` is the base classes: height 2.75rem, padding, transparent background and border, fully rounded, white background plus a colored border on hover, black text.
- The second argument is a conditional. `isActive && !isNavigationHoverd && "..."` gives the string only when the category is active **and** the user isn't hovering over the navigation. Otherwise it evaluates to `false`, which `cn` ignores.

```tsx
        {category.subcategories && category.subcategories.length > 0 && (
          <div
            className={cn(
              " opacity-0 absolute border-bottom-3 w-0 h-0 border-l-[10px]  border-r-[10px] border-b-[10px]  border-l-transparent border-r-transparent border-b-black left-1/2 -translate-x-1/2",
              isOpen && "opacity-100",
            )}
          />
        )}
      </div>
```
This draws the small **triangle** under the button that points to the menu.
- It's only rendered when the category has at least one subcategory.
- It uses the CSS border trick: an element with `w-0 h-0` and thick borders. The left and right borders are transparent, and the bottom border is black. The result is an upward-pointing triangle, 10px wide on each side.
- `opacity-0` hides it, and `isOpen && "opacity-100"` shows it while the menu is open.
- `left-1/2 -translate-x-1/2` centers it horizontally under the button.
- `border-bottom-3` isn't a real Tailwind class and does nothing. You can delete it.

```tsx
      <SubcategoryMenu
      category={category}
      isOpen={isOpen}
      postion={dropdownPostion}
      />
    </div>
  );
};

export default CategoryDropdown;
```
Renders the menu and hands it the data, the open state, and the calculated position. The menu decides on its own whether to show anything.

---

## 6. `subcategory-menu.tsx`

The popup list of subcategories.

```tsx
import { Category } from "@/payload-types"
import Link from "next/link"
```
`Link` is Next.js's client-side navigation link, faster than a plain `<a>`.

```tsx
interface Props {
  category:Category
  isOpen:boolean
  postion:{top:number,left:number}
}
```
All three props are required. `postion` is an object with two numbers, matching what the hook returns.

```tsx
const SubcategoryMenu = ({category,isOpen,postion}:Props) => {
  if(!isOpen || !category.subcategories || category.subcategories.length === 0) return null;
```
An **early return**. If the menu is closed, or there are no subcategories, the component renders nothing (`null`). This keeps the DOM clean.

```tsx
  const backgroundColor = category.color || '#F5F5F5'
```
Uses the category's own `color` field as the menu background. The `||` falls back to light gray if the color is empty or missing.

```tsx
  return (
    <div
    className="fixed z-100"
    style={{top:postion.top , left:postion.left}}
    >
```
The outer container of the popup:
- `fixed` positions it relative to the **browser window**, so it can float above everything and ignore parent layout.
- `z-100` puts it above other content. In Tailwind v4 any number works. In v3 you'd need `z-[100]`.
- `style={{ top, left }}` applies the numbers from the hook as inline CSS. They're dynamic numbers, so inline style is the right tool here. The double braces are one pair for "JavaScript inside JSX" and one pair for the object.

```tsx
      {/* invisibnle vridge to mantian hover */}
      <div
      className="h-3 w-60"
      />
```
An **invisible bridge**. The menu sits `h-3` (12px) below the button, and without this spacer there would be a gap. When the mouse crosses a gap, it leaves the wrapper and `onMouseLeave` closes the menu before you can reach it. This empty element fills the gap while still being inside the hover area.

```tsx
      <div
      style={{backgroundColor:backgroundColor}}
       className="w-60 text-black  rounded-md  overflow-hidden border shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-x-[2px] "
       >
```
The visible card:
- `style={{backgroundColor}}` applies the category color.
- `w-60` is 15rem = 240px, which matches the `dropdownWidth = 240` in the hook. Keep these in sync.
- `rounded-md overflow-hidden`: rounded corners that also clip the hover backgrounds of the links.
- `shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`: a hard black offset shadow (no blur) for the "neo-brutalist" look.
- `-translate-x-[2px]` nudges it 2px left so it lines up visually with the button.

```tsx
        <div className="">
          {category.subcategories?.map((subcategory)=>(
              <Link key={subcategory.slug} href="/"
              className="w-full  text-left p-4 hover:bg-black hover:text-white flex justify-between items-center underline font-medium"
              >
                {subcategory.name}
              </Link>
          ))}
        </div>
```
Loops over the subcategories and renders one link for each.
- `key={subcategory.slug}` works because slugs are `unique` in your collection.
- `href="/"` is a placeholder. Later, change it to something like `` `/${category.slug}/${subcategory.slug}` ``.
- The classes make each row full width with padding, flip to a black background and white text on hover, and underline the text.

```tsx
      </div>
    </div>
  )
}

export default SubcategoryMenu
```

---

## 7. `use-dropdown-postion.ts`

A **custom hook** that works out where the menu should appear on screen.

```ts
import { RefObject } from "react";
```
Imports the type for a ref object.

```ts
interface Props {

}
```
An empty interface that is never used. You can delete it.

```ts
const useDropdownPostion = (ref:RefObject<HTMLDivElement | null> | RefObject<HTMLDivElement>) => {
```
The hook takes a ref pointing to a `div`. The type is a union (`|`) of two forms because different React/TypeScript versions type `useRef` slightly differently. Accepting both avoids type errors.

```ts
 const getDropdownPostion = () =>{
  if (!ref.current) return {top:0 , left:0};
```
An inner function that does the calculation. If the ref isn't attached yet, it returns `{ top: 0, left: 0 }` as a safe default.

```ts
  const rect = ref.current.getBoundingClientRect();
```
Asks the browser for the element's size and position **relative to the viewport**. The result has `top`, `bottom`, `left`, `right`, `width`, `height`.

```ts
  const dropdownWidth = 240; //width of dropdown (w-60 = 15rem = 240px)
```
The menu width, hard-coded to match `w-60`.

```ts
  // calclaute the initial postion
  let left = rect.left + window.scrollX;
  const top = rect.bottom + window.scrollY
```
The default position is directly **below** the button, aligned with its left edge:
- `top` is the button's bottom edge.
- `left` is the button's left edge.
- `window.scrollX/Y` is how far the page is scrolled. Adding them converts viewport coordinates to page coordinates. (See the note below, because this is a problem with `fixed` positioning.)

```ts
  // check if dropdown would go off the right edge of viewport
  if (left + dropdownWidth > window.innerWidth){
    //Allign to right edge of button instead
    left = rect.right + window.scrollX - dropdownWidth
  }
```
If the menu's right edge would pass the window's right edge, align the menu's **right** edge with the button's right edge instead (the menu opens leftward).

```ts
  // if still off-screen, align to the righ edge of viewport with some padding
  if (left < 0 ){
    left = window.innerWidth - dropdownWidth - 16
  }
```
If that pushed it off the **left** side, pin it near the right edge of the window with a 16px margin.

```ts
  // ensure dropdown doesnt go off  left edge
  if (left < 0){
    left = 16;
  }
```
A last safety net for very narrow screens: never go past the left edge.

```ts
  return {top , left}
 }

 return {getDropdownPostion}
}

export default useDropdownPostion;
```
Returns the coordinates, and the hook returns the function inside an object. Returning an object makes it easy to add more values later.

---

## 8. Things to watch

These aren't blocking you, but they're worth fixing.

### 1. Scroll offsets are wrong with `fixed` positioning

`getBoundingClientRect()` already gives viewport coordinates, and `position: fixed` also uses viewport coordinates. Adding `window.scrollX/scrollY` is only correct for `position: absolute` relative to the page. If the user scrolls down and hovers a category, the menu will appear too low by the scroll amount. For `fixed`, remove the offsets:

```ts
let left = rect.left;
const top = rect.bottom;
// ...
left = rect.right - dropdownWidth
```

### 2. `any` hides type errors

`data` is `any`, which is why `category.subcategories.length` doesn't error. In the generated type, a join field is an object like `{ docs: [...], hasNextPage: boolean }`, not an array. Your `layout.tsx` reshapes it into a plain array, so the runtime code works, but the types say otherwise. A clean fix is to define the reshaped type once and use it everywhere:

```ts
import type { Category } from "@/payload-types"

export type CategoryWithSubs = Omit<Category, "subcategories"> & {
  subcategories: Category[]
}
```

Then use `data: CategoryWithSubs[]` in `SearchFilters` and `Categories`, and `category: CategoryWithSubs` in `CategoryDropdown` and `SubcategoryMenu`.

### 3. `data` is optional in `Categories`

`data?: any` says it may be missing, but `data.map(...)` crashes if it is. Either make it required (`data: CategoryWithSubs[]`) or write `data?.map(...)`.

### 4. Import path for `cn`

`import { cn } from "cn"` works only if you have an alias or package with that name. The standard shadcn setup is `import { cn } from "@/lib/utils"`.

### 5. Small cleanups

- Delete the unused empty `interface Props {}` in the hook.
- Remove the non-existent `border-bottom-3` class.
- Replace `href="/"` in the subcategory links with the real route.
- The spelling `postion` / `Hoverd` is used consistently, so nothing breaks. Fixing it later is a simple find-and-replace.


----

# some arabic explain 

## الجزء الأول: `useRef`

الـ `useRef` بيديك **صندوق** React بيحافظ عليه بين كل render والتاني. الصندوق ليه خانة واحدة اسمها `.current`، وتقدر تحط فيها أي حاجة.

```tsx
const myRef = useRef(initialValue)
// myRef = { current: initialValue }
```

ليه استخدامين شائعين.

### الاستخدام الأول: تجيب عنصر DOM حقيقي (حالتك)

```tsx
const dropdownRef = useRef<HTMLDivElement>(null)

<div ref={dropdownRef}>...</div>
```

1. `useRef(null)` بيعمل الصندوق، و `dropdownRef.current` بتبقى `null`.
2. بتربطه بالعنصر بـ `ref={dropdownRef}`.
3. بعد ما React يرسم الـ `<div>` على الشاشة، بيحط العنصر الحقيقي جوه `dropdownRef.current`.
4. دلوقتي تقدر تنادي دوال المتصفح عليه، زي `dropdownRef.current.getBoundingClientRect()`.

الـ `<HTMLDivElement>` بس بيقول لـ TypeScript نوع العنصر اللي هيبقى في الصندوق.

### الاستخدام التاني: تخزن قيمة من غير ما يحصل re-render

```tsx
const clickCount = useRef(0)

const onClick = () => {
  clickCount.current += 1 // القيمة بتتغير، بس الشاشة مش بتتحدث
}
```

### الفرق بين `useRef` و `useState`

| | `useState` | `useRef` |
|---|---|---|
| تغييره بيعمل re-render للـ component | أيوه | **لأ** |
| بيفضل موجود بين الـ renders | أيوه | أيوه |
| بيستخدم في | بيانات بتظهر على الشاشة | عناصر DOM، وقيم بتقراها بس |

في كودك، `isOpen` هو state لأن الشاشة لازم تتغير لما قيمته تتغير. أما `dropdownRef` فهو ref لأنك محتاج **تقيس** العنصر بس، مش تعيد رسمه.

### فخ التوقيت

في **أول render**، الـ `ref.current` بتبقى لسه `null` لأن العنصر لسه ما اترسمش. بتتملي بس بعد ما React يرسم العنصر. عشان كده الـ hook بيبدأ بـ `if (!ref.current) return {top: 0, left: 0}`.

---

## الجزء التاني: `use-dropdown-postion.ts`

### المشكلة اللي بيحلها إيه؟

قايمة الـ subcategories ليها `position: fixed`، يعني محتاجة أرقام `top` و `left` بالبكسل بالظبط. الـ hook ده بيحسبهم من مكان الزرار على الشاشة. وكمان بيتأكد إن القايمة ماتطلعش بره حافة النافذة.

### يعني إيه custom hook؟

الـ custom hook هو مجرد function اسمها بيبدأ بـ `use`. بيسمحلك تطلّع منطق معين بره الـ component عشان الـ component يفضل نضيف. الـ hook ده مش بينادي أي React hook جواه، فكان ممكن يبقى function عادية. تسميته بـ `use...` مفيدة لو حبيت تضيف `useEffect` أو `useState` بعدين.

### الكود خطوة بخطوة

```ts
const useDropdownPostion = (ref: RefObject<HTMLDivElement | null> | RefObject<HTMLDivElement>) => {
```
بيستقبل الـ ref من `CategoryDropdown`. الـ hook مش بيعمل الـ ref، هو بس بيقرا العنصر اللي جواه.

```ts
  const getDropdownPostion = () => {
    if (!ref.current) return { top: 0, left: 0 };
```
بيرجّع **function** مش قيمة، عشان الـ component ينادي عليها **وقت ما يحتاج أرقام جديدة**. ولو العنصر لسه مش على الشاشة، بيرجّع أصفار.

```ts
    const rect = ref.current.getBoundingClientRect();
```
ده بيسأل المتصفح: "العنصر ده فين دلوقتي؟". بيرجّع object زي ده:

```
rect = { top: 80, bottom: 124, left: 300, right: 420, width: 120, height: 44 }
```
كل الأرقام مقاسة من الركن الأيسر العلوي للنافذة **المرئية**.

```ts
    const dropdownWidth = 240;
```
عرض القايمة `w-60`، وده 15rem، يعني 240px. لازم يطابق الـ CSS.

```ts
    let left = rect.left + window.scrollX;
    const top = rect.bottom + window.scrollY;
```
الوضع الافتراضي إن القايمة تتحط **تحت الزرار مباشرة**، وحافتها الشمال على حافة الزرار الشمال. (هنا بالظبط مشكلة الـ scroll، شوف الحل تحت.)

### التلات فحوصات الأمان

تخيّل إن عرض النافذة 1000px.

**الفحص الأول: القايمة هتخرج من الحافة اليمين؟**
```ts
if (left + dropdownWidth > window.innerWidth) {
  left = rect.right + window.scrollX - dropdownWidth
}
```
مثال: الزرار ممتد من 900 لـ 1000. القايمة هتمتد من 900 لـ 1140، وده بره النافذة. فبينقل حافة القايمة **اليمين** لحافة الزرار اليمين: `1000 - 240 = 760`. القايمة دلوقتي بتفتح ناحية الشمال وبتتحشر جوه الشاشة.

**الفحص التاني: النقل ده خلاها تخرج من الحافة الشمال؟**
```ts
if (left < 0) {
  left = window.innerWidth - dropdownWidth - 16
}
```
على الشاشات الصغيرة، ممكن النقل اللي فوق يدّي رقم سالب. ساعتها بيثبّت القايمة جنب الحافة اليمين للنافذة بهامش 16px.

**الفحص التالت: الحل الأخير**
```ts
if (left < 0) {
  left = 16;
}
```
لو النافذة أضيق من القايمة نفسها، على الأقل خلّيها بعيدة 16px عن الحافة الشمال.

```ts
return { top, left }
```
الأرقام بترجع للـ component، اللي بيمررها لـ `SubcategoryMenu` باسم `postion`.

---

## إزاي الجزئين بيشتغلوا مع بعض

```
1. أول render:   dropdownRef.current = null     ← getDropdownPostion() بترجّع {0, 0}
2. React يرسم الـ div، وبعدين يملي dropdownRef.current بيه
3. بتعمل hover:  setIsOpen(true)                 ← الـ component بيعمل re-render
4. الـ re-render: dropdownRef.current بقى موجود   ← getDropdownPostion() بتقيس الزرار الحقيقي
5. SubcategoryMenu بياخد isOpen=true والمكان الحقيقي ← بتظهر تحت الزرار
```

الخطوة 3 هي اللي بتخلي الدنيا تشتغل. الـ hover بيغيّر الـ state، فبيحصل re-render، ووقتها الـ ref بقى متملي.

---

## حل مشكلة الـ scroll

لأن القايمة `position: fixed`، مكانها بيتحسب بالنسبة للنافذة، والـ `getBoundingClientRect()` كمان بالنسبة للنافذة. هما متفقين أصلاً، فـ **ماينفعش** تضيف قيمة الـ scroll:

```ts
const useDropdownPostion = (
  ref: RefObject<HTMLDivElement | null>,
) => {
  const getDropdownPostion = () => {
    if (!ref.current) return { top: 0, left: 0 };

    const rect = ref.current.getBoundingClientRect();
    const dropdownWidth = 240;

    let left = rect.left;
    const top = rect.bottom;

    if (left + dropdownWidth > window.innerWidth) {
      left = rect.right - dropdownWidth;
    }
    if (left < 0) {
      left = window.innerWidth - dropdownWidth - 16;
    }
    if (left < 0) {
      left = 16;
    }

    return { top, left };
  };

  return { getDropdownPostion };
};
```

شلت كمان الـ `Props` interface اللي مش مستخدم، وبسّطت نوع الـ ref. `RefObject<HTMLDivElement | null>` كفاية مع types الـ React 19 اللي Next.js 16 بيستخدمها.