'use client'
import React, { useEffect, useState, useRef } from 'react'
import { cn } from "../../lib/utils";
import { BentoGrid, BentoGridItem } from "../../ui/bento-grid";
import { IconCheck, IconLeaf, IconShoppingBag, IconChartDonut, IconMeat, IconGlassFull, IconChefHat } from "@tabler/icons-react";
import { motion } from "framer-motion";
import Image from "next/image";
import { AnimatedList } from "../../../components/magicui/animated-list";
import { AnimatedCircularProgressBar } from '../../../components/magicui/animated-circular-progress-bar';
import Link from 'next/link';
import DetailCard from './DetailCard';
import BmiGauge from './BmiGauge';
import { updateUserProfile } from '../../../lib/actions/users.action';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../../components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../../components/ui/carousel";
import { Dumbbell, Ruler, Activity, Target, UtensilsCrossed, ChefHat } from "lucide-react";

// Default data structure to prevent null errors
const defaultDummyData = {
  mealPlan: {
    today: {
      breakfast: { name: 'No meal planned', calories: 0, ingredients: [] },
      lunch: { name: 'No meal planned', calories: 0, ingredients: [] },
      dinner: { name: 'No meal planned', calories: 0, ingredients: [] },
    }
  },
  nutrition: {
    targetCalories: 2000,
    consumed: 0,
    macros: { protein: 0, carbs: 0, fats: 0 },
    water: 0
  },
  groceryList: []
};

