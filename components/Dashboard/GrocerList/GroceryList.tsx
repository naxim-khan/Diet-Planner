// 'use client'
// import { useEffect, useState } from 'react';

// const Spinner = () => (
//   <div className="flex items-center justify-center w-24 h-24">
//     <div className="w-8 h-8 border-3 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
//   </div>
// );

// const fetchImageFromUnsplash = async (name: string) => {
//   const accessKey = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY;
//   const response = await fetch(`https://api.unsplash.com/search/photos?query=${name}&per_page=1&client_id=${accessKey}`);
//   const data = await response.json();
//   return data.results?.[0]?.urls?.small || null;
// };

// interface GroceryItem {
//   name: string;
//   quantity: string;
//   mealType: string;
//   image: string;
//   totalQuantity: number;
// }

// const GroceryList = () => {
//   const [groceries, setGroceries] = useState<GroceryItem[] | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [imageLoading, setImageLoading] = useState<{ [key: string]: boolean }>({});

//   useEffect(() => {
//     const fetchGroceries = async () => {
//       try {
//         const response = await fetch('/api/dietplans/');
//         const data = await response.json();

//         const mealTypeMap = {
//           breakfast: new Map<string, { name: string, quantity: string, total: number }>(),
//           lunch: new Map<string, { name: string, quantity: string, total: number }>(),
//           dinner: new Map<string, { name: string, quantity: string, total: number }>()
//         };

//         // Process all days and aggregate quantities
//         for (const dayPlan of data.dietPlan.daily_plan) {
//           for (const mealType of ['breakfast', 'lunch', 'dinner'] as const) {
//             const meal = dayPlan[mealType][0];
//             for (const ingredient of meal.ingredients) {
//               const [nameRaw, quantity] = ingredient.split(', ');
//               const name = nameRaw.charAt(0).toUpperCase() + nameRaw.slice(1);
//               const key = name.toLowerCase();
//               const quantityValue = parseInt(quantity.replace(/\D/g, '')) || 0;

//               if (mealTypeMap[mealType].has(key)) {
//                 const existing = mealTypeMap[mealType].get(key)!;
//                 mealTypeMap[mealType].set(key, {
//                   ...existing,
//                   total: existing.total + quantityValue,
//                   quantity: `${existing.total + quantityValue}g`
//                 });
//               } else {
//                 mealTypeMap[mealType].set(key, {
//                   name,
//                   quantity,
//                   total: quantityValue
//                 });
//               }
//             }
//           }
//         }

//         // Process images and create final array
//         const allIngredients: GroceryItem[] = [];
//         const seenIngredients = new Set<string>();

//         for (const mealType of ['breakfast', 'lunch', 'dinner'] as const) {
//           for (const [key, item] of mealTypeMap[mealType].entries()) {
//             if (!seenIngredients.has(key)) {
//               seenIngredients.add(key);
//               setImageLoading(prev => ({ ...prev, [key]: true }));

//               let image = localStorage.getItem(`unsplash_image_${key}`);
//               if (!image) {
//                 image = await fetchImageFromUnsplash(key);
//                 if (image) localStorage.setItem(`unsplash_image_${key}`, image);
//               }

//               allIngredients.push({ 
//                 name: item.name,
//                 quantity: item.quantity,
//                 mealType,
//                 image: image || '',
//                 totalQuantity: item.total
//               });
//               setImageLoading(prev => ({ ...prev, [key]: false }));
//             }
//           }
//         }

//         setGroceries(allIngredients);
//         setLoading(false);
//       } catch (err) {
//         setError(err instanceof Error ? err.message : 'Failed to fetch groceries');
//         setLoading(false);
//       }
//     };

//     fetchGroceries();
//   }, []);

//   if (loading) return (
//     <div className="animate-pulse rounded-2xl bg-white p-8 shadow-lg">
//       <div className="h-8 bg-emerald-100 rounded w-1/3 mb-6"></div>
//       <div className="grid gap-6 md:grid-cols-3">
//         {[1, 2, 3].map((i) => (
//           <div key={i} className="h-64 bg-emerald-50 rounded-xl p-4"></div>
//         ))}
//       </div>
//     </div>
//   );

//   if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
//   if (!groceries) return <div className="text-center py-8 text-emerald-600">No groceries needed this week!</div>;

//   return (
//     <div className="rounded-2xl bg-gradient-to-br from-white to-emerald-50 shadow-2xl hover:shadow-3xl transition-all duration-300 overflow-hidden w-full h-full min-h-fit flex flex-col p-6 lg:p-8">
//       <header className="mb-8 text-center relative overflow-hidden">
//         <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-300 opacity-10 -rotate-1"></div>
//         <h2 className="text-3xl lg:text-4xl font-extrabold text-emerald-800 mb-2 relative z-10">
//           Weekly Grocery List
//           <span className="ml-3 text-emerald-600">🛒</span>
//         </h2>
//         <p className="text-emerald-600 font-medium">All ingredients for your weekly meal plan</p>
//       </header>

