import { useState } from 'react';
import type { DietRecord, FoodItem, MealType } from '../types';
import { generateId, formatDate, getMealTypeName, getMealTypeIcon } from '../utils/helpers';
import { mockFoodDatabase } from '../utils/mockData';
import './DietRecordForm.css';

interface DietRecordFormProps {
  onAddRecord: (record: DietRecord) => void;
  onClose: () => void;
  editRecord?: DietRecord;
}

const mealTypes: { type: MealType; label: string; icon: string }[] = [
  { type: 'breakfast', label: '早餐', icon: '🌅' },
  { type: 'lunch', label: '午餐', icon: '☀️' },
  { type: 'dinner', label: '晚餐', icon: '🌙' },
  { type: 'snack', label: '加餐', icon: '🍎' }
];

const DietRecordForm: React.FC<DietRecordFormProps> = ({ onAddRecord, onClose, editRecord }) => {
  const [selectedMealType, setSelectedMealType] = useState<MealType>(editRecord?.mealType || 'breakfast');
  const [selectedDate, setSelectedDate] = useState<string>(editRecord?.date || formatDate(new Date()));
  const [selectedFoods, setSelectedFoods] = useState<FoodItem[]>(editRecord?.foods || []);
  const [notes, setNotes] = useState<string>(editRecord?.notes || '');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showFoodSelector, setShowFoodSelector] = useState<boolean>(false);

  const filteredFoods = mockFoodDatabase.filter((food) =>
    food.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addFood = (baseFood: Omit<FoodItem, 'id' | 'amount'>) => {
    const newFood: FoodItem = {
      id: generateId(),
      ...baseFood,
      amount: 1
    };
    setSelectedFoods([...selectedFoods, newFood]);
    setShowFoodSelector(false);
    setSearchTerm('');
  };

  const removeFood = (foodId: string) => {
    setSelectedFoods(selectedFoods.filter((f) => f.id !== foodId));
  };

  const updateFoodAmount = (foodId: string, amount: number) => {
    setSelectedFoods(
      selectedFoods.map((f) => (f.id === foodId ? { ...f, amount: Math.max(0.1, amount) } : f))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFoods.length === 0) return;

    const now = new Date().toISOString();
    const record: DietRecord = {
      id: editRecord?.id || generateId(),
      date: selectedDate,
      mealType: selectedMealType,
      foods: selectedFoods,
      notes: notes || undefined,
      createdAt: editRecord?.createdAt || now,
      updatedAt: now
    };

    onAddRecord(record);
    onClose();
  };

  const calculateTotalNutrition = () => {
    return selectedFoods.reduce(
      (total, food) => ({
        calories: total.calories + food.calories * food.amount,
        protein: total.protein + food.protein * food.amount,
        carbs: total.carbs + food.carbs * food.amount,
        fat: total.fat + food.fat * food.amount
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const totalNutrition = calculateTotalNutrition();

  return (
    <div className="form-overlay" onClick={onClose}>
      <div className="form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="form-header">
          <h2 className="form-title">
            {editRecord ? '编辑饮食记录' : '添加饮食记录'}
          </h2>
          <button type="button" className="close-button" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-content">
          <div className="form-section">
            <label className="form-label">日期</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-section">
            <label className="form-label">餐次类型</label>
            <div className="meal-type-grid">
              {mealTypes.map((meal) => (
                <button
                  key={meal.type}
                  type="button"
                  className={`meal-type-button ${selectedMealType === meal.type ? 'selected' : ''}`}
                  onClick={() => setSelectedMealType(meal.type)}
                >
                  <span className="meal-icon">{meal.icon}</span>
                  <span className="meal-label">{meal.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-section">
            <label className="form-label">食物列表</label>
            
            <div className="food-list">
              {selectedFoods.map((food) => (
                <div key={food.id} className="food-item">
                  <div className="food-info">
                    <span className="food-name">{food.name}</span>
                    <span className="food-calories">
                      {Math.round(food.calories * food.amount)} 千卡
                    </span>
                  </div>
                  <div className="food-controls">
                    <div className="amount-control">
                      <button
                        type="button"
                        className="amount-button"
                        onClick={() => updateFoodAmount(food.id, food.amount - 0.5)}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={food.amount}
                        onChange={(e) => updateFoodAmount(food.id, parseFloat(e.target.value) || 0.1)}
                        step="0.5"
                        min="0.1"
                        className="amount-input"
                      />
                      <button
                        type="button"
                        className="amount-button"
                        onClick={() => updateFoodAmount(food.id, food.amount + 0.5)}
                      >
                        +
                      </button>
                      <span className="serving-size">{food.servingSize}</span>
                    </div>
                    <button
                      type="button"
                      className="remove-button"
                      onClick={() => removeFood(food.id)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {showFoodSelector ? (
              <div className="food-selector">
                <input
                  type="text"
                  placeholder="搜索食物..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-input"
                  autoFocus
                />
                <div className="food-options">
                  {filteredFoods.map((food, index) => (
                    <button
                      key={index}
                      type="button"
                      className="food-option"
                      onClick={() => addFood(food)}
                    >
                      <span className="food-option-name">{food.name}</span>
                      <span className="food-option-calories">{food.calories} 千卡</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="cancel-select-button"
                  onClick={() => {
                    setShowFoodSelector(false);
                    setSearchTerm('');
                  }}
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="add-food-button"
                onClick={() => setShowFoodSelector(true)}
              >
                + 添加食物
              </button>
            )}
          </div>

          {selectedFoods.length > 0 && (
            <div className="nutrition-summary">
              <h3 className="summary-title">营养小计</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">热量</span>
                  <span className="summary-value">{Math.round(totalNutrition.calories)} 千卡</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">蛋白质</span>
                  <span className="summary-value">{Math.round(totalNutrition.protein)}g</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">碳水</span>
                  <span className="summary-value">{Math.round(totalNutrition.carbs)}g</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">脂肪</span>
                  <span className="summary-value">{Math.round(totalNutrition.fat)}g</span>
                </div>
              </div>
            </div>
          )}

          <div className="form-section">
            <label className="form-label">备注（可选）</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="添加备注..."
              className="form-textarea"
              rows={3}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              取消
            </button>
            <button
              type="submit"
              className="submit-button"
              disabled={selectedFoods.length === 0}
            >
              {editRecord ? '保存修改' : '添加记录'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DietRecordForm;