// Cards
const MealPlanCard = ({ mealPlan }) => {
  const meals = Object.entries(mealPlan.today);

  return (
    <div className="relative bg-white rounded-3xl p-2 shadow-lg border border-emerald-50 h-full">
      <div className="flex items-center gap-3 mb-6 pl-2 pt-2">
        <div className="p-3 bg-emerald-100 rounded-xl">
          <IconChefHat className="w-6 h-6 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Today's Meals</h2>
      </div>
      <Carousel opts={{ align: "start", slidesToShow: 1 }} className="w-full">
        <CarouselContent className="mx-auto">
          {meals.map(([mealType, details], index) => (
            <CarouselItem
              key={index}
              className="pl-1 basis-full"
            >
              <div className="p-2 h-full">
                <Card className="h-full max-h-[15rem] transition-all hover:shadow-xl white-gray-gradient rounded-2xl border border-gray-50">
                  <CardHeader>
                    <div className="flex items-center justify-center text-green-600  px-2">
                      {mealType} <IconLeaf className=" text-xs pl-2" />
                    </div>
                    <CardTitle className="text-lg text-center">
                      <span className="text-gradient">{details.name}</span>
                    </CardTitle>
                    <CardDescription className="text-xs text-gray-600/90 mt-1 leading-relaxed flex flex-wrap gap-[0.3rem] items-center justify-center ">
                      {details.ingredients?.map((item, index) => (
                        <span
                          key={index}
                          className='px-2 bg-green-50 rounded-lg'
                        >
                          {item}
                        </span>
                      ))}
                    </CardDescription>
                  </CardHeader>

                  <div className="flex justify-center mb-3">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm">
                      {details.calories} kcal
                    </span>
                  </div>

                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {/* Custom Arrows */}
        <div className="flex justify-center min-h-fit py-4">
          <CarouselPrevious className="static text-4xl translate-x-0 translate-y-0 w-20 h-12 rounded-none rounded-tr-full rounded-bl-full p-2 text-white font-bold hover:text-gray-200 hover:opacity-85 bg-gradient-to-r from-green-400 to-green-600 rotate-[15deg] transition-transform duration-300 shadow-neu" />
          <CarouselNext className="static text-2xl translate-x-0 translate-y-0 w-20 h-12 rounded-none rounded-tl-full rounded-br-full p-2 text-white font-bold hover:text-gray-200 hover:opacity-85 bg-gradient-to-r from-green-400 to-green-600 rotate-[-15deg] transition-transform duration-300 shadow-neu" />
        </div>
      </Carousel>
    </div>
  );
};

const NutritionCard = ({ nutrition }) => {
  const progress = (nutrition.consumed / nutrition.targetCalories) * 100;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-emerald-50 h-full">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-emerald-100 rounded-xl">
          <IconChartDonut className="w-6 h-6 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Nutrition Tracking</h2>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-emerald-600">Daily Progress</span>
            <span className="font-semibold">{Math.round(progress)}%</span>
          </div>
          <div className="h-3 bg-emerald-50 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4">
          {Object.entries(nutrition.macros).map(([macro, value], index, array) => (
            <div
              key={macro}
              className={`text-center p-3 bg-emerald-50 rounded-xl ${index === array.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                }`}
            >
              <div className="text-2xl font-bold text-emerald-600">{value}</div>
              <div className="text-sm text-gray-600 capitalize">{macro}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl">
          <IconGlassFull className="w-6 h-6 text-emerald-600" />
          <div className="flex-1">
            <div className="flex justify-between mb-1">
              <span className="text-sm text-emerald-600">Water Intake</span>
              <span className="text-sm font-semibold">{nutrition.water}/8 glasses</span>
            </div>
            <div className="flex gap-1">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className={`w-1/12 h-2 rounded-full ${i < nutrition.water ? 'bg-emerald-500' : 'bg-emerald-100'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const GroceryCard = ({ groceryList }) => {
  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-lg border border-emerald-50 h-full">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-emerald-100 rounded-xl">
          <IconShoppingBag className="w-6 h-6 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Grocery List</h2>
      </div>

      <div className="space-y-3 custom-scrollbar px-0 sm:px-2 max-h-[15rem] overflow-hidden overflow-y-scroll">
        {groceryList.map((item, i) => (
          <motion.div
            key={i}
            whileHover={{ x: 5 }}
            className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg"
          >
            <IconCheck className={`w-5 h-5 ${item.bought ? 'text-emerald-600' : 'text-emerald-200'}`} />
            <span className={`${item.bought ? 'line-through text-gray-400' : 'text-gray-700'}`}>
              {item.name}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dummyData, setDummyData] = useState(defaultDummyData);

  // profile image upload
  const fileInputRef = useRef(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'profile_images'); // Make sure this matches your Cloudinary preset name

      const cloudinaryRes = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
      );

      if (!cloudinaryRes.ok) {
        throw new Error('Cloudinary upload failed');
      }

      const cloudinaryData = await cloudinaryRes.json();
      console.log("Cloudinary Response:", cloudinaryData); // Debugging

      // Update Appwrite with the new image URL
      const updateResult = await updateUserProfile(user.$id, cloudinaryData.secure_url);

      if (!updateResult.success) {
        throw new Error(updateResult.error);
      }

      setUser(prev => ({
        ...prev,
        profile_img: cloudinaryData.secure_url
      }));

    } catch (error) {
      console.error('Upload error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // progress bar
  const [value, setValue] = useState(0);
  useEffect(() => {
    const handleIncrement = (prev) => {
      if (prev === 100) {
        return 0;
      }
      return prev + 10;
    };
    setValue(handleIncrement);
    const interval = setInterval(() => setValue(handleIncrement), 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchDietPlan = async () => {
      try {
        const response = await fetch("/api/dietplans/");
        const data = await response.json();

        if (data?.dietPlan?.daily_plan) {
          const todayIndex = (new Date().getDay() + 6) % 7;
          const todayData = data.dietPlan.daily_plan[todayIndex];
          console.log(todayData)

          if (todayData) {
            setDummyData({
              mealPlan: {
                today: {
                  breakfast: {
                    name: todayData.breakfast[0]?.meal || "No meal",
                    calories: todayData.breakfast[1]?.calories || 0,
                    ingredients: todayData.breakfast[0]?.ingredients || [],
                  },
                  lunch: {
                    name: todayData.lunch[0]?.meal || "No meal",
                    calories: todayData.lunch[1]?.calories || 0,
                    ingredients: todayData.lunch[0]?.ingredients || [],
                  },
                  dinner: {
                    name: todayData.dinner[0]?.meal || "No meal",
                    calories: todayData.dinner[1]?.calories || 0,
                    ingredients: todayData.dinner[0]?.ingredients || [],
                  },
                },
              },
              nutrition: {
                targetCalories: data.dietPlan.calories_per_day || 2000,
                consumed:
                  (todayData.breakfast[1]?.calories || 0) +
                  (todayData.lunch[1]?.calories || 0) +
                  (todayData.dinner[1]?.calories || 0),
                macros: data.dietPlan.macronutrient_distribution || {
                  protein: 0,
                  carbs: 0,
                  fats: 0,
                },
                water: 5,
              },
              groceryList: data.dietPlan.all_ingredients?.map((item) => ({
                name: item,
                bought: false,
              })) || [],
            });
          }
        }
      } catch (error) {
        console.error("Error fetching diet plan:", error);
        setDummyData(defaultDummyData);
      }
    };

    fetchDietPlan();
  }, []);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/user', { credentials: 'include' });
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const data = await response.json();
        if (!data.success || !data.user) throw new Error('Failed to fetch user data');

        setUser(data.user);
      } catch (err) {
        console.error('Failed to fetch user data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) return <div>
    <AnimatedCircularProgressBar
      max={100}
      min={0}
      value={value}
      gaugePrimaryColor="rgb(79 70 229)"
      gaugeSecondaryColor="rgba(0, 0, 0, 0.1)"
    />
  </div>;
  if (error) return <div className="text-red-500 p-6">Error: {error}</div>;
  if (!user) return <div>No user data found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4  py-8 flex flex-col justify-center items-center w-full ">
      <div className="max-w-7xl mx-auto  py-8 flex flex-col w-full items-center justify-center">
        {/* Profile Header Section */}
        <div className="flex flex-col md:flex-row flex-grow items-center justify-center gap-4 sm:gap-6 mb-6 bg-gradient-to-r from-green-50 to-emerald-50 p-4 sm:p-6 rounded-2xl shadow-sm w-full">
          {/* Image + Profile Info Container */}
          <div className="flex flex-col sm:flex-row flex-grow items-center justify-center w-full gap-4 sm:gap-6">
            {/* Image Section */}
            <div className="relative group w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 flex-shrink-0">
              <div className="aspect-square w-full h-full rounded-full overflow-hidden bg-gradient-to-br from-green-100 to-emerald-200 border-4 border-white shadow-md flex items-center justify-center">
                {user.profile_img ? (
                  <Image
                    src={user.profile_img}
                    alt="Profile"
                    width={128}
                    height={128}
                    className="w-full h-full object-cover"
                    priority
                  />
                ) : (
                  <span className="text-4xl">👤</span>
                )}
              </div>

              {/* Upload Button */}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="profileUpload"
                ref={fileInputRef}
              />
              <label
                htmlFor="profileUpload"
                className="absolute inset-0 flex items-center justify-center bg-black/60 text-white text-xs sm:text-sm rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              >
                Upload
              </label>
            </div>

            {/* Profile Info */}
            <div className="flex flex-col items-center sm:items-start justify-center text-center sm:text-left flex-grow min-w-0">
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 mb-1 truncate">
                {user.firstName + " " + user.lastName}
              </h1>
              <p className="text-gray-600 mb-2 text-xs sm:text-sm md:text-base truncate">
                {user.email}
              </p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                  {user.dietaryRestrictions || 'No dietary restrictions'}
                </span>
              </div>
            </div>
          </div>

          {/* Details Grid Section */}
          <div className="w-full flex flex-grow">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 w-full">
              <DetailCard title="Weight" value={`${user.weight} kg`} icon={<Dumbbell />} />
              <DetailCard title="Height" value={`${user.height} cm`} icon={<Ruler />} />
              <DetailCard title="Activity Level" value={user.activityLevel} icon={<Activity />} />
              <DetailCard title="Fitness Goal" value={user.fitnessGoal} icon={<Target />} />
              <DetailCard title="Preferred Cuisine" value={user.preferredCuisine} icon={<UtensilsCrossed />} />
              <DetailCard title="Cooking Style" value={user.cookingStyle} icon={<ChefHat />} />
            </div>
          </div>
        </div>

        {/* BMI Gauge Section */}
        <div className=" flex items-center justify-center w-full">
          <BmiGauge weight={user.weight} height={user.height} />
        </div>
      </div>

      {!dummyData.mealPlan.today.breakfast.name.includes('No meal') ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* First Row - Three Main Cards */}
          <div className="md:col-span-2 lg:col-span-1">
            <MealPlanCard mealPlan={dummyData.mealPlan} />
          </div>
          <div className="md:col-span-2 lg:col-span-1">
            <NutritionCard nutrition={dummyData.nutrition} />
          </div>
          <div className="md:col-span-2 lg:col-span-1">
            <GroceryCard groceryList={dummyData.groceryList} />
          </div>

          {/* Second Row - Weekly Progress */}
          <div className="md:col-span-2 lg:col-span-3">
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-3xl p-6 text-white h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-white/20 rounded-xl">
                  <IconMeat className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold">Weekly Progress</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {[...Array(7)].map((_, i) => (
                  <div key={i} className="text-center">
                    <div className="h-20 sm:h-24 bg-white/10 rounded-xl mb-2"></div>
                    <span className="text-xs sm:text-sm">Day {i + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center p-8 bg-yellow-50 rounded-xl">
          <h2 className="text-2xl font-semibold mb-4">No Diet Plan Found</h2>
          <p className="text-gray-600 mb-4">You don't have an active diet plan. Would you like to create one?</p>
          <Link href={'/dashboard/dietplan'}>
            <button className="text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 bg-green-400">
              Create New Diet Plan
            </button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default Profile;