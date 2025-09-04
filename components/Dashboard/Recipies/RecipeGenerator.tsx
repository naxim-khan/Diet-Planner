'use client'
import { useState, useEffect, useCallback } from "react";
import { Tabs } from "../../ui/tabs";
import Image from "next/image";
import toast from "react-hot-toast";
import { Loader2, ShoppingCart, RefreshCw, ChefHat } from "lucide-react";
import { useRouter } from 'next/navigation';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { WobbleCard } from "../../ui/wobble-card";
import Link from "next/link";

interface Recipe {
    _id: string;
    dietPlanId: string;
    day: number;
    mealType: 'breakfast' | 'lunch' | 'dinner';
    title: string;
    ingredients: string[];
    steps: string[];
    instructions: string[];
    nutrition: {
        calories: number;
        protein: string;
        carbohydrates: string;
        fats: string;
    };
    image?: string;
    cooking_time?: string;
    status: 'pending' | 'completed';
}

interface DietPlan {
    _id: string;
    userId: string;
    daily_plan: Array<{
        day: number;
        breakfast: Array<{ meal?: string; ingredients?: string[]; calories?: number }>;
        lunch: Array<{ meal?: string; ingredients?: string[]; calories?: number }>;
        dinner: Array<{ meal?: string; ingredients?: string[]; calories?: number }>;
    }>;
    calories_per_day: number;
    macronutrient_distribution: {
        protein: string;
        carbohydrates: string;
        fats: string;
    };
    foods_to_avoid: string[];
    alternatives: Array<{
        original: string;
        alternatives: string[];
    }>;
}

interface User {
    userId: string;
    firstName: string;
    lastName: string;
    dietaryRestrictions: string;
    fitnessGoal: string;
    preferredCuisine: string;
}

const fetchImageFromUnsplash = async (query: string) => {
    try {
        const accessKey = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY;
        const response = await fetch(
            `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=1&client_id=${accessKey}`
        );

        if (!response.ok) throw new Error('Unsplash API request failed');

        const data = await response.json();
        return data.results?.[0]?.urls?.small || null;
    } catch (error) {
        console.error('Error fetching from Unsplash:', error);
        return null;
    }
};

