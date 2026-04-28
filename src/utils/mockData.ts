import type { DietRecord, FoodItem, UserProfile } from '../types';
import { generateId, formatDate, getDaysInRange } from './helpers';

export const mockFoodDatabase: Omit<FoodItem, 'id' | 'amount'>[] = [
  { name: '白米饭', calories: 130, protein: 2.7, carbs: 28.7, fat: 0.3, fiber: 0.4, servingSize: '100g' },
  { name: '全麦面包', calories: 247, protein: 13, carbs: 41, fat: 3.4, fiber: 7, servingSize: '100g' },
  { name: '鸡胸肉', calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, servingSize: '100g' },
  { name: '牛肉', calories: 250, protein: 26, carbs: 0, fat: 15, fiber: 0, servingSize: '100g' },
  { name: '三文鱼', calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, servingSize: '100g' },
  { name: '鸡蛋', calories: 143, protein: 13, carbs: 1.1, fat: 9.5, fiber: 0, servingSize: '100g' },
  { name: '牛奶', calories: 42, protein: 3.4, carbs: 5, fat: 1, fiber: 0, servingSize: '100ml' },
  { name: '苹果', calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, servingSize: '100g' },
  { name: '香蕉', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, servingSize: '100g' },
  { name: '西兰花', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6, servingSize: '100g' },
  { name: '胡萝卜', calories: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8, servingSize: '100g' },
  { name: '番茄', calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, servingSize: '100g' },
  { name: '生菜', calories: 15, protein: 1.4, carbs: 2.9, fat: 0.2, fiber: 1.3, servingSize: '100g' },
  { name: '橄榄油', calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, servingSize: '10g' },
  { name: '燕麦', calories: 389, protein: 17, carbs: 66, fat: 7, fiber: 11, servingSize: '100g' },
  { name: '酸奶', calories: 59, protein: 10, carbs: 3.6, fat: 0.7, fiber: 0, servingSize: '100g' },
  { name: '坚果', calories: 607, protein: 20, carbs: 21, fat: 54, fiber: 11, servingSize: '30g' },
];

export const mockUserProfile: UserProfile = {
  name: '张三',
  age: 28,
  gender: 'male',
  height: 175,
  weight: 70,
  activityLevel: 'moderate',
  goal: 'maintain',
  targetCalories: 2600
};

const generateMockFoodItem = (baseFood: Omit<FoodItem, 'id' | 'amount'>, amount: number): FoodItem => ({
  id: generateId(),
  ...baseFood,
  amount
});

const mealTemplates = [
  {
    type: 'breakfast' as const,
    foods: [
      { base: mockFoodDatabase[1], amount: 1.5 },
      { base: mockFoodDatabase[5], amount: 2 },
      { base: mockFoodDatabase[6], amount: 2 }
    ]
  },
  {
    type: 'lunch' as const,
    foods: [
      { base: mockFoodDatabase[0], amount: 1.5 },
      { base: mockFoodDatabase[2], amount: 1.2 },
      { base: mockFoodDatabase[9], amount: 1 },
      { base: mockFoodDatabase[13], amount: 0.5 }
    ]
  },
  {
    type: 'dinner' as const,
    foods: [
      { base: mockFoodDatabase[0], amount: 1 },
      { base: mockFoodDatabase[3], amount: 1 },
      { base: mockFoodDatabase[10], amount: 1 },
      { base: mockFoodDatabase[12], amount: 0.5 }
    ]
  },
  {
    type: 'snack' as const,
    foods: [
      { base: mockFoodDatabase[7], amount: 1.5 },
      { base: mockFoodDatabase[16], amount: 0.5 }
    ]
  }
];

export const generateMockRecords = (days: number = 14): DietRecord[] => {
  const records: DietRecord[] = [];
  const today = new Date();
  const dates = getDaysInRange(
    formatDate(new Date(today.setDate(today.getDate() - days + 1))),
    formatDate(new Date())
  );

  dates.forEach((date) => {
    mealTemplates.forEach((meal) => {
      const hasMeal = Math.random() > 0.15;
      if (!hasMeal) return;

      const foods = meal.foods.map((f) => {
        const adjustedAmount = f.amount * (0.8 + Math.random() * 0.4);
        return generateMockFoodItem(f.base, adjustedAmount);
      });

      const now = new Date().toISOString();
      records.push({
        id: generateId(),
        date,
        mealType: meal.type,
        foods,
        notes: Math.random() > 0.7 ? '今天的餐食感觉不错' : undefined,
        createdAt: now,
        updatedAt: now
      });
    });
  });

  return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};
