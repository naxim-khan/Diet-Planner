import React from 'react'
import GroceryList from "../../../components/Dashboard/GrocerList/GroceryList"
import HeaderBox from "../../../components/Dashboard/HeaderBox";
import { Apple } from 'lucide-react';

const page = () => {
  return (
    <section
      className='home rounded-tl-2xl border border-gray-300 w-full h-screen mt-1'
      style={{
        backgroundColor: "#fafffb",
        backgroundImage: 'url("https://www.transparenttextures.com/patterns/blizzard.png")',
        backgroundSize: "auto",
        backgroundRepeat: "repeat",
        minHeight: 'fit-content'
      }}>
      <div className="home-content">
        <header className='home-header'>
          {/* <HeaderBox
            type="greeting"
            title="Diet Plan"
            user={` Ingredients List`}
            subtext=""
          /> */}
          <GroceryList />
        </header>
      </div>

    </section>
  )
}

export default page