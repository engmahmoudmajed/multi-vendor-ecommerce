import Footer from "@/components/Footer"
import Navbar from "@/components/Navbar"
import SearchFilters from "./search-filters"
//---------
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { Category } from '@/payload-types'
import { CustomCategory } from "./type"




interface Props {
  children:React.ReactNode
}

const  layout = async ({children}:Props) => {
  const payload = await getPayload({
    config: configPromise,
  })

  const data = await payload.find({
    collection:'categories',
    depth:1,
    pagination:false,
    where:{
      parent:{
        exists:false
      }
    },
    sort:"name"
  })
  const formattedData:CustomCategory[] = data.docs.map((doc) => ({
      ...doc,
      subcategories: (doc.subcategories?.docs ?? []).filter(
        (sub): sub is Category => typeof sub === 'object',
      ),
  }))

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar/>
      <SearchFilters data={formattedData}/>
      <div className="flex-1 bg-[#F4F4F0]">
      {children}
      </div>
      <Footer/>
    </div>
  )
}

export default layout