export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  servingSize: string;
  amount: number;
}

export interface DietRecord {
  id: string;
  date: string;
  mealType: MealType;
  foods: FoodItem[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyNutrition {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber: number;
  mealBreakdown: Record<MealType, {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>;
}

export interface UserProfile {
  name: string;
  age: number;
  gender: 'male' | 'female';
  height: number;
  weight: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
  goal: 'lose' | 'maintain' | 'gain';
  targetCalories?: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  color?: string;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface LoadingStateProps {
  loadingState: LoadingState;
  errorMessage?: string;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

export interface AsyncState<T, E = Error> {
  data: T | null;
  loadingState: LoadingState;
  error: E | null;
}