const RecipeCard = ({ recipe, onRegenerate, isProcessing }: {
    recipe: Recipe,
    onRegenerate: () => void,
    isProcessing: boolean
}) => {
    const router = useRouter();
    const [imageError, setImageError] = useState(false);
    const [unsplashImage, setUnsplashImage] = useState<string | null>(null);

    useEffect(() => {
        const fetchImage = async () => {
            try {
                const searchQuery = recipe.mealType || recipe.title;
                const imageUrl = await fetchImageFromUnsplash(searchQuery);
                setUnsplashImage(imageUrl);
            } catch (error) {
                console.error('Failed to fetch Unsplash image:', error);
                setUnsplashImage(null);
            }
        };

        fetchImage();
    }, [recipe.mealType, recipe.title]);

    const nutritionData = [
        { name: 'Protein', value: parseFloat(recipe.nutrition.protein.replace('g', '')) },
        { name: 'Carbs', value: parseFloat(recipe.nutrition.carbohydrates.replace('g', '')) },
        { name: 'Fats', value: parseFloat(recipe.nutrition.fats.replace('g', '')) }
    ];

    const COLORS = ['#10B981', '#34D399', '#6EE7B7'];

    return (
        <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden w-full h-full min-h-fit flex flex-col">
            <div className="relative h-full w-full min-h-40 max-h-40">
                {unsplashImage ? (
                    <Image
                        src={unsplashImage}
                        alt={recipe.title}
                        layout="fill"
                        objectFit="cover"
                        className="rounded-t-2xl"
                        onError={() => setUnsplashImage(null)}
                    />
                ) : (
                    <Image
                        src={imageError ? "/img/lunch.jpg" : recipe.image || "/img/dinner.jpg"}
                        alt={recipe.title}
                        layout="fill"
                        objectFit="cover"
                        className="rounded-t-2xl"
                        onError={() => setImageError(true)}
                    />
                )}
                <div className="absolute bottom-2 left-2 bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm flex items-center">
                    <ChefHat size={16} className="mr-2" />
                    {recipe.cooking_time || '25 mins'}
                </div>
            </div>

            <div className="p-2 sm:p-6 bg-emerald-50 flex-1 flex flex-col">
                <div className="flex-1 space-y-4">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold text-gray-800">{recipe.title}</h3>
                        <button
                            onClick={onRegenerate}
                            className="text-emerald-600 hover:text-emerald-800 transition-colors"
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <Loader2 className="animate-spin h-5 w-5" />
                            ) : (
                                <RefreshCw size={20} />
                            )}
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <p className="text-sm font-semibold text-emerald-600 mb-2">Ingredients:</p>
                            <div className="flex flex-wrap gap-2">
                                {recipe.ingredients.map((ing, i) => (
                                    <span
                                        key={i}
                                        className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm"
                                    >
                                        {ing}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mx-auto w-full">
                            <WobbleCard
                                containerClassName="col-span-1 lg:col-span-2 h-full bg-green-200 min-h-fit lg:min-h-[300px]"
                                className="p-4 sm:px-4"
                            >
                                {recipe.steps.length > 0 && (
                                    <div>
                                        <p className="text-sm font-semibold text-emerald-600 mb-2">Detailed Steps:</p>
                                        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                                            {recipe.steps.map((step, i) => (
                                                <li key={i} className="bg-gray-25 p-3 rounded-lg shadow-sm">
                                                    {step.replace(/^Step \d+: /, '')}
                                                </li>
                                            ))}
                                        </ol>
                                    </div>
                                )}
                            </WobbleCard>

                            <WobbleCard containerClassName="col-span-1 bg-green-200 min-h-[300px]" className="p-4 sm:px-4">
                                <p className="text-sm font-semibold text-emerald-600 mb-4">Nutrition Breakdown:</p>
                                <div className="bg-gray-25 p-4 rounded-lg shadow-sm">
                                    <ResponsiveContainer width="100%" height={200}>
                                        <PieChart>
                                            <Pie
                                                data={nutritionData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {nutritionData.map((entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={COLORS[index % COLORS.length]}
                                                    />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="flex justify-center gap-4 mt-4">
                                        {nutritionData.map((nutrient, index) => (
                                            <div key={nutrient.name} className="flex items-center gap-2">
                                                <div
                                                    className="w-3 h-3 rounded-full"
                                                    style={{ backgroundColor: COLORS[index] }}
                                                />
                                                <span className="text-sm text-gray-700">
                                                    {nutrient.name}: {recipe.nutrition[nutrient.name.toLowerCase() as keyof typeof recipe.nutrition]}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 text-center mt-4">
                                    <div className="bg-white p-3 rounded-lg shadow-sm">
                                        <p className="text-xs text-emerald-600 font-semibold">Calories</p>
                                        <p className="text-lg font-bold text-gray-800">{recipe.nutrition.calories}</p>
                                    </div>
                                    <div className="bg-white p-3 rounded-lg shadow-sm">
                                        <p className="text-xs text-emerald-600 font-semibold">Prep Time</p>
                                        <p className="text-lg font-bold text-gray-800">{recipe.cooking_time || '25 mins'}</p>
                                    </div>
                                    <div className="bg-white p-3 rounded-lg shadow-sm">
                                        <p className="text-xs text-emerald-600 font-semibold">Servings</p>
                                        <p className="text-lg font-bold text-gray-800">2</p>
                                    </div>
                                </div>
                            </WobbleCard>

                            <WobbleCard containerClassName="col-span-1 lg:col-span-3 bg-green-300 min-h-fit lg:min-h-[600px] xl:min-h-[300px]" className="p-4 py-8 sm:px-4">
                                {recipe.instructions.length > 0 && (
                                    <div>
                                        <p className="text-sm font-semibold text-emerald-600 mb-2">Quick Instructions:</p>
                                        <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                                            {recipe.instructions.map((instruction, i) => (
                                                <li key={i} className="bg-gray-25 p-3 rounded-lg shadow-sm">
                                                    {instruction}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </WobbleCard>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const GenerateMealCard = ({ mealType, onGenerate, isProcessing }: {
    mealType: string,
    onGenerate: () => void,
    isProcessing: boolean
}) => (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden w-full h-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-emerald-100">
        <div className="text-center space-y-4">
            <ChefHat size={40} className="text-emerald-600 mx-auto" />
            <h3 className="text-xl font-semibold text-gray-800">No {mealType} Generated</h3>
            <button
                onClick={onGenerate}
                disabled={isProcessing}
                className="px-6 py-2 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition-colors flex items-center gap-2"
            >
                {isProcessing ? (
                    <Loader2 className="animate-spin h-5 w-5" />
                ) : (
                    <>
                        <RefreshCw size={18} />
                        Generate {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
                    </>
                )}
            </button>
        </div>
    </div>
);

export default function RecipeGenerator() {
    const router = useRouter();
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const getCurrentDay = useCallback((): number => {
        const date = new Date();
        return date.getDay() || 7;
    }, []);

    const todayDay = getCurrentDay();

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch user data
            const userResponse = await fetch('/api/user');
            if (!userResponse.ok) throw new Error('Failed to fetch user data');
            const userData = await userResponse.json();

            // Fetch diet plan
            const dietPlanResponse = await fetch('/api/dietplans');
            if (!dietPlanResponse.ok) throw new Error("Unable to fetch your diet plan. If you haven't created one yet, please generate it first from the diet plans page.");
            const dietPlanData = await dietPlanResponse.json();

            // Fetch existing recipes for today
            const recipesResponse = await fetch(`/api/recipes/?dietPlanId=${dietPlanData.dietPlan._id}&day=${todayDay}`);
            const recipesData = await recipesResponse.json();

            setUser(userData.user);
            setDietPlan(dietPlanData.dietPlan);
            setRecipes(recipesData);

            // Check if we need to generate recipes
            const missingMealTypes = ['breakfast', 'lunch', 'dinner'].filter(mealType =>
                !recipesData.some(recipe => recipe.mealType === mealType)
            );

            if (missingMealTypes.length > 0) {
                await createAndGenerateRecipes(userData.user, dietPlanData.dietPlan, todayDay, recipesData);
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred');
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    }, [todayDay]);


    const createAndGenerateRecipes = useCallback(async (user: User, dietPlan: DietPlan, day: number, existingRecipes: Recipe[]) => {
        try {
            setProcessing('all');

            // Create missing recipes first
            const mealTypes: ('breakfast' | 'lunch' | 'dinner')[] = ['breakfast', 'lunch', 'dinner'];
            const newRecipes = await Promise.all(
                mealTypes.map(async (mealType) => {
                    if (!existingRecipes.some(r => r.mealType === mealType)) {
                        const res = await fetch('/api/recipes', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                dietPlanId: dietPlan._id,
                                day,
                                mealType,
                                status: 'pending'
                            })
                        });
                        return res.json();
                    }
                    return null;
                })
            );

            // Process generation with error handling
            const results = await Promise.allSettled(
                [...existingRecipes, ...newRecipes.filter(r => r !== null)]
                    .filter(r => r.status === 'pending')
                    .map(recipe =>
                        fetch(`/api/recipes?id=${recipe._id}`, {
                            method: 'PUT'
                        })
                    )
            );

            // Handle failures
            const errors = results.filter(r => r.status === 'rejected');
            if (errors.length > 0) {
                throw new Error(`Failed to generate ${errors.length} recipes`);
            }

            // Refresh data
            const finalRes = await fetch(`/api/recipes/?dietPlanId=${dietPlan._id}&day=${day}`);
            setRecipes(await finalRes.json());

        } catch (err: any) {
            toast.error(err.message || 'Error generating recipes');
        } finally {
            setProcessing(null);
        }
    }, []);

    const generateSingleRecipe = useCallback(async (mealType: 'breakfast' | 'lunch' | 'dinner') => {
        if (!dietPlan) return;

        try {
            setProcessing(mealType);

            // Create new recipe entry
            const res = await fetch('/api/recipes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    dietPlanId: dietPlan._id,
                    day: todayDay,
                    mealType,
                    status: 'pending'
                })
            });

            const newRecipe = await res.json();

            // Generate content
            await fetch(`/api/recipes?id=${newRecipe._id}`, { method: 'PUT' });

            // Update recipes list
            const updatedRes = await fetch(`/api/recipes/?dietPlanId=${dietPlan._id}&day=${todayDay}`);
            setRecipes(await updatedRes.json());

        } catch (err) {
            toast.error(`Failed to generate ${mealType}`);
        } finally {
            setProcessing(null);
        }
    }, [dietPlan, todayDay]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const getRecipeByMealType = (mealType: string) =>
        recipes.find(r => r.mealType === mealType);

    const tabs = [
        {
            title: "Breakfast",
            value: "breakfast",
            content: (
                <div className="w-full h-full rounded-2xl p-4 bg-gradient-to-tr from-green-100 to-green-200">
                    {getRecipeByMealType('breakfast') ? (
                        <RecipeCard
                            recipe={getRecipeByMealType('breakfast')!}
                            onRegenerate={() => generateSingleRecipe('breakfast')}
                            isProcessing={processing === 'breakfast'}
                        />
                    ) : (
                        <GenerateMealCard
                            mealType="breakfast"
                            onGenerate={() => generateSingleRecipe('breakfast')}
                            isProcessing={processing === 'breakfast'}
                        />
                    )}
                </div>
            ),
        },
        {
            title: "Lunch",
            value: "lunch",
            content: (
                <div className="w-full h-full rounded-2xl p-4 bg-gradient-to-tr from-green-100 to-green-200">
                    {getRecipeByMealType('lunch') ? (
                        <RecipeCard
                            recipe={getRecipeByMealType('lunch')!}
                            onRegenerate={() => generateSingleRecipe('lunch')}
                            isProcessing={processing === 'lunch'}
                        />
                    ) : (
                        <GenerateMealCard
                            mealType="lunch"
                            onGenerate={() => generateSingleRecipe('lunch')}
                            isProcessing={processing === 'lunch'}
                        />
                    )}
                </div>
            ),
        },
        {
            title: "Dinner",
            value: "dinner",
            content: (
                <div className="w-full h-full rounded-2xl p-4 bg-gradient-to-tr from-green-100 to-green-200">
                    {getRecipeByMealType('dinner') ? (
                        <RecipeCard
                            recipe={getRecipeByMealType('dinner')!}
                            onRegenerate={() => generateSingleRecipe('dinner')}
                            isProcessing={processing === 'dinner'}
                        />
                    ) : (
                        <GenerateMealCard
                            mealType="dinner"
                            onGenerate={() => generateSingleRecipe('dinner')}
                            isProcessing={processing === 'dinner'}
                        />
                    )}
                </div>
            ),
        },
    ];

    if (loading) {
        return (
            <div className="min-h-screen p-8 flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-600 h-12 w-12" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 s bg-red-50 border border-red-200 rounded-md max-w-2xl mx-auto mt-8">
                <h3 className="text-red-800 font-medium">Something Missing...!</h3>
                <p className="mt-1">{error}</p>
                {dietPlan ? (
                    <button
                        className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                        onClick={fetchData}
                    >
                        Try Again
                    </button>
                ) : (
                    <Link
                        href="/dashboard/dietplan"
                        className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 inline-block text-center"
                    >
                        Generate Diet Plan
                    </Link>
                )}

            </div>
        );
    }

    return (
        <div className=" py-8 min-h-screen">
            <Tabs
                tabs={tabs}
                containerClassName="gap-4"
                contentClassName="mt-4 gap-4 w-full h-auto"
                activeTabClassName="bg-green-500/20"
                tabClassName="px-6 py-2 rounded-full transition-colors text-green-800 hover:bg-green-100"
            />

            <div className="mt-8 text-center">
                <button
                    className="px-6 py-2 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition-colors"
                    onClick={() => createAndGenerateRecipes(user!, dietPlan!, todayDay, recipes)}
                    disabled={!!processing}
                >
                    {processing === 'all' ? (
                        <Loader2 className="animate-spin h-5 w-5 mx-4" />
                    ) : (
                        'Regenerate All Recipes'
                    )}
                </button>
            </div>
        </div>
    );
}