"use client";

import { useEffect, useState } from 'react';
import { useForm, Control } from 'react-hook-form';
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../../ui/button";
import { Form } from "../../ui/form";
import CustomInput from '../../CustomInput';
import CustomSelect from '../../CustomSelect';
import { Loader2 } from 'lucide-react';
import { getLoggedInUser, updateUserProfile, getUserProfile, updateUserDetails, deleteUserAccount, changePassword } from '../../../lib/actions/users.action';
import {
    GENDER_OPTIONS,
    DIETARY_RESTRICTIONS,
    ACTIVITY_LEVEL,
    FITNESS_GOALS,
    LIFESTYLE_OPTIONS,
    MEAL_TYPE,
    PREFERRED_CUISINE,
    COOKING_STYLE
} from '../../../constants';
import { User, Upload, Trash2, Key } from "lucide-react";

// Helper type to extract enum values
type ValueOf<T> = T[keyof T];
type EnumValues<T extends readonly any[]> = T[number]['value'];

const settingsSchema = z.object({
    firstName: z.string().min(2, "Too short").max(50, "Too long"),
    lastName: z.string().min(2, "Too short").max(50, "Too long"),
    email: z.string().email("Invalid email"),
    age: z.number().min(13, "Minimum age is 13").max(120, "Invalid age"),
    weight: z.number().min(30, "Minimum weight is 30kg").max(300, "Maximum weight is 300kg"),
    height: z.number().min(120, "Minimum height is 120cm").max(250, "Maximum height is 250cm"),
    gender: z.enum(GENDER_OPTIONS.map(o => o.value) as [string, ...string[]]),
    dietaryRestrictions: z.enum(DIETARY_RESTRICTIONS.map(o => o.value) as [string, ...string[]]),
    healthIssues: z.string().optional(),
    fitnessGoal: z.enum(FITNESS_GOALS.map(o => o.value) as [string, ...string[]]),
    activityLevel: z.enum(ACTIVITY_LEVEL.map(o => o.value) as [string, ...string[]]),
    lifestyle: z.enum(LIFESTYLE_OPTIONS.map(o => o.value) as [string, ...string[]]),
    country: z.string(),
    region: z.string(),
    mealType: z.enum(MEAL_TYPE.map(o => o.value) as [string, ...string[]]),
    preferredCuisine: z.enum(PREFERRED_CUISINE.map(o => o.value) as [string, ...string[]]),
    cookingStyle: z.enum(COOKING_STYLE.map(o => o.value) as [string, ...string[]]),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

const SettingsPage = () => {
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const form = useForm<SettingsFormValues>({
        resolver: zodResolver(settingsSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            age: 0,
            weight: 0.0,
            height: 0.0,
            gender: GENDER_OPTIONS[0].value,
            dietaryRestrictions: DIETARY_RESTRICTIONS[0].value,
            fitnessGoal: FITNESS_GOALS[0].value,
            activityLevel: ACTIVITY_LEVEL[0].value,
            lifestyle: LIFESTYLE_OPTIONS[0].value,
            country: "",
            region: "",
            mealType: MEAL_TYPE[0].value,
            preferredCuisine: PREFERRED_CUISINE[0].value,
            cookingStyle: COOKING_STYLE[0].value,
            healthIssues: "",
        }
    });

    useEffect(() => {
        const loadUserData = async () => {
            try {
                const loggedInUser = await getLoggedInUser();
                if (loggedInUser) {
                    setUser(loggedInUser);
                    const profileData = await getUserProfile(loggedInUser.$id);
                    if (profileData) {
                        setProfile(profileData);
                        form.reset({
                            ...profileData,
                            age: Number(profileData.age),
                            weight: Number(profileData.weight),
                            height: Number(profileData.height),
                        });
                    }
                }
            } catch (error) {
                setErrorMessage('Failed to load user data');
            } finally {
                setLoading(false);
            }
        };
        loadUserData();
    }, [form]);

    const handleFormSubmit = async (data: SettingsFormValues) => {
        setIsLoading(true);
        try {
            const result = await updateUserDetails(profile.$id, data);
            if (result.success) {
                setSuccessMessage('Profile updated successfully!');
                setProfile({ ...profile, ...data });
                setIsEditing(false);
            } else {
                setErrorMessage(result.error || 'Failed to update profile');
            }
        } catch (error) {
            setErrorMessage('Error updating profile');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAccountDeletion = async (password: string) => {
        if (!user) {
            setErrorMessage('User not found');
            return;
        }

        if (!password) {
            setErrorMessage('Please enter your password to confirm account deletion');
            return;
        }

        try {
            setIsLoading(true);
            const result = await deleteUserAccount(password);
            if (result.success) {
                setSuccessMessage('Account deleted successfully! Redirecting...');
                setTimeout(() => {
                    window.location.href = '/';
                }, 2000);
            } else {
                setErrorMessage(result.error || 'Failed to delete account');
            }
        } catch (error) {
            setErrorMessage('An error occurred while deleting your account');
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (loading || !e.target.files?.[0]) return;
        const file = e.target.files[0];

        try {
            setLoading(true);
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', 'profile_images');

            const cloudinaryRes = await fetch(
                `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
                { method: 'POST', body: formData }
            );

            const cloudinaryData = await cloudinaryRes.json();
            const updateResult = await updateUserProfile(profile.$id, cloudinaryData.secure_url);

            setUser((prev: any) => ({
                ...prev,
                profile_img: cloudinaryData.secure_url,
            }));

            setProfile((prevProfile: any) => ({
                ...prevProfile,
                profile_img: cloudinaryData.secure_url,
            }));

            setSuccessMessage('Profile image uploaded successfully!');
        } catch (error: any) {
            setErrorMessage(error.message || 'Image upload failed');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (currentPassword: string, newPassword: string) => {
        setIsLoading(true);
        try {
            const result = await changePassword(currentPassword, newPassword);
            if (result.success) {
                setSuccessMessage('Password changed successfully!');
                setShowPasswordModal(false);
            } else {
                setErrorMessage(result.error || 'Failed to change password');
            }
        } catch (error) {
            setErrorMessage('An error occurred while changing your password');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEditClick = () => {
        setIsEditing(true); // Enable editing mode
    };

    const handleCancelClick = () => {
        form.reset(); // Reset form values to original
        setIsEditing(false); // Disable editing mode
    };

    if (loading) {
        return (
            <div className="w-full h-screen flex items-center justify-center">
                <Loader2 className="animate-spin h-12 w-12 text-emerald-600" />
            </div>
        );
    }

    return (
        <div className="w-full mx-auto p-4 md:p-8 min-h-screen">
            {/* Success/Error Modals */}
            {successMessage && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold text-emerald-600 mb-4">Success!</h3>
                        <p className="text-gray-600 mb-4">{successMessage}</p>
                        <button
                            onClick={() => setSuccessMessage(null)}
                            className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

            {errorMessage && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold text-red-600 mb-4">Error</h3>
                        <p className="text-gray-600 mb-4">{errorMessage}</p>
                        <button
                            onClick={() => setErrorMessage(null)}
                            className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

            <h1 className="text-4xl font-bold text-emerald-800 mb-8">Account Settings</h1>

            <div className="grid grid-cols-1 lg:grid-cols-1 gap-8 mb-8">
                {/* Profile Image Section */}
                <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                    <div className="flex flex-col items-center gap-6">
                        <h2 className="text-2xl font-semibold text-emerald-800 mb-2">Profile Photo</h2>
                        <div className="relative group">
                            <div className="w-48 h-48 rounded-full border-4 border-emerald-100 overflow-hidden shadow-md">
                                {profile?.profile_img ? (
                                    <img
                                        src={profile.profile_img}
                                        alt="Profile"
                                        className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-emerald-50 flex items-center justify-center">
                                        <User className="w-20 h-20 text-emerald-200" />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 w-full items-center justify-center">
                            <label className={`cursor-pointer bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-all duration-200 flex items-center justify-center gap-1.5 text-sm font-medium ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
                                {loading ? (
                                    <Loader2 className="animate-spin h-4 w-4" />
                                ) : (
                                    <>
                                        <Upload className="w-4 h-4" />
                                        <span className="whitespace-nowrap">Upload New</span>
                                    </>
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleImageUpload}
                                    disabled={loading}
                                />
                            </label>
                        </div>
                    </div>
                    <div className=' w-full mt-4 flex items-center justify-center'>
                        <div onClick={() => setShowPasswordModal(true)} className="p-3 max-w-[50%] bg-emerald-50 rounded-xl hover:bg-emerald-100 cursor-pointer transition-colors duration-200 border border-transparent hover:border-emerald-200">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-emerald-100 rounded-lg">
                                    <Key className="w-6 h-6 text-emerald-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-emerald-800">Change Password</h3>
                                    <p className="text-sm text-emerald-600 mt-1">Update your account credentials</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Security Section */}
                {/* <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                    <h2 className="text-2xl font-semibold text-emerald-800 mb-6">Account Security</h2>
                    <div className="space-y-5">
                        <div onClick={() => setShowPasswordModal(true)} className="p-5 bg-emerald-50 rounded-xl hover:bg-emerald-100 cursor-pointer transition-colors duration-200 border border-transparent hover:border-emerald-200">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-100 rounded-lg">
                                    <Key className="w-6 h-6 text-emerald-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-emerald-800">Change Password</h3>
                                    <p className="text-sm text-emerald-600 mt-1">Update your account credentials</p>
                                </div>
                            </div>
                        </div>

                        <div onClick={() => setShowDeleteModal(true)} className="p-5 bg-red-50 rounded-xl hover:bg-red-100 cursor-pointer transition-colors duration-200 border border-transparent hover:border-red-200">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-red-100 rounded-lg">
                                    <Trash2 className="w-6 h-6 text-red-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-red-600">Delete Account</h3>
                                    <p className="text-sm text-red-500 mt-1">Permanently remove your account</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div> */}
            </div>

            {/* Profile Form */}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleFormSubmit)}>
                    <div className={`bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-8 transition-all duration-200 ${isEditing ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-80"}`}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Personal Information */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-emerald-800 mb-4 border-b border-emerald-100 pb-2">Personal Information</h3>
                                <CustomInput
                                    control={form.control}
                                    name="firstName"
                                    label="First Name"
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.firstName}
                                />
                                <CustomInput
                                    control={form.control}
                                    name="lastName"
                                    label="Last Name"
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.lastName}
                                />
                                <CustomInput
                                    control={form.control}
                                    name="email"
                                    label="Email"
                                    type="email"
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.email}
                                />
                            </div>

                            {/* Physical Stats */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-emerald-800 mb-4 border-b border-emerald-100 pb-2">Physical Stats</h3>
                                <CustomInput
                                    control={form.control}
                                    name="age"
                                    label="Age"
                                    type="number"
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.age}
                                />
                                <CustomInput
                                    control={form.control}
                                    name="weight"
                                    label="Weight (kg)"
                                    type="number"
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.weight}
                                />
                                <CustomInput
                                    control={form.control}
                                    name="height"
                                    label="Height (cm)"
                                    type="number"
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.height}
                                />
                                <CustomSelect
                                    control={form.control}
                                    name="gender"
                                    label="Gender"
                                    options={GENDER_OPTIONS}
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.gender}
                                />
                            </div>

                            {/* Health & Preferences */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-emerald-800 mb-4 border-b border-emerald-100 pb-2">Health & Preferences</h3>
                                <CustomSelect
                                    control={form.control}
                                    name="dietaryRestrictions"
                                    label="Dietary Restrictions"
                                    options={DIETARY_RESTRICTIONS}
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.dietaryRestrictions}
                                />
                                <CustomInput
                                    control={form.control}
                                    name="healthIssues"
                                    label="Health Issues"
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.healthIssues}
                                />
                                <CustomSelect
                                    control={form.control}
                                    name="fitnessGoal"
                                    label="Fitness Goal"
                                    options={FITNESS_GOALS}
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.fitnessGoal}
                                />
                                <CustomSelect
                                    control={form.control}
                                    name="activityLevel"
                                    label="Activity Level"
                                    options={ACTIVITY_LEVEL}
                                    disabled={!isEditing}
                                    className="focus:ring-emerald-500"
                                    error={form.formState.errors.activityLevel}
                                />
                            </div>
                        </div>

                        {/* Form Actions */}
                        <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-emerald-50">
                            {isEditing ? (
                                <>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="text-gray-600 hover:bg-gray-50 border-gray-200"
                                        onClick={handleCancelClick}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={isLoading}
                                        className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300"
                                    >
                                        {isLoading ? (
                                            <Loader2 className="animate-spin h-5 w-5" />
                                        ) : 'Save Changes'}
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    type="button"
                                    onClick={handleEditClick}
                                    className="bg-emerald-600 hover:bg-emerald-700 pointer-events-auto"
                                >
                                    Edit Profile
                                </Button>
                            )}
                        </div>
                    </div>
                </form>
            </Form>

            {/* Password Change Modal */}
            {showPasswordModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 ">
                    <div className="bg-gray-50 rounded-2xl p-6 w-full max-w-md border border-green-600">
                        <h3 className="text-lg font-semibold text-emerald-800 mb-4">Change Password</h3>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            handlePasswordChange(
                                formData.get('currentPassword') as string,
                                formData.get('newPassword') as string
                            );
                        }}>
                            <div className="space-y-4">
                                <input
                                    name="currentPassword"
                                    type="password"
                                    placeholder="Current Password"
                                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    required
                                />
                                <input
                                    name="newPassword"
                                    type="password"
                                    placeholder="New Password"
                                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    required
                                />
                            </div>
                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:bg-emerald-300"
                                >
                                    {isLoading ? (
                                        <Loader2 className="animate-spin h-5 w-5" />
                                    ) : 'Change Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Account Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className=" bg-gray-50 rounded-2xl p-6 w-full max-w-md border border-green-600">
                        <h3 className="text-lg font-semibold text-red-600 mb-4">Delete Account</h3>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            handleAccountDeletion(formData.get('password') as string);
                        }}>
                            <input
                                name="password"
                                type="password"
                                placeholder="Enter your password"
                                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 mb-4"
                                required
                            />
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowDeleteModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-red-300"
                                >
                                    {isLoading ? (
                                        <Loader2 className="animate-spin h-5 w-5" />
                                    ) : 'Delete Account'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SettingsPage;