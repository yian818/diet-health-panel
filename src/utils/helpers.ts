import type { DietRecord, DailyNutrition, FoodItem, UserProfile, MealType } from '../types';

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
};

export const formatDateDisplay = (date: string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });
};

export const getMealTypeName = (type: MealType): string => {
  const names: Record<MealType, string> = {
    breakfast: '早餐',
    lunch: '午餐',
    dinner: '晚餐',
    snack: '加餐'
  };
  return names[type];
};

export const getMealTypeIcon = (type: MealType): string => {
  const icons: Record<MealType, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
    snack: '🍎'
  };
  return icons[type];
};

export const calculateFoodNutrition = (food: FoodItem): {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
} => {
  const multiplier = food.amount;
  return {
    calories: Math.round(food.calories * multiplier),
    protein: Math.round(food.protein * multiplier),
    carbs: Math.round(food.carbs * multiplier),
    fat: Math.round(food.fat * multiplier),
    fiber: Math.round(food.fiber * multiplier)
  };
};

export const calculateRecordNutrition = (record: DietRecord): {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
} => {
  return record.foods.reduce(
    (total, food) => {
      const nutrition = calculateFoodNutrition(food);
      return {
        calories: total.calories + nutrition.calories,
        protein: total.protein + nutrition.protein,
        carbs: total.carbs + nutrition.carbs,
        fat: total.fat + nutrition.fat,
        fiber: total.fiber + nutrition.fiber
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );
};

export const calculateDailyNutrition = (
  records: DietRecord[],
  date: string
): DailyNutrition => {
  const dayRecords = records.filter((r) => r.date === date);
  const mealTypes: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

  const mealBreakdown = mealTypes.reduce((acc, mealType) => {
    const mealRecords = dayRecords.filter((r) => r.mealType === mealType);
    const nutrition = mealRecords.reduce(
      (total, record) => {
        const recordNutrition = calculateRecordNutrition(record);
        return {
          calories: total.calories + recordNutrition.calories,
          protein: total.protein + recordNutrition.protein,
          carbs: total.carbs + recordNutrition.carbs,
          fat: total.fat + recordNutrition.fat
        };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    acc[mealType] = nutrition;
    return acc;
  }, {} as DailyNutrition['mealBreakdown']);

  const total = dayRecords.reduce(
    (acc, record) => {
      const nutrition = calculateRecordNutrition(record);
      return {
        calories: acc.calories + nutrition.calories,
        protein: acc.protein + nutrition.protein,
        carbs: acc.carbs + nutrition.carbs,
        fat: acc.fat + nutrition.fat,
        fiber: acc.fiber + nutrition.fiber
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );

  return {
    date,
    totalCalories: total.calories,
    totalProtein: total.protein,
    totalCarbs: total.carbs,
    totalFat: total.fat,
    totalFiber: total.fiber,
    mealBreakdown
  };
};

export const calculateBMR = (profile: UserProfile): number => {
  if (profile.gender === 'male') {
    return 88.362 + 13.397 * profile.weight + 4.799 * profile.height - 5.677 * profile.age;
  } else {
    return 447.593 + 9.247 * profile.weight + 3.098 * profile.height - 4.33 * profile.age;
  }
};

export const calculateTDEE = (profile: UserProfile): number => {
  const bmr = calculateBMR(profile);
  const activityMultipliers: Record<UserProfile['activityLevel'], number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    veryActive: 1.9
  };
  return Math.round(bmr * activityMultipliers[profile.activityLevel]);
};

export const calculateTargetCalories = (profile: UserProfile): number => {
  const tdee = calculateTDEE(profile);
  const goalAdjustments: Record<UserProfile['goal'], number> = {
    lose: -500,
    maintain: 0,
    gain: 300
  };
  return Math.round(tdee + goalAdjustments[profile.goal]);
};

export const getActivityLevelName = (level: UserProfile['activityLevel']): string => {
  const names: Record<UserProfile['activityLevel'], string> = {
    sedentary: '久坐不动',
    light: '轻度活动',
    moderate: '中度活动',
    active: '高度活动',
    veryActive: '极高活动'
  };
  return names[level];
};

export const getGoalName = (goal: UserProfile['goal']): string => {
  const names: Record<UserProfile['goal'], string> = {
    lose: '减重',
    maintain: '保持',
    gain: '增重'
  };
  return names[goal];
};

export const getDaysInRange = (startDate: string, endDate: string): string[] => {
  const days: string[] = [];
  const current = new Date(startDate);
  const end = new Date(endDate);

  while (current <= end) {
    days.push(formatDate(current));
    current.setDate(current.getDate() + 1);
  }

  return days;
};

export const getWeekDates = (date: string): string[] => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  
  return getDaysInRange(formatDate(monday), formatDate(new Date(monday.setDate(monday.getDate() + 6))));
};

export const getMonthDates = (date: string): string[] => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  return getDaysInRange(formatDate(firstDay), formatDate(lastDay));
};
