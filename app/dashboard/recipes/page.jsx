import React from 'react'
import RecipeGenerator from "../../../components/Dashboard/Recipies/RecipeGenerator"
import HeaderBox from "../../../components/Dashboard/HeaderBox";

const page = () => {
  const today = new Date();
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const dayIndex = (today.getDay() + 6) % 7; // Shift Sunday (0) to 6 and make Monday (1) as index 0
  const dayName = days[dayIndex];

  const todayDate = new Date(2025, 2, 15); // March 15, 2025
  const formattedDate = `${String(todayDate.getDate()).padStart(2, '0')}/${String(todayDate.getMonth() + 1).padStart(2, '0')}/${todayDate.getFullYear()}`;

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
          <HeaderBox
            type="greeting"
            title={`Recipes Suggestions `}
            user={dayName}
            subtext={`Date: ${formattedDate}`}
          />
          <RecipeGenerator />
        </header>
      </div>


    </section>
  )
}

export default page