//       <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
//         {['breakfast', 'lunch', 'dinner'].map((mealType) => (
//           <div
//             key={mealType}
//             className="group relative bg-white/90 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-emerald-100/50"
//           >
//             <div className="flex items-center justify-between mb-6">
//               <h3 className="text-emerald-700 text-xl font-bold capitalize flex items-center gap-3">
//                 <span className="p-2 bg-emerald-100 rounded-lg">
//                   <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     {mealType === 'breakfast' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>}
//                     {mealType === 'lunch' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>}
//                     {mealType === 'dinner' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.701 2.701 0 00-1.5-.454M9 6v2m3-2v2m3-2v2M9 3h.01M12 3h.01M15 3h.01M21 21v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7h18zm-3-9v-2a2 2 0 00-2-2H8a2 2 0 00-2 2v2h12z"/>}
//                   </svg>
//                 </span>
//                 {mealType}
//               </h3>
//               <span className="text-sm font-medium text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">
//                 {groceries.filter(item => item.mealType === mealType).length} items
//               </span>
//             </div>

//             <div className="space-y-5">
//               {groceries.filter(item => item.mealType === mealType).map((item, index) => (
//                 <div
//                   key={index}
//                   className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-emerald-50"
//                 >
//                   <div className="relative flex-shrink-0">
//                     {imageLoading[item.name.toLowerCase()] ? (
//                       <Spinner />
//                     ) : (
//                       <div className="relative group">
//                         <img
//                           src={item.image}
//                           alt={item.name}
//                           className="w-24 h-24 lg:w-28 lg:h-28 rounded-xl object-cover border-2 border-emerald-100 transform group-hover:scale-105 transition-transform duration-300"
//                           loading="lazy"
//                         />
//                         <div className="absolute inset-0 bg-gradient-to-t from-emerald-800/20 to-transparent rounded-xl"></div>
//                       </div>
//                     )}
//                   </div>

//                   <div className="flex-1 min-w-0">
//                     <h4 className="text-lg font-semibold text-emerald-900 truncate">{item.name}</h4>
//                     <p className="text-sm text-emerald-600 mt-1 font-medium">
//                       Total: {item.totalQuantity}g
//                     </p>
//                     <p className="text-xs text-emerald-400 mt-1">Per serving: {item.quantity}</p>
//                   </div>

//                   <label className="relative inline-flex items-center cursor-pointer">
//                     <input
//                       type="checkbox"
//                       className="form-checkbox h-6 w-6 text-emerald-600 rounded-lg border-2 border-emerald-300 focus:ring-emerald-500 transition-colors"
//                     />
//                   </label>
//                 </div>
//               ))}
//             </div>
//           </div>
//         ))}
//       </div>

//       <div className="mt-10 pt-8 border-t border-emerald-100/50">
//         <div className="relative bg-gradient-to-r from-emerald-100 to-green-100 rounded-2xl p-8 overflow-hidden">
//           <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-200/20 rounded-full transform translate-x-1/2 -translate-y-1/2"></div>
//           <div className="relative z-10">
//             <h3 className="text-xl font-bold text-emerald-800 mb-5 flex items-center gap-3">
//               <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
//               </svg>
//               Pro Shopping Tips
//             </h3>
//             <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//               <li className="flex items-start gap-3 p-4 bg-white/90 backdrop-blur-sm rounded-xl shadow-sm">
//                 <span className="text-emerald-600 text-2xl">🥑</span>
//                 <div>
//                   <p className="font-medium text-emerald-900">Fresh Produce</p>
//                   <p className="text-sm text-emerald-600 mt-1">Buy avocados slightly underripe for longer shelf life</p>
//                 </div>
//               </li>
//               <li className="flex items-start gap-3 p-4 bg-white/90 backdrop-blur-sm rounded-xl shadow-sm">
//                 <span className="text-emerald-600 text-2xl">🥩</span>
//                 <div>
//                   <p className="font-medium text-emerald-900">Meat Storage</p>
//                   <p className="text-sm text-emerald-600 mt-1">Keep raw meats in sealed containers at the bottom shelf</p>
//                 </div>
//               </li>
//               <li className="flex items-start gap-3 p-4 bg-white/90 backdrop-blur-sm rounded-xl shadow-sm">
//                 <span className="text-emerald-600 text-2xl">🌿</span>
//                 <div>
//                   <p className="font-medium text-emerald-900">Herb Care</p>
//                   <p className="text-sm text-emerald-600 mt-1">Store fresh herbs in water-filled jars like flowers</p>
//                 </div>
//               </li>
//             </ul>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default GroceryList;



