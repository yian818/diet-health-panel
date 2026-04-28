import { useState, useEffect } from 'react';
import type { DietRecord, UserProfile, LoadingState } from './types';
import { formatDate, calculateDailyNutrition, calculateTargetCalories } from './utils/helpers';
import { mockUserProfile, generateMockRecords } from './utils/mockData';
import Header from './components/Header';
import DietRecordForm from './components/DietRecordForm';
import NutritionChart from './components/NutritionChart';
import CalorieCalculator from './components/CalorieCalculator';
import HistoryRecords from './components/HistoryRecords';
import LoadingSpinner from './components/LoadingSpinner';
import './App.css';

function App() {
  const [records, setRecords] = useState<DietRecord[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(mockUserProfile);
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [editRecord, setEditRecord] = useState<DietRecord | undefined>(undefined);
  const [loadingState, setLoadingState] = useState<LoadingState>('loading');

  const targetCalories = userProfile.targetCalories || calculateTargetCalories(userProfile);
  const dailyNutrition = calculateDailyNutrition(records, selectedDate);

  useEffect(() => {
    const loadData = async () => {
      setLoadingState('loading');
      try {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const mockData = generateMockRecords(14);
        setRecords(mockData);
        setLoadingState('success');
      } catch (error) {
        console.error('Failed to load data:', error);
        setLoadingState('error');
      }
    };

    loadData();
  }, []);

  const handleAddRecord = (newRecord: DietRecord) => {
    setRecords((prev) => {
      const existingIndex = prev.findIndex((r) => r.id === newRecord.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newRecord;
        return updated;
      }
      return [newRecord, ...prev];
    });
  };

  const handleEditRecord = (record: DietRecord) => {
    setEditRecord(record);
    setShowAddForm(true);
  };

  const handleDeleteRecord = (recordId: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
  };

  const handleCloseForm = () => {
    setShowAddForm(false);
    setEditRecord(undefined);
  };

  const goToPreviousDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() - 1);
    setSelectedDate(formatDate(date));
  };

  const goToNextDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + 1);
    setSelectedDate(formatDate(date));
  };

  const goToToday = () => {
    setSelectedDate(formatDate(new Date()));
  };

  const formatSelectedDate = () => {
    const date = new Date(selectedDate);
    const today = formatDate(new Date());
    
    if (selectedDate === today) {
      return '今天';
    }
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (selectedDate === formatDate(yesterday)) {
      return '昨天';
    }
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (selectedDate === formatDate(tomorrow)) {
      return '明天';
    }
    
    return date.toLocaleDateString('zh-CN', {
      month: 'long',
      day: 'numeric',
      weekday: 'short'
    });
  };

  return (
    <div className="app">
      <Header userProfile={userProfile} targetCalories={targetCalories} />

      <main className="main-content">
        <LoadingSpinner loadingState={loadingState}>
          <div className="date-navigation">
            <button className="nav-button" onClick={goToPreviousDay}>
              ◀
            </button>
            <button className="today-button" onClick={goToToday}>
              {formatSelectedDate()}
            </button>
            <button className="nav-button" onClick={goToNextDay}>
              ▶
            </button>
          </div>

          <div className="action-bar">
            <button className="add-record-button" onClick={() => setShowAddForm(true)}>
              + 添加饮食记录
            </button>
          </div>

          <div className="dashboard-grid">
            <div className="left-panel">
              <NutritionChart
                records={records}
                selectedDate={selectedDate}
                loadingState={loadingState}
              />
            </div>

            <div className="right-panel">
              <CalorieCalculator
                userProfile={userProfile}
                dailyNutrition={dailyNutrition}
                loadingState={loadingState}
              />
            </div>
          </div>

          <div className="history-section">
            <HistoryRecords
              records={records}
              loadingState={loadingState}
              onEditRecord={handleEditRecord}
              onDeleteRecord={handleDeleteRecord}
            />
          </div>
        </LoadingSpinner>
      </main>

      {showAddForm && (
        <DietRecordForm
          onAddRecord={handleAddRecord}
          onClose={handleCloseForm}
          editRecord={editRecord}
        />
      )}
    </div>
  );
}

export default App;
