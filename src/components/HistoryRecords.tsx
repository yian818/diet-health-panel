import { useState } from 'react';
import type { DietRecord, MealType } from '../types';
import {
  formatDate,
  formatDateDisplay,
  getMealTypeName,
  getMealTypeIcon,
  calculateRecordNutrition
} from '../utils/helpers';
import LoadingSpinner from './LoadingSpinner';
import './HistoryRecords.css';

interface HistoryRecordsProps {
  records: DietRecord[];
  loadingState: 'idle' | 'loading' | 'success' | 'error';
  onEditRecord: (record: DietRecord) => void;
  onDeleteRecord: (recordId: string) => void;
}

const mealTypes: { type: MealType; label: string }[] = [
  { type: 'breakfast', label: '早餐' },
  { type: 'lunch', label: '午餐' },
  { type: 'dinner', label: '晚餐' },
  { type: 'snack', label: '加餐' }
];

const HistoryRecords: React.FC<HistoryRecordsProps> = ({
  records,
  loadingState,
  onEditRecord,
  onDeleteRecord
}) => {
  const [startDate, setStartDate] = useState<string>(() => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return formatDate(date);
  });
  const [endDate, setEndDate] = useState<string>(formatDate(new Date()));
  const [selectedMealType, setSelectedMealType] = useState<MealType | 'all'>('all');
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);

  const filteredRecords = records.filter((record) => {
    const dateMatch = record.date >= startDate && record.date <= endDate;
    const mealMatch = selectedMealType === 'all' || record.mealType === selectedMealType;
    return dateMatch && mealMatch;
  });

  const groupedRecords = filteredRecords.reduce((acc, record) => {
    if (!acc[record.date]) {
      acc[record.date] = [];
    }
    acc[record.date].push(record);
    return acc;
  }, {} as Record<string, DietRecord[]>);

  const sortedDates = Object.keys(groupedRecords).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  const toggleExpand = (recordId: string) => {
    setExpandedRecord(expandedRecord === recordId ? null : recordId);
  };

  return (
    <div className="history-records-card">
      <div className="history-header">
        <h3 className="history-title">历史记录</h3>
      </div>

      <div className="filter-section">
        <div className="filter-group">
          <label className="filter-label">开始日期</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label className="filter-label">结束日期</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label className="filter-label">餐次类型</label>
          <select
            value={selectedMealType}
            onChange={(e) => setSelectedMealType(e.target.value as MealType | 'all')}
            className="filter-input"
          >
            <option value="all">全部</option>
            {mealTypes.map((meal) => (
              <option key={meal.type} value={meal.type}>
                {meal.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <LoadingSpinner loadingState={loadingState}>
        {sortedDates.length === 0 ? (
          <div className="empty-history">
            <div className="empty-icon">📝</div>
            <p className="empty-text">暂无符合条件的记录</p>
          </div>
        ) : (
          <div className="records-list">
            {sortedDates.map((date) => (
              <div key={date} className="date-group">
                <div className="date-header">
                  <span className="date-display">{formatDateDisplay(date)}</span>
                  <span className="records-count">
                    {groupedRecords[date].length} 条记录
                  </span>
                </div>

                <div className="day-records">
                  {groupedRecords[date].map((record) => {
                    const nutrition = calculateRecordNutrition(record);
                    const isExpanded = expandedRecord === record.id;

                    return (
                      <div
                        key={record.id}
                        className={`record-item ${isExpanded ? 'expanded' : ''}`}
                      >
                        <div className="record-header" onClick={() => toggleExpand(record.id)}>
                          <div className="record-meal-info">
                            <span className="meal-icon">{getMealTypeIcon(record.mealType)}</span>
                            <span className="meal-type">{getMealTypeName(record.mealType)}</span>
                          </div>

                          <div className="record-nutrition">
                            <span className="nutrition-item">
                              <span className="nutrition-value">{nutrition.calories}</span>
                              <span className="nutrition-label">千卡</span>
                            </span>
                            <span className="divider">|</span>
                            <span className="nutrition-item">
                              <span className="nutrition-value">{nutrition.protein}</span>
                              <span className="nutrition-label">g 蛋白质</span>
                            </span>
                          </div>

                          <div className="record-actions">
                            <button
                              type="button"
                              className="expand-button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleExpand(record.id);
                              }}
                            >
                              {isExpanded ? '▲' : '▼'}
                            </button>
                            <button
                              type="button"
                              className="action-button edit"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditRecord(record);
                              }}
                            >
                              ✏️
                            </button>
                            <button
                              type="button"
                              className="action-button delete"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('确定要删除这条记录吗？')) {
                                  onDeleteRecord(record.id);
                                }
                              }}
                            >
                              🗑️
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="record-details">
                            <div className="foods-list">
                              <h4 className="details-title">食物列表</h4>
                              {record.foods.map((food) => (
                                <div key={food.id} className="food-detail-item">
                                  <span className="food-name">{food.name}</span>
                                  <span className="food-amount">
                                    {food.amount} × {food.servingSize}
                                  </span>
                                  <span className="food-calories">
                                    {Math.round(food.calories * food.amount)} 千卡
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="nutrition-breakdown">
                              <h4 className="details-title">营养明细</h4>
                              <div className="nutrition-grid">
                                <div className="nutrition-detail-item">
                                  <span className="nutrition-detail-label">热量</span>
                                  <span className="nutrition-detail-value">{nutrition.calories} 千卡</span>
                                </div>
                                <div className="nutrition-detail-item">
                                  <span className="nutrition-detail-label">蛋白质</span>
                                  <span className="nutrition-detail-value">{nutrition.protein}g</span>
                                </div>
                                <div className="nutrition-detail-item">
                                  <span className="nutrition-detail-label">碳水化合物</span>
                                  <span className="nutrition-detail-value">{nutrition.carbs}g</span>
                                </div>
                                <div className="nutrition-detail-item">
                                  <span className="nutrition-detail-label">脂肪</span>
                                  <span className="nutrition-detail-value">{nutrition.fat}g</span>
                                </div>
                                <div className="nutrition-detail-item">
                                  <span className="nutrition-detail-label">膳食纤维</span>
                                  <span className="nutrition-detail-value">{nutrition.fiber}g</span>
                                </div>
                              </div>
                            </div>

                            {record.notes && (
                              <div className="record-notes">
                                <h4 className="details-title">备注</h4>
                                <p className="notes-text">{record.notes}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </LoadingSpinner>
    </div>
  );
};

export default HistoryRecords;