'use client'
import { useEffect, useState } from 'react';
import { Apple } from 'lucide-react';
import { pdf } from '@react-pdf/renderer';
import GroceryListPDF from '../../GroceryListPDF';
import Link from 'next/link';
const Spinner = () => (
  <div className="flex items-center justify-center w-24 h-24">
    <div className="w-8 h-8 border-3 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

const fetchImageFromUnsplash = async (name: string) => {
  const accessKey = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY;
  const response = await fetch(`https://api.unsplash.com/search/photos?query=${name}&per_page=1&client_id=${accessKey}`);
  const data = await response.json();
  return data.results?.[0]?.urls?.small || null;
};

const GroceryList = () => {
  const [ingredients, setIngredients] = useState<{ name: string, image: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState<{ [key: string]: boolean }>({});

  const generatePDF = async () => {
    try {
      const instance = pdf(<GroceryListPDF ingredients={ingredients} />);
      const blob = await instance.toBlob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = 'grocery-list.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Cleanup
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  useEffect(() => {
    const fetchIngredients = async () => {
      try {
        const response = await fetch('/api/dietplans/');
        const data = await response.json();

        const uniqueIngredients = [...new Set(data.dietPlan.all_ingredients)]
          .map(ingredient => ({
            name: ingredient.charAt(0).toUpperCase() + ingredient.slice(1),
            image: ''
          }));

        const ingredientsWithImages = await Promise.all(
          uniqueIngredients.map(async (item) => {
            const key = item.name.toLowerCase();
            setImageLoading(prev => ({ ...prev, [key]: true }));

            let image = localStorage.getItem(`unsplash_image_${key}`);
            if (!image) {
              image = await fetchImageFromUnsplash(key);
              if (image) localStorage.setItem(`unsplash_image_${key}`, image);
            }

            setImageLoading(prev => ({ ...prev, [key]: false }));
            return { ...item, image: image || '' };
          })
        );

        setIngredients(ingredientsWithImages);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch ingredients');
        setLoading(false);
      }
    };

    fetchIngredients();
  }, []);

  if (loading) return (
    <div className="animate-pulse rounded-2xl bg-white p-8 shadow-lg max-w-7xl mx-auto">
      <div className="h-8 bg-emerald-100 rounded w-1/3 mb-6 mx-auto"></div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="h-32 bg-emerald-50 rounded-xl"></div>
        ))}
      </div>
    </div>
  );

  if (!ingredients || ingredients.length === 0) {
    return (
      <div className="w-full text-center p-4 bg-amber-50 text-amber-800 rounded-lg shadow-sm mt-4">
        <p className="mb-2 text-sm sm:text-base font-medium">
          No ingredients found. Please create a diet plan first.
        </p>
        <Link
          href="/dashboard/dietplan"
          className="text-emerald-600 font-semibold hover:underline"
        >
          Go to Diet Plans
        </Link>
      </div>
    );
  }


  if (error) return <div className="text-center py-8 text-red-500 max-w-7xl mx-auto">Error: {error}</div>;

  return (
    <div className="p-2 py-4 md:p-6 w-full  rounded-2xl border border-gray-100 mx-auto space-y-6">
      {/* Notification Banner */}
      <div className="bg-emerald-50 border-l-4 border-emerald-400 p-3 mb-4 rounded-lg flex items-start gap-2">
        <svg className="w-4 h-4 flex-shrink-0 text-emerald-600 mt-1" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
        <p className="text-xs md:text-sm text-emerald-800">
          Images are for Visual references only - ingredient appearances may vary. Please verify products before purchase.
        </p>
      </div>

      {/* Header Section */}
      <div className="mb-6 text-center space-y-3">
        <h1 className="text-2xl lg:text-3xl font-bold text-emerald-800 inline-flex items-center gap-2 justify-center">
          {/* <Apple className="w-6 h-6" /> */}
          Diet Plan Ingredients
          <Apple className="w-6 h-6" />
        </h1>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <p className="text-emerald-600 font-medium text-base">
            {ingredients.length} Essential Items
          </p>
          <button
            onClick={generatePDF}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-full transition-all duration-200 shadow-sm hover:shadow-emerald-200 text-sm md:text-base"
          >
            <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export to PDF
          </button>
        </div>
      </div>

      {/* Ingredients Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3">
        {ingredients.map((item, index) => (
          <div
            key={index}
            className="relative group bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 border border-emerald-50"
          >
            <div className="aspect-square overflow-hidden rounded-t-lg relative">
              {imageLoading[item.name.toLowerCase()] ? (
                <Spinner />
              ) : (
                <>
                  <img
                    src={item.image || '/img/no_image.png'}
                    alt={item.name}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-800/10 to-transparent" />
                </>
              )}
            </div>
            <h3 className="text-center font-medium text-emerald-900 p-2 truncate text-xs md:text-sm">
              {item.name}
            </h3>
          </div>
        ))}
      </div>

      {/* Mobile PDF Button */}
      <button
        onClick={generatePDF}
        className="fixed bottom-4 right-4 sm:hidden z-50 p-3 bg-emerald-600 text-white rounded-full shadow-lg hover:bg-emerald-700 transition-colors duration-200"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </button>
      <br /><br /><br /><br /><br /><br /><br />
    </div>
  );
};

export default GroceryList;