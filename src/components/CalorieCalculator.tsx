import { useState } from 'react';
import type { UserProfile, DailyNutrition } from '../types';
import {
  calculateBMR,
  calculateTDEE,
  calculateTargetCalories,
  getActivityLevelName,
  getGoalName
} from '../utils/helpers';
import LoadingSpinner from './LoadingSpinner';
import './CalorieCalculator.css';

interface CalorieCalculatorProps {
  userProfile: UserProfile;
  dailyNutrition: DailyNutrition;
  loadingState: 'idle' | 'loading' | 'success' | 'error';
}

const CalorieCalculator: React.FC<CalorieCalculatorProps> = ({
  userProfile,
  dailyNutrition,
  loadingState
}) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editProfile, setEditProfile] = useState<UserProfile>({ ...userProfile });

  const bmr = calculateBMR(userProfile);
  const tdee = calculateTDEE(userProfile);
  const targetCalories = userProfile.targetCalories || calculateTargetCalories(userProfile);

  const todayCalories = dailyNutrition.totalCalories;
  const remainingCalories = targetCalories - todayCalories;
  const caloriePercentage = Math.min((todayCalories / targetCalories) * 100, 100);

  const proteinPercentage = Math.min((dailyNutrition.totalProtein / 150) * 100, 100);
  const carbsPercentage = Math.min((dailyNutrition.totalCarbs / 250) * 100, 100);
  const fatPercentage = Math.min((dailyNutrition.totalFat / 65) * 100, 100);

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'var(--success-color)';
    if (percentage >= 80) return 'var(--warning-color)';
    return 'var(--primary-color)';
  };

  const getRemainingStatus = () => {
    if (remainingCalories > 500) {
      return { text: '还有充足空间', color: 'var(--success-color)', icon: '😊' };
    } else if (remainingCalories > 0) {
      return { text: '接近目标', color: 'var(--warning-color)', icon: '⚠️' };
    } else {
      return { text: '已超出目标', color: 'var(--danger-color)', icon: '🚨' };
    }
  };

  const remainingStatus = getRemainingStatus();

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowProfileModal(false);
  };

  return (
    <div className="calorie-calculator-card">
      <div className="calculator-header">
        <h3 className="calculator-title">热量计算</h3>
        <button
          className="edit-profile-button"
          onClick={() => setShowProfileModal(true)}
        >
          ⚙️ 设置
        </button>
      </div>

      <LoadingSpinner loadingState={loadingState}>
        <div className="calculator-content">
          <div className="calorie-summary">
            <div className="current-calories">
              <span className="calorie-value">{todayCalories}</span>
              <span className="calorie-unit">千卡</span>
            </div>
            <div className="calorie-divider">/</div>
            <div className="target-calories">
              <span className="target-value">{targetCalories}</span>
              <span className="target-unit">千卡</span>
            </div>
          </div>

          <div className="progress-section">
            <div className="progress-header">
              <span className="progress-label">今日进度</span>
              <span className="progress-percentage">{Math.round(caloriePercentage)}%</span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${caloriePercentage}%`,
                  backgroundColor: getProgressColor(caloriePercentage)
                }}
              />
            </div>
          </div>

          <div className="remaining-section">
            <div className="remaining-icon">{remainingStatus.icon}</div>
            <div className="remaining-info">
              <span className="remaining-value">
                {remainingCalories > 0
                  ? `还可摄入 ${remainingCalories} 千卡`
                  : `已超出 ${Math.abs(remainingCalories)} 千卡`}
              </span>
              <span className="remaining-status" style={{ color: remainingStatus.color }}>
                {remainingStatus.text}
              </span>
            </div>
          </div>

          <div className="macros-progress">
            <h4 className="macros-title">宏量营养素</h4>
            <div className="macros-grid">
              <div className="macro-item">
                <div className="macro-header">
                  <span className="macro-name">蛋白质</span>
                  <span className="macro-value">{dailyNutrition.totalProtein}g / 150g</span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill protein"
                    style={{ width: `${proteinPercentage}%` }}
                  />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-header">
                  <span className="macro-name">碳水化合物</span>
                  <span className="macro-value">{dailyNutrition.totalCarbs}g / 250g</span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill carbs"
                    style={{ width: `${carbsPercentage}%` }}
                  />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-header">
                  <span className="macro-name">脂肪</span>
                  <span className="macro-value">{dailyNutrition.totalFat}g / 65g</span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill fat"
                    style={{ width: `${fatPercentage}%` }}
                  />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-header">
                  <span className="macro-name">膳食纤维</span>
                  <span className="macro-value">{dailyNutrition.totalFiber}g</span>
                </div>
                <div className="macro-bar">
                  <div
                    className="macro-fill fiber"
                    style={{ width: `${Math.min((dailyNutrition.totalFiber / 25) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="profile-summary">
            <h4 className="profile-title">个人数据</h4>
            <div className="profile-grid">
              <div className="profile-item">
                <span className="profile-label">基础代谢 (BMR)</span>
                <span className="profile-value">{Math.round(bmr)} 千卡</span>
              </div>
              <div className="profile-item">
                <span className="profile-label">总消耗 (TDEE)</span>
                <span className="profile-value">{Math.round(tdee)} 千卡</span>
              </div>
              <div className="profile-item">
                <span className="profile-label">活动水平</span>
                <span className="profile-value">{getActivityLevelName(userProfile.activityLevel)}</span>
              </div>
              <div className="profile-item">
                <span className="profile-label">目标</span>
                <span className="profile-value">{getGoalName(userProfile.goal)}</span>
              </div>
            </div>
          </div>
        </div>
      </LoadingSpinner>

      {showProfileModal && (
        <div className="profile-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">个人设置</h3>
              <button
                type="button"
                className="close-button"
                onClick={() => setShowProfileModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleProfileSubmit} className="modal-content">
              <div className="form-section">
                <label className="form-label">姓名</label>
                <input
                  type="text"
                  value={editProfile.name}
                  onChange={(e) => setEditProfile({ ...editProfile, name: e.target.value })}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-section">
                  <label className="form-label">年龄</label>
                  <input
                    type="number"
                    value={editProfile.age}
                    onChange={(e) => setEditProfile({ ...editProfile, age: parseInt(e.target.value) || 0 })}
                    className="form-input"
                    min="1"
                    max="120"
                    required
                  />
                </div>

                <div className="form-section">
                  <label className="form-label">性别</label>
                  <select
                    value={editProfile.gender}
                    onChange={(e) => setEditProfile({ ...editProfile, gender: e.target.value as 'male' | 'female' })}
                    className="form-input"
                    required
                  >
                    <option value="male">男</option>
                    <option value="female">女</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-section">
                  <label className="form-label">身高 (cm)</label>
                  <input
                    type="number"
                    value={editProfile.height}
                    onChange={(e) => setEditProfile({ ...editProfile, height: parseInt(e.target.value) || 0 })}
                    className="form-input"
                    min="100"
                    max="250"
                    required
                  />
                </div>

                <div className="form-section">
                  <label className="form-label">体重 (kg)</label>
                  <input
                    type="number"
                    value={editProfile.weight}
                    onChange={(e) => setEditProfile({ ...editProfile, weight: parseInt(e.target.value) || 0 })}
                    className="form-input"
                    min="30"
                    max="300"
                    required
                  />
                </div>
              </div>

              <div className="form-section">
                <label className="form-label">活动水平</label>
                <select
                  value={editProfile.activityLevel}
                  onChange={(e) => setEditProfile({ ...editProfile, activityLevel: e.target.value as UserProfile['activityLevel'] })}
                  className="form-input"
                  required
                >
                  <option value="sedentary">久坐不动</option>
                  <option value="light">轻度活动 (每周1-3天运动)</option>
                  <option value="moderate">中度活动 (每周3-5天运动)</option>
                  <option value="active">高度活动 (每周6-7天运动)</option>
                  <option value="veryActive">极高活动 (高强度运动)</option>
                </select>
              </div>

              <div className="form-section">
                <label className="form-label">目标</label>
                <select
                  value={editProfile.goal}
                  onChange={(e) => setEditProfile({ ...editProfile, goal: e.target.value as UserProfile['goal'] })}
                  className="form-input"
                  required
                >
                  <option value="lose">减重</option>
                  <option value="maintain">保持体重</option>
                  <option value="gain">增重</option>
                </select>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowProfileModal(false)}
                >
                  取消
                </button>
                <button type="submit" className="submit-button">
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalorieCalculator;
