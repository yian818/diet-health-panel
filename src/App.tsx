import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { DietRecord, UserProfile, LoadingState } from './types';
import { formatDate, calculateDailyNutrition, calculateTargetCalories } from './utils/helpers';
import { mockUserProfile, generateMockRecords } from './utils/mockData';
import { useDebounceCallback, useThrottle } from './hooks/useDebounce';
import { useToast } from './contexts/ToastContext';
import Header from './components/Header';
import DietRecordForm from './components/DietRecordForm';
import NutritionChart from './components/NutritionChart';
import CalorieCalculator from './components/CalorieCalculator';
import HistoryRecords from './components/HistoryRecords';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
  const [records, setRecords] = useState<DietRecord[]>([]);
  const [userProfile] = useState<UserProfile>(mockUserProfile);
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [editRecord, setEditRecord] = useState<DietRecord | undefined>(undefined);
  const [loadingState, setLoadingState] = useState<LoadingState>('loading');
  const [retryCount, setRetryCount] = useState<number>(0);
  
  const isNavigatingRef = useRef(false);
  const { success, error, info } = useToast();

  const targetCalories = useMemo(() => {
    return userProfile.targetCalories || calculateTargetCalories(userProfile);
  }, [userProfile]);

  const dailyNutrition = useMemo(() => {
    return calculateDailyNutrition(records, selectedDate);
  }, [records, selectedDate]);

  const loadData = useCallback(async (showLoading: boolean = true) => {
    if (showLoading) {
      setLoadingState('loading');
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const mockData = generateMockRecords(14);
      setRecords(mockData);
      setLoadingState('success');
      setRetryCount(0);

      if (retryCount > 0) {
        success('数据加载成功！');
      }
    } catch (err) {
      console.error('Failed to load data:', err);
      setLoadingState('error');

      if (retryCount < 3) {
        info(`正在重试... (${retryCount + 1}/3)`);
        setRetryCount((prev) => prev + 1);
        setTimeout(() => loadData(showLoading), 2000);
      } else {
        error('数据加载失败，请检查网络连接后重试');
      }
    }
  }, [retryCount, success, error, info]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddRecord = useCallback((newRecord: DietRecord) => {
    setRecords((prev) => {
      const existingIndex = prev.findIndex((r) => r.id === newRecord.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newRecord;
        success('记录更新成功！');
        return updated;
      }
      success('记录添加成功！');
      return [newRecord, ...prev];
    });
  }, [success]);

  const handleEditRecord = useCallback((record: DietRecord) => {
    setEditRecord(record);
    setShowAddForm(true);
  }, []);

  const handleDeleteRecord = useCallback((recordId: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
    info('记录已删除');
  }, [info]);

  const handleCloseForm = useCallback(() => {
    setShowAddForm(false);
    setEditRecord(undefined);
  }, []);

  const goToPreviousDay = useCallback(() => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;

    const date = new Date(selectedDate);
    date.setDate(date.getDate() - 1);
    setSelectedDate(formatDate(date));

    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 300);
  }, [selectedDate]);

  const goToNextDay = useCallback(() => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;

    const date = new Date(selectedDate);
    date.setDate(date.getDate() + 1);
    setSelectedDate(formatDate(date));

    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 300);
  }, [selectedDate]);

  const { throttled: throttledGoToToday } = useThrottle(() => {
    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;
    setSelectedDate(formatDate(new Date()));
    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 300);
  }, 500);

  const goToToday = useCallback(() => {
    throttledGoToToday();
  }, [throttledGoToToday]);

  const { debounced: debouncedDateChange } = useDebounceCallback((newDate: string) => {
    setSelectedDate(newDate);
  }, 300);

  const handleRetry = useCallback(() => {
    setRetryCount(0);
    loadData(true);
  }, [loadData]);

  const formatSelectedDate = useCallback(() => {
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
  }, [selectedDate]);

  return (
    <div className="app">
      <Header userProfile={userProfile} targetCalories={targetCalories} />

      <main className="main-content">
        <ErrorBoundary fallback={<div className="error-fallback">页面加载出错，请刷新重试</div>}>
          <LoadingSpinner loadingState={loadingState} onRetry={handleRetry}>
            <div className="date-navigation">
              <button
                className="nav-button"
                onClick={goToPreviousDay}
                disabled={isNavigatingRef.current}
              >
                ◀
              </button>
              <button
                className="today-button"
                onClick={goToToday}
                disabled={isNavigatingRef.current}
              >
                {formatSelectedDate()}
              </button>
              <button
                className="nav-button"
                onClick={goToNextDay}
                disabled={isNavigatingRef.current}
              >
                ▶
              </button>
            </div>

            <div className="action-bar">
              <button
                className="add-record-button"
                onClick={() => setShowAddForm(true)}
              >
                + 添加饮食记录
              </button>
            </div>

            <ErrorBoundary
              fallback={
                <div className="chart-fallback">
                  <p>图表加载出错</p>
                  <button onClick={() => window.location.reload()}>刷新</button>
                </div>
              }
            >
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
            </ErrorBoundary>

            <ErrorBoundary
              fallback={
                <div className="history-fallback">
                  <p>历史记录加载出错</p>
                  <button onClick={() => window.location.reload()}>刷新</button>
                </div>
              }
            >
              <div className="history-section">
                <HistoryRecords
                  records={records}
                  loadingState={loadingState}
                  onEditRecord={handleEditRecord}
                  onDeleteRecord={handleDeleteRecord}
                />
              </div>
            </ErrorBoundary>
          </LoadingSpinner>
        </ErrorBoundary>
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
