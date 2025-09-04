'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { updateUserProfile } from '../../lib/actions/users.action';
import { AnimatedList } from "../../components/magicui/animated-list";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { CoolMode } from "../../components/magicui/cool-mode";
// import { Button } from "../../components/ui/button";
import { cn } from "../lib/utils";

const RightSidebar = ({ user, transactions, banks }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [localUser, setLocalUser] = useState(user);
  // Initialize dietPlan with empty instructions array to prevent null errors
  const [dietPlan, setDietPlan] = useState({ instructions: [] });
  const fileInputRef = useRef(null);

  // Image upload handler (commented but maintained)
  // const handleImageUpload = async (e) => {
  //   ... original commented code ...
  // };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/user', { credentials: 'include' });
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const data = await response.json();
        if (!data.success || !data.user) throw new Error('Failed to fetch user data');

        setLocalUser(data.user);
      } catch (err) {
        console.error('Failed to fetch user data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  // Diet Plan Data fetch with null safety
  useEffect(() => {
    const fetchDietPlanData = async () => {
      try {
        const response = await fetch('/api/dietplans', { credentials: 'include' });
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const data = await response.json();

        // Handle potential null/undefined response
        const receivedDietPlan = data.dietPlan || { instructions: [] };

        setDietPlan({
          ...receivedDietPlan,
          instructions: receivedDietPlan.instructions || []
        });
      } catch (err) {
        console.error('Failed to fetch diet plan data:', err);
        setError(err.message);
        // Reset to empty instructions on error
        setDietPlan(prev => ({ ...prev, instructions: [] }));
      } finally {
        setLoading(false);
      }
    };
    fetchDietPlanData();
  }, []);

  // Create large instruction set with null safety
  const largeInstructionSet = Array.from({ length: 100 }, () =>
    dietPlan?.instructions || []
  ).flat();

  return (
    <aside className="right-sidebar  bg-white shadow-xl p-2 h-fit">
      {/* Profile Section */}
      <section className="flex flex-col items-center md:items-start mb-8 space-y-4">
        <div className="relative group w-full max-w-[150px] mx-auto">
          <div className={`relative aspect-square w-full border-4 border-white shadow-lg overflow-hidden rounded-full z-10 transition-all ${localUser.profile_img ? "bg-gradient-to-r from-emerald-500 to-cyan-500 p-1" : ""
            }`}>
            {localUser.profile_img ? (
              <CoolMode>
                <Image
                  src={localUser.profile_img}
                  alt="Profile"
                  width={100}
                  height={100}
                  className="w-full h-full min-w-full min-h-full object-cover rounded-full transition duration-300"
                  priority
                />
              </CoolMode>

            ) : (
              <div className="relative group w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center">
                {/* Maintained commented upload code */}
                <Image
                  src={"/img/no-img-fallback.gif"}
                  alt="Profile"
                  width={100}
                  height={100}
                  className="w-full h-full object-cover rounded-full transition duration-300"
                  priority
                />
              </div>
            )}
          </div>
        </div>

        <div className="text-center md:text-left w-full space-y-1 mt-8 flex flex-col items-center justify-center">
          <h1 className="text-3xl font-black bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent truncate">
            {localUser.firstName} {localUser.lastName}
          </h1>
          <p className="text-sm font-medium text-gray-600 truncate mb-2 inline-flex items-center gap-1">
            {localUser.email}
          </p>
          {error && (
            <p className="text-red-500 text-sm mt-1 animate-pulse font-medium">{`No Diet Plan Found...!`}</p>
          )}
        </div>
      </section>

      {/* Guidelines Section with Null Safety */}
      <section className="border-t border-gray-100 pt-2">
        {/* Using optional chaining and null checks */}
        {dietPlan?.instructions?.length > 0 && (
          <Card className="border border-emerald-50 shadow-none bg-white p-3 rounded-lg ">
            <CardHeader className="pb-2 px-0">
              <CardTitle className="text-lg font-semibold text-emerald-800">
                Key Guidelines
              </CardTitle>
              <div className="border-b border-emerald-100 mt-2"></div>
            </CardHeader>

            <CardContent className="relative flex h-[450px] max-h-[250px] w-full flex-col overflow-hidden p-1">
              <AnimatedList delay={3000} className="gap-3">
                {largeInstructionSet.map((instruction, index) => (
                  instruction && ( // Additional null check for individual instructions
                    <li
                      key={`${index}-${instruction}`} // Better key strategy
                      className={cn(
                        "relative mx-auto min-h-fit w-[calc(100%-10px)] cursor-pointer overflow-hidden rounded-lg p-3 flex gap-3 items-center",
                        "transition-all duration-200 ease-in-out hover:scale-[103%]",
                        "bg-green-400/10 [box-shadow:0_0_0_1px_rgba(0,0,0,.02),0_1px_2px_rgba(0,0,0,.03),0_3px_7px_rgba(0,0,0,.03)]"
                      )}
                    >
                      <div className="shrink-0 w-5 h-5 bg-emerald-500/50 text-emerald-800 text-sm rounded-full flex items-center justify-center">
                        {(index % (dietPlan.instructions?.length || 1)) + 1}
                      </div>
                      <p className="text-sm leading-snug text-gray-700">
                        {instruction}
                      </p>
                    </li>
                  )
                ))}
              </AnimatedList>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-white rounded-b-lg"></div>
            </CardContent>
          </Card>
        )}
        <div className="border-b flex items-center justify-center w-full pt-3 border-emerald-100 mt-2">
          <Link href="/dashboard/dietplan" className="text-sm text-emerald-500 hover:underline mt-2">
            View Full Diet Plan
          </Link>
        </div>

        <div className='className="flex  w-full bg-emerald-50 items-center justify-center  mt-3 rounded-lg'>
          <CoolMode>
            <button className='min-h-[100px] w-full font-bold text-2xl uppercase text-emerald-100 '>Click For Fun!</button>
          </CoolMode>
        </div>
      </section>
    </aside>
  );
};

export default RightSidebar;